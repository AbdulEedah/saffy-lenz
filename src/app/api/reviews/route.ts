import type { NextRequest } from "next/server";
import { apiError, apiSuccess, logServerError } from "@/lib/api-response";
import { getAdminSessionFromRequest } from "@/lib/auth";
import { withAdmin } from "@/lib/route-helpers";
import { createReviewSchema } from "@/lib/validation";
import { createReview, listReviews } from "@/services/review.service";

export async function GET(req: NextRequest) {
  try {
    const includeAll = req.nextUrl.searchParams.get("all") === "true";
    if (includeAll) {
      const session = await getAdminSessionFromRequest(req);
      if (!session) {
        return apiError("UNAUTHORIZED", "Admin authentication required.", 401);
      }
      return apiSuccess({ reviews: await listReviews(true) });
    }
    return apiSuccess({ reviews: await listReviews(false) });
  } catch (error) {
    logServerError("GET /api/reviews", error);
    return apiError("INTERNAL_ERROR", "Unable to load reviews.", 500);
  }
}

export const POST = withAdmin("POST /api/reviews", "Unable to create review.", async (req) => {
  const body = await req.json().catch(() => null);
  const parsed = createReviewSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Please check the review fields.",
      400,
      parsed.error.flatten().fieldErrors,
    );
  }

  const review = await createReview(parsed.data);
  return apiSuccess({ review }, 201);
});
