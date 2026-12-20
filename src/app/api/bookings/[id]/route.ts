import { apiError, apiSuccess } from "@/lib/api-response";
import { parseId, withAdmin } from "@/lib/route-helpers";
import { updateBookingSchema } from "@/lib/validation";
import { deleteBooking, updateBookingStatus } from "@/services/booking.service";

type Params = { id: string };

export const PATCH = withAdmin<Params>(
  "PATCH /api/bookings/[id]",
  "Unable to update booking inquiry.",
  async (req, { params }) => {
    const id = parseId(params.id);
    if (!id) return apiError("INVALID_ID", "Invalid booking id.", 400);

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

    const updated = await updateBookingStatus(id, parsed.data.status);
    if (!updated) return apiError("NOT_FOUND", "Booking inquiry not found.", 404);
    return apiSuccess({ booking: updated });
  },
);

export const DELETE = withAdmin<Params>(
  "DELETE /api/bookings/[id]",
  "Unable to delete booking inquiry.",
  async (_req, { params }) => {
    const id = parseId(params.id);
    if (!id) return apiError("INVALID_ID", "Invalid booking id.", 400);

    if (!(await deleteBooking(id))) return apiError("NOT_FOUND", "Booking inquiry not found.", 404);
    return apiSuccess({ deletedId: id });
  },
);
