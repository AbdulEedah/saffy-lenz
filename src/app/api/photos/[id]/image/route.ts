import { apiError, apiSuccess } from "@/lib/api-response";
import { parseId, withAdmin } from "@/lib/route-helpers";
import { MAX_IMAGE_BYTES, deleteUploadedImage, saveUploadedImage } from "@/lib/storage";
import { replacePhotoImage } from "@/services/photo.service";

type Params = { id: string };

const MAX_REQUEST_BYTES = MAX_IMAGE_BYTES + 256 * 1024;

/** Replaces the picture of an existing plate; its title, caption and place on the site stay the same. */
export const POST = withAdmin<Params>(
  "POST /api/photos/[id]/image",
  "Unable to replace photograph.",
  async (req, { params }) => {
    const id = parseId(params.id);
    if (!id) return apiError("INVALID_ID", "Invalid photo id.", 400);

    const declared = Number(req.headers.get("content-length") ?? "0");
    if (declared > MAX_REQUEST_BYTES) {
      return apiError("PAYLOAD_TOO_LARGE", "Image exceeds the 8 MB upload limit.", 413);
    }

    const formData = await req.formData().catch(() => null);
    const file = formData?.get("file");
    if (!(file instanceof File)) return apiError("MISSING_FILE", "Please select an image file.", 400);

    let uploaded: { imageUrl: string };
    try {
      uploaded = await saveUploadedImage(file);
    } catch (uploadError) {
      return apiError("INVALID_IMAGE", uploadError instanceof Error ? uploadError.message : "Invalid image upload.", 400);
    }

    const photo = await replacePhotoImage(id, uploaded.imageUrl);
    if (!photo) {
      await deleteUploadedImage(uploaded.imageUrl);
      return apiError("NOT_FOUND", "Photograph not found.", 404);
    }
    return apiSuccess({ photo });
  },
);
