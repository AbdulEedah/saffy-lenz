import type { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api-response";
import { buildSessionCookieOptions, verifySameOrigin } from "@/lib/auth";

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return apiError("FORBIDDEN", "Cross-origin request rejected.", 403);
  }
  const response = apiSuccess({ signedOut: true });
  response.cookies.set({
    ...buildSessionCookieOptions(0),
    value: "",
  });
  return response;
}
