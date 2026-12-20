import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { del, put } from "@vercel/blob";
import sharp from "sharp";

const UPLOAD_DIR = path.resolve(/* turbopackIgnore: true */ process.cwd(), "public", "uploads");
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB
const MAX_PIXELS = 80_000_000; // guards against decompression bombs

const ALLOWED_SIGNATURES: Array<{
  mime: string;
  ext: string;
  match: (buf: Buffer) => boolean;
}> = [
  {
    mime: "image/jpeg",
    ext: ".jpg",
    match: (buf) => buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff,
  },
  {
    mime: "image/png",
    ext: ".png",
    match: (buf) =>
      buf.length >= 8 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a,
  },
  {
    mime: "image/webp",
    ext: ".webp",
    match: (buf) =>
      buf.length >= 12 &&
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP",
  },
  {
    mime: "image/avif",
    ext: ".avif",
    match: (buf) =>
      buf.length >= 12 &&
      buf.subarray(4, 8).toString("ascii") === "ftyp" &&
      ["avif", "avis"].includes(buf.subarray(8, 12).toString("ascii")),
  },
];

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
};

export function getUploadDirectory(): string {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  return UPLOAD_DIR;
}

/** Detects the real image type from magic bytes (never from the file name or client MIME). */
export function detectImageType(buffer: Buffer): { mime: string; ext: string } | null {
  const matched = ALLOWED_SIGNATURES.find((sig) => sig.match(buffer));
  return matched ? { mime: matched.mime, ext: matched.ext } : null;
}

/**
 * Re-encodes the image so every metadata block (EXIF GPS, camera serials, embedded thumbnails,
 * XMP) is dropped. EXIF orientation is applied to the pixels first so photos stay upright.
 * Re-encoding also proves the file actually decodes as an image.
 */
export async function stripImageMetadata(buffer: Buffer, ext: string): Promise<Buffer> {
  const pipeline = sharp(buffer, { limitInputPixels: MAX_PIXELS, failOn: "error" }).rotate();
  switch (ext) {
    case ".jpg":
      return pipeline.jpeg({ quality: 92, mozjpeg: true }).toBuffer();
    case ".png":
      return pipeline.png().toBuffer();
    case ".webp":
      return pipeline.webp({ quality: 92 }).toBuffer();
    case ".avif":
      return pipeline.avif({ quality: 70 }).toBuffer();
    default:
      throw new Error("Unsupported image format.");
  }
}

/**
 * Validates an uploaded File by size and binary magic bytes, strips metadata, and persists it
 * under a cryptographically random filename.
 * Returns the public URL served via `/api/media/<filename>`.
 */
export async function saveUploadedImage(file: File): Promise<{ imageUrl: string; filename: string }> {
  if (file.size === 0) {
    throw new Error("Uploaded file is empty.");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("Image exceeds the 8 MB upload limit.");
  }

  const original = Buffer.from(await file.arrayBuffer());
  const type = detectImageType(original);
  if (!type) {
    throw new Error("Unsupported image format. Upload a JPEG, PNG, WebP, or AVIF photograph.");
  }

  let clean: Buffer;
  try {
    clean = await stripImageMetadata(original, type.ext);
  } catch {
    throw new Error("That file could not be read as a valid image.");
  }

  const safeName = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${type.ext}`;

  // Production (Vercel) keeps files in Blob storage; local development writes to public/uploads.
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`plates/${safeName}`, clean, {
      access: "public",
      contentType: type.mime,
      addRandomSuffix: false,
    });
    return { imageUrl: blob.url, filename: safeName };
  }
  if (process.env.VERCEL) {
    throw new Error("Image storage is not set up. Connect a Vercel Blob store to this project (BLOB_READ_WRITE_TOKEN).");
  }

  const dir = getUploadDirectory();
  await fs.promises.writeFile(path.join(dir, safeName), clean, { flag: "wx" });

  return {
    imageUrl: `/api/media/${safeName}`,
    filename: safeName,
  };
}

/** Removes an uploaded picture (local file or Blob). Built-in seed pictures and unknown URLs are left alone. */
export async function deleteUploadedImage(imageUrl: string): Promise<void> {
  if (imageUrl.startsWith("/api/media/")) {
    const filename = path.basename(imageUrl);
    if (!/^[a-zA-Z0-9._-]+$/.test(filename)) return;
    fs.rmSync(path.join(getUploadDirectory(), filename), { force: true });
    return;
  }

  if (process.env.BLOB_READ_WRITE_TOKEN && /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//.test(imageUrl)) {
    try {
      await del(imageUrl);
    } catch (error) {
      // The plate is already updated; an orphaned file is harmless.
      console.error("[saffy] Could not delete blob", error);
    }
  }
}

export function resolveUploadedFile(
  filename: string,
): { filePath: string; contentType: string; size: number } | null {
  if (!/^[a-zA-Z0-9._-]+$/.test(filename)) {
    return null;
  }
  const dir = getUploadDirectory();
  const filePath = path.join(dir, filename);
  if (!filePath.startsWith(dir + path.sep)) {
    return null;
  }

  let stat: fs.Stats;
  try {
    stat = fs.statSync(filePath);
  } catch {
    return null;
  }
  if (!stat.isFile()) return null;

  const ext = path.extname(filename).toLowerCase();
  return {
    filePath,
    size: stat.size,
    contentType: CONTENT_TYPES[ext] ?? "application/octet-stream",
  };
}
