import type { NextRequest } from "next/server";
import { apiError, apiSuccess, logServerError } from "@/lib/api-response";
import { getAdminSessionFromRequest, verifySameOrigin } from "@/lib/auth";
import { saveUploadedImage } from "@/lib/storage";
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

    const categories = listCategories();
    const photos = listPhotos({
      categorySlug,
      featuredOnly: featuredParam === "true",
    });

    return apiSuccess({ categories, photos });
  } catch (error) {
    logServerError("GET /api/photos", error);
    return apiError("INTERNAL_ERROR", "Unable to load portfolio photos.", 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!verifySameOrigin(req)) {
      return apiError("FORBIDDEN", "Cross-origin request rejected.", 403);
    }

    const session = await getAdminSessionFromRequest(req);
    if (!session) {
      return apiError("UNAUTHORIZED", "Admin authentication required.", 401);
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

    const photo = createPhoto({
      ...parsed.data,
      imageUrl: uploaded.imageUrl,
    });

    return apiSuccess({ photo }, 201);
  } catch (error) {
    logServerError("POST /api/photos", error);
    return apiError("INTERNAL_ERROR", "Unable to upload photograph.", 500);
  }
}
