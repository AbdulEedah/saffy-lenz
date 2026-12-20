import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { apiSuccess, logServerError } from "@/lib/api-response";

/** Which settings are present, as yes/no only. Never values. */
function configPresence() {
  const has = (name: string) => Boolean(process.env[name]?.trim());
  return {
    TURSO_DATABASE_URL: has("TURSO_DATABASE_URL"),
    TURSO_AUTH_TOKEN: has("TURSO_AUTH_TOKEN"),
    BLOB_READ_WRITE_TOKEN: has("BLOB_READ_WRITE_TOKEN"),
    SESSION_SECRET: has("SESSION_SECRET"),
    ADMIN_EMAIL: has("ADMIN_EMAIL"),
    ADMIN_PASSWORD: has("ADMIN_PASSWORD"),
  };
}

export async function GET() {
  try {
    const db = await getDb();
    await db.get("SELECT 1");
    return apiSuccess({ status: "healthy", timestamp: new Date().toISOString() });
  } catch (error) {
    logServerError("GET /api/health", error);
    const info = error as Error & { stage?: string; code?: unknown; isConfig?: boolean };
    return NextResponse.json({ ok: false, error: { code: "SERVICE_UNAVAILABLE", message: "Database health check failed.", diagnostics: {
      failedStep: info.stage ?? "query",
      errorType: info.name,
      errorCode: typeof info.code === "string" ? info.code : undefined,
      // Only our own configuration messages are shown; driver messages stay in the server log.
      hint: info.isConfig ? info.message : undefined,
      settingsPresent: configPresence(),
    } } }, { status: 503 });
  }
}
