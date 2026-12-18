import { getDb } from "@/db";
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
    createdAt: row.created_at,
  };
}

export function listReviews(includeUnpublished = false): Review[] {
  const db = getDb();
  const sql = includeUnpublished
    ? "SELECT * FROM reviews ORDER BY sort_order ASC, created_at DESC, id DESC"
    : "SELECT * FROM reviews WHERE published = 1 ORDER BY sort_order ASC, created_at DESC, id DESC";
  const rows = db.prepare(sql).all() as unknown as ReviewRow[];
  return rows.map(mapReview);
}

export function createReview(input: {
  clientName: string;
  clientRole: string;
  categorySlug: CategorySlug;
  quote: string;
  rating: number;
  projectTitle: string;
  published: boolean;
}): Review {
  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO reviews (
        client_name, client_role, category_slug, quote, rating, project_title, published
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      input.clientName,
      input.clientRole,
      input.categorySlug,
      input.quote,
      input.rating,
      input.projectTitle,
      input.published ? 1 : 0,
    );

  const row = db
    .prepare("SELECT * FROM reviews WHERE id = ?")
    .get(Number(result.lastInsertRowid)) as unknown as ReviewRow;
  return mapReview(row);
}

export function updateReview(
  id: number,
  patch: Partial<{ published: boolean; sortOrder: number; quote: string }>,
): Review | null {
  const db = getDb();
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

  if (updates.length === 0) return null;
  params.push(id);

  const result = db.prepare(`UPDATE reviews SET ${updates.join(", ")} WHERE id = ?`).run(...params);
  if (Number(result.changes) === 0) return null;

  const row = db.prepare("SELECT * FROM reviews WHERE id = ?").get(id) as unknown as ReviewRow | undefined;
  return row ? mapReview(row) : null;
}

export function deleteReview(id: number): boolean {
  const db = getDb();
  const result = db.prepare("DELETE FROM reviews WHERE id = ?").run(id);
  return Number(result.changes) > 0;
}
