import { apiError, apiSuccess } from "@/lib/api-response";
import { parseId, withAdmin } from "@/lib/route-helpers";
import { updatePhotoSchema } from "@/lib/validation";
import { deletePhoto, updatePhoto } from "@/services/photo.service";

type Params = { id: string };

export const PATCH = withAdmin<Params>(
  "PATCH /api/photos/[id]",
  "Unable to update photograph.",
  async (req, { params }) => {
    const id = parseId(params.id);
    if (!id) return apiError("INVALID_ID", "Invalid photo id.", 400);

    const body = await req.json().catch(() => null);
    const parsed = updatePhotoSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(
        "VALIDATION_ERROR",
        "Invalid photo update payload.",
        400,
        parsed.error.flatten().fieldErrors,
      );
    }

    const updated = await updatePhoto(id, parsed.data);
    if (!updated) return apiError("NOT_FOUND", "Photograph not found.", 404);
    return apiSuccess({ photo: updated });
  },
);

export const DELETE = withAdmin<Params>(
  "DELETE /api/photos/[id]",
  "Unable to delete photograph.",
  async (_req, { params }) => {
    const id = parseId(params.id);
    if (!id) return apiError("INVALID_ID", "Invalid photo id.", 400);

    if (!(await deletePhoto(id))) return apiError("NOT_FOUND", "Photograph not found.", 404);
    return apiSuccess({ deletedId: id });
  },
);
