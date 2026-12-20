import { getDb } from "@/db";
import { sqliteToIso } from "@/lib/dates";
import type { CategorySlug, Review } from "@/types/portfolio";

interface ReviewRow {
  id: number;
  client_name: string;
  client_role: string;
  category_slug: CategorySlug;
  quote: string;
  rating: number;
  project_title: string;
  published: number;
  sort_order: number;
  created_at: string;
}

function mapReview(row: ReviewRow): Review {
  return {
    id: row.id,
    clientName: row.client_name,
    clientRole: row.client_role,
    categorySlug: row.category_slug,
    quote: row.quote,
    rating: row.rating,
    projectTitle: row.project_title,
    published: row.published === 1,
    sortOrder: row.sort_order,
    createdAt: sqliteToIso(row.created_at),
  };
}

export async function listReviews(includeUnpublished = false): Promise<Review[]> {
  const db = await getDb();
  const sql = includeUnpublished
    ? "SELECT * FROM reviews ORDER BY sort_order ASC, created_at DESC, id DESC"
    : "SELECT * FROM reviews WHERE published = 1 ORDER BY sort_order ASC, created_at DESC, id DESC";
  const rows = await db.all<ReviewRow>(sql);
  return rows.map(mapReview);
}

export async function createReview(input: {
  clientName: string;
  clientRole: string;
  categorySlug: CategorySlug;
  quote: string;
  rating: number;
  projectTitle: string;
  published: boolean;
}): Promise<Review> {
  const db = await getDb();
  const result = await db.run(
    `INSERT INTO reviews (
      client_name, client_role, category_slug, quote, rating, project_title, published
    ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      input.clientName,
      input.clientRole,
      input.categorySlug,
      input.quote,
      input.rating,
      input.projectTitle,
      input.published ? 1 : 0,
    ],
  );

  const row = await db.get<ReviewRow>("SELECT * FROM reviews WHERE id = ?", [result.lastInsertRowid]);
  if (!row) throw new Error("Failed to read created review.");
  return mapReview(row);
}

export async function updateReview(
  id: number,
  patch: Partial<{
    published: boolean;
    sortOrder: number;
    quote: string;
    clientName: string;
    clientRole: string;
    categorySlug: CategorySlug;
    rating: number;
    projectTitle: string;
  }>,
): Promise<Review | null> {
  const db = await getDb();
  const updates: string[] = [];
  const params: Array<string | number> = [];

  if (patch.published !== undefined) {
    updates.push("published = ?");
    params.push(patch.published ? 1 : 0);
  }
  if (patch.sortOrder !== undefined) {
    updates.push("sort_order = ?");
    params.push(patch.sortOrder);
  }
  if (patch.quote !== undefined) {
    updates.push("quote = ?");
    params.push(patch.quote);
  }
  if (patch.clientName !== undefined) {
    updates.push("client_name = ?");
    params.push(patch.clientName);
  }
  if (patch.clientRole !== undefined) {
    updates.push("client_role = ?");
    params.push(patch.clientRole);
  }
  if (patch.categorySlug !== undefined) {
    updates.push("category_slug = ?");
    params.push(patch.categorySlug);
  }
  if (patch.rating !== undefined) {
    updates.push("rating = ?");
    params.push(patch.rating);
  }
  if (patch.projectTitle !== undefined) {
    updates.push("project_title = ?");
    params.push(patch.projectTitle);
  }

  if (updates.length === 0) return null;
  params.push(id);

  const result = await db.run(`UPDATE reviews SET ${updates.join(", ")} WHERE id = ?`, params);
  if (result.changes === 0) return null;

  const row = await db.get<ReviewRow>("SELECT * FROM reviews WHERE id = ?", [id]);
  return row ? mapReview(row) : null;
}

export async function deleteReview(id: number): Promise<boolean> {
  const db = await getDb();
  const result = await db.run("DELETE FROM reviews WHERE id = ?", [id]);
  return result.changes > 0;
}
