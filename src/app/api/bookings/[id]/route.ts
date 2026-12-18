import type { NextRequest } from "next/server";
import { apiError, apiSuccess, logServerError } from "@/lib/api-response";
import { getAdminSessionFromRequest, verifySameOrigin } from "@/lib/auth";
import { updateBookingSchema } from "@/lib/validation";
import { deleteBooking, updateBookingStatus } from "@/services/booking.service";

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
      return apiError("INVALID_ID", "Invalid booking id.", 400);
    }

    const body = await req.json().catch(() => null);
    const parsed = updateBookingSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(
        "VALIDATION_ERROR",
        "Invalid booking status update.",
        400,
        parsed.error.flatten().fieldErrors,
      );
    }

    const updated = updateBookingStatus(id, parsed.data.status);
    if (!updated) {
      return apiError("NOT_FOUND", "Booking inquiry not found.", 404);
    }

    return apiSuccess({ booking: updated });
  } catch (error) {
    logServerError("PATCH /api/bookings/[id]", error);
    return apiError("INTERNAL_ERROR", "Unable to update booking inquiry.", 500);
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
      return apiError("INVALID_ID", "Invalid booking id.", 400);
    }

    const removed = deleteBooking(id);
    if (!removed) {
      return apiError("NOT_FOUND", "Booking inquiry not found.", 404);
    }

    return apiSuccess({ deletedId: id });
  } catch (error) {
    logServerError("DELETE /api/bookings/[id]", error);
    return apiError("INTERNAL_ERROR", "Unable to delete booking inquiry.", 500);
  }
}
