import type { Db } from "./db.ts";
import { SEED_CATEGORIES, SEED_PHOTOS, SEED_REVIEWS } from "./seed-data.ts";

/** Inserts starter categories, plates and reviews into any table that is still empty. */
export async function seedIfEmpty(db: Db): Promise<void> {
  const count = async (table: string): Promise<number> =>
    (await db.get<{ count: number }>(`SELECT COUNT(*) AS count FROM ${table}`))?.count ?? 0;

  if ((await count("categories")) === 0) {
    await db.batch(
      SEED_CATEGORIES.map((cat) => ({
        sql: "INSERT INTO categories (slug, name, tagline, description, sort_order) VALUES (?, ?, ?, ?, ?)",
        args: [cat.slug, cat.name, cat.tagline, cat.description, cat.sortOrder],
      })),
    );
  }

  if ((await count("photos")) === 0) {
    const statements = [];
    for (const photo of SEED_PHOTOS) {
      const row = await db.get<{ id: number }>("SELECT id FROM categories WHERE slug = ?", [photo.categorySlug]);
      if (!row) continue;
      statements.push({
        sql: `INSERT INTO photos (
          category_id, title, caption, image_url, alt_text, camera_spec,
          location, year, aspect_ratio, featured, sort_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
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
        ],
      });
    }
    if (statements.length > 0) await db.batch(statements);
  }

  if ((await count("reviews")) === 0) {
    await db.batch(
      SEED_REVIEWS.map((rev) => ({
        sql: `INSERT INTO reviews (
          client_name, client_role, category_slug, quote, rating, project_title, published, sort_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          rev.clientName,
          rev.clientRole,
          rev.categorySlug,
          rev.quote,
          rev.rating,
          rev.projectTitle,
          rev.published ? 1 : 0,
          rev.sortOrder,
        ],
      })),
    );
  }
}
