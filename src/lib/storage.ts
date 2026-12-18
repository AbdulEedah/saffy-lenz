import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const UPLOAD_DIR = path.resolve(process.cwd(), "public", "uploads");
const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB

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

export function getUploadDirectory(): string {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  return UPLOAD_DIR;
}

/**
 * Validates an uploaded File by size and binary magic-bytes (never trusting file extension alone)
 * and persists it under a cryptographically random filename.
 * Returns the public URL served via `/api/media/<filename>`.
 */
export async function saveUploadedImage(file: File): Promise<{ imageUrl: string; filename: string }> {
  if (file.size === 0) {
    throw new Error("Uploaded file is empty.");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("Image exceeds the 8 MB upload limit.");
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const matched = ALLOWED_SIGNATURES.find((sig) => sig.match(buffer));
  if (!matched) {
    throw new Error("Unsupported image format. Upload a JPEG, PNG, WebP, or AVIF photograph.");
  }

  const dir = getUploadDirectory();
  const safeName = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${matched.ext}`;
  const fullPath = path.join(dir, safeName);

  fs.writeFileSync(fullPath, buffer);

  return {
    imageUrl: `/api/media/${safeName}`,
    filename: safeName,
  };
}

export function deleteUploadedImageIfLocal(imageUrl: string): void {
  if (!imageUrl.startsWith("/api/media/")) return;
  const filename = path.basename(imageUrl);
  if (!/^[a-zA-Z0-9._-]+$/.test(filename)) return;
  const target = path.join(getUploadDirectory(), filename);
  if (fs.existsSync(target)) {
    fs.unlinkSync(target);
  }
}

export function resolveUploadedFile(filename: string): { filePath: string; contentType: string } | null {
  if (!/^[a-zA-Z0-9._-]+$/.test(filename)) {
    return null;
  }
  const filePath = path.join(getUploadDirectory(), filename);
  const normalizedDir = getUploadDirectory();
  if (!filePath.startsWith(normalizedDir + path.sep)) {
    return null;
  }
  if (!fs.existsSync(filePath)) {
    return null;
  }

  const ext = path.extname(filename).toLowerCase();
  const contentTypeMap: Record<string, string> = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".avif": "image/avif",
  };
  return {
    filePath,
    contentType: contentTypeMap[ext] ?? "application/octet-stream",
  };
}
