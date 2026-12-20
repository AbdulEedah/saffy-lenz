import type { NextRequest } from "next/server";
import { apiError, apiSuccess, logServerError } from "@/lib/api-response";
import { withAdmin } from "@/lib/route-helpers";
import { MAX_IMAGE_BYTES, deleteUploadedImage, saveUploadedImage } from "@/lib/storage";
import { categorySlugSchema, createPhotoSchema } from "@/lib/validation";
import { createPhoto, listCategories, listPhotos } from "@/services/photo.service";

export async function GET(req: NextRequest) {
  try {
    const categoryParam = req.nextUrl.searchParams.get("category");
    const featuredParam = req.nextUrl.searchParams.get("featured");

    let categorySlug = undefined;
    if (categoryParam) {
      const parsed = categorySlugSchema.safeParse(categoryParam);
      if (!parsed.success) {
        return apiError("INVALID_CATEGORY", "Category must be portrait, wedding, or editorials.", 400);
      }
      categorySlug = parsed.data;
    }

    const categories = await listCategories();
    const photos = await listPhotos({
      categorySlug,
      featuredOnly: featuredParam === "true",
    });

    return apiSuccess({ categories, photos });
  } catch (error) {
    logServerError("GET /api/photos", error);
    return apiError("INTERNAL_ERROR", "Unable to load portfolio photos.", 500);
  }
}

// Multipart overhead (fields + boundaries) on top of the 8 MB image cap.
const MAX_REQUEST_BYTES = MAX_IMAGE_BYTES + 256 * 1024;

export const POST = withAdmin("POST /api/photos", "Unable to upload photograph.", async (req) => {
  // Reject oversized bodies before the framework buffers them into memory.
  const declared = Number(req.headers.get("content-length") ?? "0");
  if (declared > MAX_REQUEST_BYTES) {
    return apiError("PAYLOAD_TOO_LARGE", "Image exceeds the 8 MB upload limit.", 413);
  }

  const formData = await req.formData().catch(() => null);
  if (!formData) {
    return apiError("INVALID_FORM", "Expected multipart form data with an image file.", 400);
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return apiError("MISSING_FILE", "Please select an image file to upload.", 400);
  }

  const rawFields = {
    categorySlug: formData.get("categorySlug"),
    title: formData.get("title"),
    caption: formData.get("caption") ?? "",
    altText: formData.get("altText"),
    cameraSpec: formData.get("cameraSpec") ?? "",
    location: formData.get("location") ?? "",
    year: formData.get("year") ?? 2026,
    aspectRatio: formData.get("aspectRatio") ?? "4/5",
    featured: String(formData.get("featured")) === "true",
    sortOrder: formData.get("sortOrder") ?? 0,
  };

  const parsed = createPhotoSchema.safeParse(rawFields);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Please check the photograph details.",
      400,
      parsed.error.flatten().fieldErrors,
    );
  }

  let uploaded: { imageUrl: string; filename: string };
  try {
    uploaded = await saveUploadedImage(file);
  } catch (uploadError) {
    const message = uploadError instanceof Error ? uploadError.message : "Invalid image upload.";
    return apiError("INVALID_IMAGE", message, 400);
  }

  try {
    const photo = await createPhoto({ ...parsed.data, imageUrl: uploaded.imageUrl });
    return apiSuccess({ photo }, 201);
  } catch (error) {
    // Do not leave an orphaned file behind when the database insert fails.
    await deleteUploadedImage(uploaded.imageUrl);
    throw error;
  }
});
