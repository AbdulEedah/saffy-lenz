import { sqliteToIso } from "@/lib/dates";
import { getDb } from "@/db";
import { deleteUploadedImageIfLocal } from "@/lib/storage";
import type { AspectRatio, Category, CategorySlug, Photo } from "@/types/portfolio";

interface CategoryRow {
  id: number;
  slug: CategorySlug;
  name: string;
  tagline: string;
  description: string;
  sort_order: number;
}

interface PhotoRow {
  id: number;
  category_id: number;
  category_slug: CategorySlug;
  category_name: string;
  title: string;
  caption: string;
  image_url: string;
  alt_text: string;
  camera_spec: string;
  location: string;
  year: number;
  aspect_ratio: AspectRatio;
  featured: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

function mapCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    description: row.description,
    sortOrder: row.sort_order,
  };
}

function mapPhoto(row: PhotoRow): Photo {
  return {
    id: row.id,
    categoryId: row.category_id,
    categorySlug: row.category_slug,
    categoryName: row.category_name,
    title: row.title,
    caption: row.caption,
    imageUrl: row.image_url,
    altText: row.alt_text,
    cameraSpec: row.camera_spec,
    location: row.location,
    year: row.year,
    aspectRatio: row.aspect_ratio,
    featured: row.featured === 1,
    sortOrder: row.sort_order,
    createdAt: sqliteToIso(row.created_at),
    updatedAt: sqliteToIso(row.updated_at),
  };
}

export function listCategories(): Category[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT id, slug, name, tagline, description, sort_order FROM categories ORDER BY sort_order ASC")
    .all() as unknown as CategoryRow[];
  return rows.map(mapCategory);
}

export function listPhotos(filters?: { categorySlug?: CategorySlug; featuredOnly?: boolean }): Photo[] {
  const db = getDb();
  const clauses: string[] = [];
  const params: Array<string | number> = [];

  if (filters?.categorySlug) {
    clauses.push("c.slug = ?");
    params.push(filters.categorySlug);
  }
  if (filters?.featuredOnly) {
    clauses.push("p.featured = 1");
  }

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const sql = `
    SELECT
      p.id, p.category_id, c.slug AS category_slug, c.name AS category_name,
      p.title, p.caption, p.image_url, p.alt_text, p.camera_spec,
      p.location, p.year, p.aspect_ratio, p.featured, p.sort_order,
      p.created_at, p.updated_at
    FROM photos p
    INNER JOIN categories c ON c.id = p.category_id
    ${whereSql}
    ORDER BY c.sort_order ASC, p.sort_order ASC, p.created_at DESC, p.id DESC
  `;

  const rows = db.prepare(sql).all(...params) as unknown as PhotoRow[];
  return rows.map(mapPhoto);
}

export function getPhotoById(id: number): Photo | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT
        p.id, p.category_id, c.slug AS category_slug, c.name AS category_name,
        p.title, p.caption, p.image_url, p.alt_text, p.camera_spec,
        p.location, p.year, p.aspect_ratio, p.featured, p.sort_order,
        p.created_at, p.updated_at
      FROM photos p
      INNER JOIN categories c ON c.id = p.category_id
      WHERE p.id = ?`,
    )
    .get(id) as unknown as PhotoRow | undefined;

  return row ? mapPhoto(row) : null;
}

export function createPhoto(input: {
  categorySlug: CategorySlug;
  title: string;
  caption: string;
  imageUrl: string;
  altText: string;
  cameraSpec: string;
  location: string;
  year: number;
  aspectRatio: AspectRatio;
  featured: boolean;
  sortOrder: number;
}): Photo {
  const db = getDb();
  const cat = db.prepare("SELECT id FROM categories WHERE slug = ?").get(input.categorySlug) as
    | { id: number }
    | undefined;
  if (!cat) {
    throw new Error(`Unknown category slug: ${input.categorySlug}`);
  }

  const result = db
    .prepare(
      `INSERT INTO photos (
        category_id, title, caption, image_url, alt_text, camera_spec,
        location, year, aspect_ratio, featured, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      cat.id,
      input.title,
      input.caption,
      input.imageUrl,
      input.altText,
      input.cameraSpec,
      input.location,
      input.year,
      input.aspectRatio,
      input.featured ? 1 : 0,
      input.sortOrder,
    );

  const created = getPhotoById(Number(result.lastInsertRowid));
  if (!created) {
    throw new Error("Failed to read created photo record.");
  }
  return created;
}

export function updatePhoto(
  id: number,
  patch: Partial<{
    categorySlug: CategorySlug;
    title: string;
    caption: string;
    altText: string;
    cameraSpec: string;
    location: string;
    year: number;
    aspectRatio: AspectRatio;
    featured: boolean;
    sortOrder: number;
  }>,
): Photo | null {
  const db = getDb();
  const existing = getPhotoById(id);
  if (!existing) return null;

  const updates: string[] = [];
  const params: Array<string | number> = [];

  if (patch.categorySlug !== undefined) {
    const cat = db.prepare("SELECT id FROM categories WHERE slug = ?").get(patch.categorySlug) as
      | { id: number }
      | undefined;
    if (!cat) throw new Error(`Unknown category slug: ${patch.categorySlug}`);
    updates.push("category_id = ?");
    params.push(cat.id);
  }
  if (patch.title !== undefined) {
    updates.push("title = ?");
    params.push(patch.title);
  }
  if (patch.caption !== undefined) {
    updates.push("caption = ?");
    params.push(patch.caption);
  }
  if (patch.altText !== undefined) {
    updates.push("alt_text = ?");
    params.push(patch.altText);
  }
  if (patch.cameraSpec !== undefined) {
    updates.push("camera_spec = ?");
    params.push(patch.cameraSpec);
  }
  if (patch.location !== undefined) {
    updates.push("location = ?");
    params.push(patch.location);
  }
  if (patch.year !== undefined) {
    updates.push("year = ?");
    params.push(patch.year);
  }
  if (patch.aspectRatio !== undefined) {
    updates.push("aspect_ratio = ?");
    params.push(patch.aspectRatio);
  }
  if (patch.featured !== undefined) {
    updates.push("featured = ?");
    params.push(patch.featured ? 1 : 0);
  }
  if (patch.sortOrder !== undefined) {
    updates.push("sort_order = ?");
    params.push(patch.sortOrder);
  }

  if (updates.length === 0) return existing;

  updates.push("updated_at = datetime('now')");
  params.push(id);

  db.prepare(`UPDATE photos SET ${updates.join(", ")} WHERE id = ?`).run(...params);
  return getPhotoById(id);
}

export function deletePhoto(id: number): boolean {
  const db = getDb();
  const existing = getPhotoById(id);
  if (!existing) return false;

  const result = db.prepare("DELETE FROM photos WHERE id = ?").run(id);
  if (Number(result.changes) > 0) {
    deleteUploadedImageIfLocal(existing.imageUrl);
    return true;
  }
  return false;
}
