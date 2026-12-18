import type { NextRequest } from "next/server";
import { apiSuccess } from "@/lib/api-response";
import { getAdminSessionFromRequest } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getAdminSessionFromRequest(req);
  if (!session) {
    return apiSuccess({ authenticated: false, user: null });
  }
  return apiSuccess({
    authenticated: true,
    user: {
      id: session.userId,
      email: session.email,
      role: session.role,
    },
  });
}
