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

export async function listBookings(status?: BookingStatus): Promise<Booking[]> {
  const db = await getDb();
  const sql = status
    ? "SELECT * FROM bookings WHERE status = ? ORDER BY created_at DESC, id DESC"
    : "SELECT * FROM bookings ORDER BY created_at DESC, id DESC";
  const rows = await db.all<BookingRow>(sql, status ? [status] : []);
  return rows.map(mapBooking);
}

export async function createBooking(input: {
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  categorySlug: CategorySlug;
  preferredDate: string;
  location: string;
  budgetTier: string;
  message: string;
}): Promise<Booking> {
  const db = await getDb();
  const result = await db.run(
    `INSERT INTO bookings (
      client_name, client_email, client_phone, category_slug,
      preferred_date, location, budget_tier, message
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.clientName,
      input.clientEmail,
      input.clientPhone,
      input.categorySlug,
      input.preferredDate,
      input.location,
      input.budgetTier,
      input.message,
    ],
  );

  const row = await db.get<BookingRow>("SELECT * FROM bookings WHERE id = ?", [result.lastInsertRowid]);
  if (!row) throw new Error("Failed to read created booking.");
  return mapBooking(row);
}

export async function updateBookingStatus(id: number, status: BookingStatus): Promise<Booking | null> {
  const db = await getDb();
  const result = await db.run("UPDATE bookings SET status = ?, updated_at = datetime('now') WHERE id = ?", [status, id]);
  if (result.changes === 0) return null;

  const row = await db.get<BookingRow>("SELECT * FROM bookings WHERE id = ?", [id]);
  return row ? mapBooking(row) : null;
}

export async function deleteBooking(id: number): Promise<boolean> {
  const db = await getDb();
  const result = await db.run("DELETE FROM bookings WHERE id = ?", [id]);
  return result.changes > 0;
}
