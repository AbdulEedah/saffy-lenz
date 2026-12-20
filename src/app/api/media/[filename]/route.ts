import fs from "node:fs";
import { Readable } from "node:stream";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { apiError, logServerError } from "@/lib/api-response";
import { resolveUploadedFile } from "@/lib/storage";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ filename: string }> },
) {
  try {
    const { filename } = await context.params;
    const resolved = resolveUploadedFile(filename);
    if (!resolved) {
      return apiError("NOT_FOUND", "Media asset not found.", 404);
    }

    // Stream from disk instead of buffering the whole image in memory.
    const stream = Readable.toWeb(fs.createReadStream(resolved.filePath)) as ReadableStream;
    return new NextResponse(stream, {
      status: 200,
      headers: {
        "Content-Type": resolved.contentType,
        "Content-Length": String(resolved.size),
        // Filenames are random and never reused, so the bytes behind a URL never change.
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    logServerError("GET /api/media/[filename]", error);
    return apiError("INTERNAL_ERROR", "Unable to read media asset.", 500);
  }
}
