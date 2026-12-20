import { getDb } from "@/db";
import { apiError, apiSuccess, logServerError } from "@/lib/api-response";

export async function GET() {
  try {
    const db = await getDb();
    await db.get("SELECT 1");
    return apiSuccess({ status: "healthy", timestamp: new Date().toISOString() });
  } catch (error) {
    logServerError("GET /api/health", error);
    return apiError("SERVICE_UNAVAILABLE", "Database health check failed.", 503);
  }
}
