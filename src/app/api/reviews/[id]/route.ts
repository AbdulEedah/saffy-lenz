import type { NextRequest } from "next/server";
import { apiError, apiSuccess, logServerError } from "@/lib/api-response";
import { getAdminSessionFromRequest, verifySameOrigin } from "@/lib/auth";
import { updateReviewSchema } from "@/lib/validation";
import { deleteReview, updateReview } from "@/services/review.service";

function parseId(raw: string): number | null {
  const num = Number(raw);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    if (!verifySameOrigin(req)) {
      return apiError("FORBIDDEN", "Cross-origin request rejected.", 403);
    }

    const session = await getAdminSessionFromRequest(req);
    if (!session) {
      return apiError("UNAUTHORIZED", "Admin authentication required.", 401);
    }

    const { id: rawId } = await context.params;
    const id = parseId(rawId);
    if (!id) {
      return apiError("INVALID_ID", "Invalid review id.", 400);
    }

    const body = await req.json().catch(() => null);
    const parsed = updateReviewSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(
        "VALIDATION_ERROR",
        "Invalid review update payload.",
        400,
        parsed.error.flatten().fieldErrors,
      );
    }

    const review = updateReview(id, parsed.data);
    if (!review) {
      return apiError("NOT_FOUND", "Review not found.", 404);
    }

    return apiSuccess({ review });
  } catch (error) {
    logServerError("PATCH /api/reviews/[id]", error);
    return apiError("INTERNAL_ERROR", "Unable to update review.", 500);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    if (!verifySameOrigin(req)) {
      return apiError("FORBIDDEN", "Cross-origin request rejected.", 403);
    }

    const session = await getAdminSessionFromRequest(req);
    if (!session) {
      return apiError("UNAUTHORIZED", "Admin authentication required.", 401);
    }

    const { id: rawId } = await context.params;
    const id = parseId(rawId);
    if (!id) {
      return apiError("INVALID_ID", "Invalid review id.", 400);
    }

    const removed = deleteReview(id);
    if (!removed) {
      return apiError("NOT_FOUND", "Review not found.", 404);
    }

    return apiSuccess({ deletedId: id });
  } catch (error) {
    logServerError("DELETE /api/reviews/[id]", error);
    return apiError("INTERNAL_ERROR", "Unable to delete review.", 500);
  }
}
