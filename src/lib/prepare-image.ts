/**
 * Vercel rejects request bodies over 4.5 MB, and phone photos are often bigger. Before uploading, large
 * pictures are re-encoded in the browser (longest side 3000 px, JPEG) until they fit. The server still
 * validates and strips metadata itself; this only keeps the upload small enough to arrive.
 */
const MAX_UPLOAD_BYTES = 3.5 * 1024 * 1024;
const MAX_EDGE = 3000;

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
}

export async function prepareImageForUpload(file: File): Promise<File> {
  if (file.size <= MAX_UPLOAD_BYTES) return file;

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    for (const quality of [0.9, 0.82, 0.72, 0.6]) {
      const blob = await canvasToBlob(canvas, quality);
      if (blob && blob.size <= MAX_UPLOAD_BYTES) {
        return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
      }
    }
  } catch {
    // Fall through: let the server report a clear error for formats the browser cannot decode.
  }
  return file;
}
