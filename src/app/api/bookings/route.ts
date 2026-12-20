import type { NextRequest } from "next/server";
import { apiError, apiSuccess, logServerError } from "@/lib/api-response";
import { getAdminSessionFromRequest, verifySameOrigin } from "@/lib/auth";
import { notifyNewBooking } from "@/lib/notify";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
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

    const bookings = await listBookings(status);
    return apiSuccess({ bookings });
  } catch (error) {
    logServerError("GET /api/bookings", error);
    return apiError("INTERNAL_ERROR", "Unable to load booking inquiries.", 500);
  }
}

const WINDOW_MS = 60 * 60 * 1000;
const MAX_INQUIRIES_PER_IP = 5;

export async function POST(req: NextRequest) {
  try {
    if (!verifySameOrigin(req)) {
      return apiError("FORBIDDEN", "Cross-origin request rejected.", 403);
    }

    const limit = checkRateLimit(`booking:ip:${clientIp(req)}`, MAX_INQUIRIES_PER_IP, WINDOW_MS);
    if (!limit.allowed) {
      const res = apiError("RATE_LIMITED", "Too many inquiries from this connection. Please try again later.", 429);
      res.headers.set("Retry-After", String(limit.retryAfterSeconds));
      return res;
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

    const { website, ...input } = parsed.data;

    // Honeypot tripped: pretend it worked so bots do not learn to adapt, but store nothing.
    if (website.trim() !== "") {
      return apiSuccess(
        {
          booking: {
            id: 0,
            clientName: input.clientName,
            categorySlug: input.categorySlug,
            status: "new" as const,
            createdAt: new Date().toISOString(),
          },
        },
        201,
      );
    }

    const booking = await createBooking(input);
    notifyNewBooking(booking);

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
