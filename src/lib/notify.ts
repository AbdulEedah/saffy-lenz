import { logServerError } from "@/lib/api-response";

/**
 * Optional fire-and-forget webhook (Slack/Discord/Zapier-compatible JSON) so the studio
 * hears about new inquiries without opening /admin. Set BOOKING_WEBHOOK_URL to enable.
 */
export function notifyNewBooking(booking: {
  id: number;
  clientName: string;
  clientEmail: string;
  categorySlug: string;
  preferredDate: string;
}): void {
  const url = process.env.BOOKING_WEBHOOK_URL;
  if (!url) return;

  const text = `New ${booking.categorySlug} inquiry #${booking.id} from ${booking.clientName} <${booking.clientEmail}>${
    booking.preferredDate ? ` — preferred date: ${booking.preferredDate}` : ""
  }`;

  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, content: text, booking }),
    signal: AbortSignal.timeout(5000),
  }).catch((error) => logServerError("notifyNewBooking", error));
}
