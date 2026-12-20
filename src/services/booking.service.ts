import { sqliteToIso } from "@/lib/dates";
import { getDb } from "@/db";
import type { Booking, BookingStatus, CategorySlug } from "@/types/portfolio";

interface BookingRow {
  id: number;
  client_name: string;
  client_email: string;
  client_phone: string;
  category_slug: CategorySlug;
  preferred_date: string;
  location: string;
  budget_tier: string;
  message: string;
  status: BookingStatus;
  created_at: string;
  updated_at: string;
}

function mapBooking(row: BookingRow): Booking {
  return {
    id: row.id,
    clientName: row.client_name,
    clientEmail: row.client_email,
    clientPhone: row.client_phone,
    categorySlug: row.category_slug,
    preferredDate: row.preferred_date,
    location: row.location,
    budgetTier: row.budget_tier,
    message: row.message,
    status: row.status,
    createdAt: sqliteToIso(row.created_at),
    updatedAt: sqliteToIso(row.updated_at),
  };
}

export function listBookings(status?: BookingStatus): Booking[] {
  const db = getDb();
  const sql = status
    ? "SELECT * FROM bookings WHERE status = ? ORDER BY created_at DESC, id DESC"
    : "SELECT * FROM bookings ORDER BY created_at DESC, id DESC";
  const rows = (status ? db.prepare(sql).all(status) : db.prepare(sql).all()) as unknown as BookingRow[];
  return rows.map(mapBooking);
}

export function createBooking(input: {
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  categorySlug: CategorySlug;
  preferredDate: string;
  location: string;
  budgetTier: string;
  message: string;
}): Booking {
  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO bookings (
        client_name, client_email, client_phone, category_slug,
        preferred_date, location, budget_tier, message
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      input.clientName,
      input.clientEmail,
      input.clientPhone,
      input.categorySlug,
      input.preferredDate,
      input.location,
      input.budgetTier,
      input.message,
    );

  const row = db
    .prepare("SELECT * FROM bookings WHERE id = ?")
    .get(Number(result.lastInsertRowid)) as unknown as BookingRow;
  return mapBooking(row);
}

export function updateBookingStatus(id: number, status: BookingStatus): Booking | null {
  const db = getDb();
  const result = db
    .prepare("UPDATE bookings SET status = ?, updated_at = datetime('now') WHERE id = ?")
    .run(status, id);
  if (Number(result.changes) === 0) return null;

  const row = db.prepare("SELECT * FROM bookings WHERE id = ?").get(id) as unknown as BookingRow | undefined;
  return row ? mapBooking(row) : null;
}

export function deleteBooking(id: number): boolean {
  const db = getDb();
  const result = db.prepare("DELETE FROM bookings WHERE id = ?").run(id);
  return Number(result.changes) > 0;
}
