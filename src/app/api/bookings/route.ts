import type { NextRequest } from "next/server";
import { apiError, apiSuccess, logServerError } from "@/lib/api-response";
import { getAdminSessionFromRequest, verifySameOrigin } from "@/lib/auth";
import { bookingStatusSchema, createBookingSchema } from "@/lib/validation";
import { createBooking, listBookings } from "@/services/booking.service";

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSessionFromRequest(req);
    if (!session) {
      return apiError("UNAUTHORIZED", "Admin authentication required.", 401);
    }

    const statusParam = req.nextUrl.searchParams.get("status");
    let status = undefined;
    if (statusParam) {
      const parsed = bookingStatusSchema.safeParse(statusParam);
      if (!parsed.success) {
        return apiError("INVALID_STATUS", "Invalid booking status filter.", 400);
      }
      status = parsed.data;
    }

    const bookings = listBookings(status);
    return apiSuccess({ bookings });
  } catch (error) {
    logServerError("GET /api/bookings", error);
    return apiError("INTERNAL_ERROR", "Unable to load booking inquiries.", 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!verifySameOrigin(req)) {
      return apiError("FORBIDDEN", "Cross-origin request rejected.", 403);
    }

    const body = await req.json().catch(() => null);
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(
        "VALIDATION_ERROR",
        "Please check the highlighted booking fields.",
        400,
        parsed.error.flatten().fieldErrors,
      );
    }

    const booking = createBooking(parsed.data);
    return apiSuccess(
      {
        booking: {
          id: booking.id,
          clientName: booking.clientName,
          categorySlug: booking.categorySlug,
          status: booking.status,
          createdAt: booking.createdAt,
        },
      },
      201,
    );
  } catch (error) {
    logServerError("POST /api/bookings", error);
    return apiError("INTERNAL_ERROR", "Unable to submit your booking inquiry.", 500);
  }
}
