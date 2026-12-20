import { sqliteToIso } from "@/lib/dates";
import { getDb } from "@/db";
import { deleteUploadedImage } from "@/lib/storage";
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
  deck_order: number;
  created_at: string;
  updated_at: string;
}

const PHOTO_COLUMNS = `
  p.id, p.category_id, c.slug AS category_slug, c.name AS category_name,
  p.title, p.caption, p.image_url, p.alt_text, p.camera_spec,
  p.location, p.year, p.aspect_ratio, p.featured, p.sort_order, p.deck_order,
  p.created_at, p.updated_at`;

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
    deckOrder: row.deck_order,
    createdAt: sqliteToIso(row.created_at),
    updatedAt: sqliteToIso(row.updated_at),
  };
}

export async function listCategories(): Promise<Category[]> {
  const db = await getDb();
  const rows = await db.all<CategoryRow>(
    "SELECT id, slug, name, tagline, description, sort_order FROM categories ORDER BY sort_order ASC",
  );
  return rows.map(mapCategory);
}

export async function listPhotos(filters?: { categorySlug?: CategorySlug; featuredOnly?: boolean }): Promise<Photo[]> {
  const db = await getDb();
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
  const rows = await db.all<PhotoRow>(
    `SELECT ${PHOTO_COLUMNS}
    FROM photos p
    INNER JOIN categories c ON c.id = p.category_id
    ${whereSql}
    ORDER BY c.sort_order ASC, p.sort_order ASC, p.created_at DESC, p.id DESC`,
    params,
  );
  return rows.map(mapPhoto);
}

export async function getPhotoById(id: number): Promise<Photo | null> {
  const db = await getDb();
  const row = await db.get<PhotoRow>(
    `SELECT ${PHOTO_COLUMNS}
    FROM photos p
    INNER JOIN categories c ON c.id = p.category_id
    WHERE p.id = ?`,
    [id],
  );
  return row ? mapPhoto(row) : null;
}

export async function createPhoto(input: {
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
}): Promise<Photo> {
  const db = await getDb();
  const cat = await db.get<{ id: number }>("SELECT id FROM categories WHERE slug = ?", [input.categorySlug]);
  if (!cat) {
    throw new Error(`Unknown category slug: ${input.categorySlug}`);
  }

  const result = await db.run(
    `INSERT INTO photos (
      category_id, title, caption, image_url, alt_text, camera_spec,
      location, year, aspect_ratio, featured, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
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
    ],
  );

  const created = await getPhotoById(result.lastInsertRowid);
  if (!created) {
    throw new Error("Failed to read created photo record.");
  }
  return created;
}

export async function updatePhoto(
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
    deckOrder: number;
  }>,
): Promise<Photo | null> {
  const db = await getDb();
  const existing = await getPhotoById(id);
  if (!existing) return null;

  const updates: string[] = [];
  const params: Array<string | number> = [];
  const set = (column: string, value: string | number) => {
    updates.push(`${column} = ?`);
    params.push(value);
  };

  if (patch.categorySlug !== undefined) {
    const cat = await db.get<{ id: number }>("SELECT id FROM categories WHERE slug = ?", [patch.categorySlug]);
    if (!cat) throw new Error(`Unknown category slug: ${patch.categorySlug}`);
    set("category_id", cat.id);
  }
  if (patch.title !== undefined) set("title", patch.title);
  if (patch.caption !== undefined) set("caption", patch.caption);
  if (patch.altText !== undefined) set("alt_text", patch.altText);
  if (patch.cameraSpec !== undefined) set("camera_spec", patch.cameraSpec);
  if (patch.location !== undefined) set("location", patch.location);
  if (patch.year !== undefined) set("year", patch.year);
  if (patch.aspectRatio !== undefined) set("aspect_ratio", patch.aspectRatio);
  if (patch.featured !== undefined) set("featured", patch.featured ? 1 : 0);
  if (patch.sortOrder !== undefined) set("sort_order", patch.sortOrder);
  if (patch.deckOrder !== undefined) set("deck_order", patch.deckOrder);

  if (updates.length === 0) return existing;

  updates.push("updated_at = datetime('now')");
  params.push(id);

  await db.run(`UPDATE photos SET ${updates.join(", ")} WHERE id = ?`, params);
  return getPhotoById(id);
}

/** Swaps the stored image for a plate and removes the old file. Returns null if the plate is gone. */
export async function replacePhotoImage(id: number, imageUrl: string): Promise<Photo | null> {
  const db = await getDb();
  const existing = await getPhotoById(id);
  if (!existing) return null;
  await db.run("UPDATE photos SET image_url = ?, updated_at = datetime('now') WHERE id = ?", [imageUrl, id]);
  if (existing.imageUrl !== imageUrl) await deleteUploadedImage(existing.imageUrl);
  return getPhotoById(id);
}

export async function deletePhoto(id: number): Promise<boolean> {
  const db = await getDb();
  const existing = await getPhotoById(id);
  if (!existing) return false;

  const result = await db.run("DELETE FROM photos WHERE id = ?", [id]);
  if (result.changes > 0) {
    await deleteUploadedImage(existing.imageUrl);
    return true;
  }
  return false;
}
