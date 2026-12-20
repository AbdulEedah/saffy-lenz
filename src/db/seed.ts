import type { DatabaseSync } from "node:sqlite";
import { SEED_CATEGORIES, SEED_PHOTOS, SEED_REVIEWS } from "./seed-data.ts";

/** Inserts starter categories, plates and reviews into any table that is still empty. */
export function seedIfEmpty(db: DatabaseSync): void {
  const count = (table: string): number =>
    (db.prepare(`SELECT COUNT(*) AS count FROM ${table}`).get() as { count: number }).count;

  if (count("categories") === 0) {
    const insertCategory = db.prepare(
      "INSERT INTO categories (slug, name, tagline, description, sort_order) VALUES (?, ?, ?, ?, ?)",
    );
    for (const cat of SEED_CATEGORIES) {
      insertCategory.run(cat.slug, cat.name, cat.tagline, cat.description, cat.sortOrder);
    }
  }

  if (count("photos") === 0) {
    const getCategoryId = db.prepare("SELECT id FROM categories WHERE slug = ?");
    const insertPhoto = db.prepare(
      `INSERT INTO photos (
        category_id, title, caption, image_url, alt_text, camera_spec,
        location, year, aspect_ratio, featured, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const photo of SEED_PHOTOS) {
      const row = getCategoryId.get(photo.categorySlug) as { id: number } | undefined;
      if (!row) continue;
      insertPhoto.run(
        row.id,
        photo.title,
        photo.caption,
        photo.imageUrl,
        photo.altText,
        photo.cameraSpec,
        photo.location,
        photo.year,
        photo.aspectRatio,
        photo.featured ? 1 : 0,
        photo.sortOrder,
      );
    }
  }

  if (count("reviews") === 0) {
    const insertReview = db.prepare(
      `INSERT INTO reviews (
        client_name, client_role, category_slug, quote, rating, project_title, published, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const rev of SEED_REVIEWS) {
      insertReview.run(
        rev.clientName,
        rev.clientRole,
        rev.categorySlug,
        rev.quote,
        rev.rating,
        rev.projectTitle,
        rev.published ? 1 : 0,
        rev.sortOrder,
      );
    }
  }
}
