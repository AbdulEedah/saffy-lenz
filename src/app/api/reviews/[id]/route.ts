import { apiError, apiSuccess } from "@/lib/api-response";
import { parseId, withAdmin } from "@/lib/route-helpers";
import { updateReviewSchema } from "@/lib/validation";
import { deleteReview, updateReview } from "@/services/review.service";

type Params = { id: string };

export const PATCH = withAdmin<Params>(
  "PATCH /api/reviews/[id]",
  "Unable to update review.",
  async (req, { params }) => {
    const id = parseId(params.id);
    if (!id) return apiError("INVALID_ID", "Invalid review id.", 400);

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

    const review = await updateReview(id, parsed.data);
    if (!review) return apiError("NOT_FOUND", "Review not found.", 404);
    return apiSuccess({ review });
  },
);

export const DELETE = withAdmin<Params>(
  "DELETE /api/reviews/[id]",
  "Unable to delete review.",
  async (_req, { params }) => {
    const id = parseId(params.id);
    if (!id) return apiError("INVALID_ID", "Invalid review id.", 400);

    if (!(await deleteReview(id))) return apiError("NOT_FOUND", "Review not found.", 404);
    return apiSuccess({ deletedId: id });
  },
);
