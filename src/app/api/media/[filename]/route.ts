import fs from "node:fs";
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

    const buffer = fs.readFileSync(resolved.filePath);
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": resolved.contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    logServerError("GET /api/media/[filename]", error);
    return apiError("INTERNAL_ERROR", "Unable to read media asset.", 500);
  }
}
