import type { NextRequest, NextResponse } from "next/server";
import { apiError, logServerError } from "@/lib/api-response";
import { getAdminSessionFromRequest, verifySameOrigin } from "@/lib/auth";
import type { AdminSession } from "@/types/portfolio";

export function parseId(raw: string): number | null {
  const num = Number(raw);
  return Number.isInteger(num) && num > 0 ? num : null;
}

type Ctx<P> = { params: Promise<P> };

/**
 * Wraps a mutating admin route: same-origin check, admin session check, and uniform error handling.
 */
export function withAdmin<P = Record<string, never>>(
  label: string,
  failureMessage: string,
  handler: (req: NextRequest, ctx: { session: AdminSession; params: P }) => Promise<NextResponse>,
) {
  return async (req: NextRequest, context: Ctx<P>): Promise<NextResponse> => {
    try {
      if (!verifySameOrigin(req)) {
        return apiError("FORBIDDEN", "Cross-origin request rejected.", 403) as NextResponse;
      }
      const session = await getAdminSessionFromRequest(req);
      if (!session) {
        return apiError("UNAUTHORIZED", "Admin authentication required.", 401) as NextResponse;
      }
      const params = (context?.params ? await context.params : {}) as P;
      return await handler(req, { session, params });
    } catch (error) {
      logServerError(label, error);
      return apiError("INTERNAL_ERROR", failureMessage, 500) as NextResponse;
    }
  };
}
