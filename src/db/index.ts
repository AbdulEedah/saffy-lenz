import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { hashPassword } from "@/lib/auth";
import { SEED_CATEGORIES, SEED_PHOTOS, SEED_REVIEWS } from "@/db/seed-data";

const globalForDb = globalThis as unknown as {
  __saffyDb?: DatabaseSync;
  __saffyInitialized?: boolean;
};

function resolveDatabasePath(): string {
  const configured = process.env.DATABASE_PATH;
  if (configured && path.isAbsolute(configured)) {
    return configured;
  }
  const relativeName = (configured ?? "data/saffy.db").replace(/^\.\//, "");
  return path.resolve(/* turbopackIgnore: true */ process.cwd(), relativeName);
}

function initializeDatabase(db: DatabaseSync): void {
  if (globalForDb.__saffyInitialized) return;

  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  const schemaPath = path.resolve(process.cwd(), "src", "db", "schema.sql");
  const schemaSql = fs.readFileSync(schemaPath, "utf-8");
  db.exec(schemaSql);

  seedIfEmpty(db);
  globalForDb.__saffyInitialized = true;
}

function seedIfEmpty(db: DatabaseSync): void {
  const categoryCount = db.prepare("SELECT COUNT(*) AS count FROM categories").get() as { count: number };
  if (categoryCount.count === 0) {
    const insertCategory = db.prepare(
      "INSERT INTO categories (slug, name, tagline, description, sort_order) VALUES (?, ?, ?, ?, ?)",
    );
    for (const cat of SEED_CATEGORIES) {
      insertCategory.run(cat.slug, cat.name, cat.tagline, cat.description, cat.sortOrder);
    }
  }

  const photoCount = db.prepare("SELECT COUNT(*) AS count FROM photos").get() as { count: number };
  if (photoCount.count === 0) {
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

  const reviewCount = db.prepare("SELECT COUNT(*) AS count FROM reviews").get() as { count: number };
  if (reviewCount.count === 0) {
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

  const adminCount = db.prepare("SELECT COUNT(*) AS count FROM admin_users").get() as { count: number };
  if (adminCount.count === 0) {
    const email = (process.env.ADMIN_EMAIL ?? "studio@saffy.photo").trim().toLowerCase();
    const rawPassword = process.env.ADMIN_PASSWORD;
    if (rawPassword && rawPassword.length >= 6) {
      const passwordHash = hashPassword(rawPassword);
      db.prepare("INSERT INTO admin_users (email, password_hash, role) VALUES (?, ?, 'admin')").run(
        email,
        passwordHash,
      );
    } else if (process.env.NODE_ENV !== "production") {
      // Development-only convenience seed if .env.local hasn't been configured yet
      const fallback = "SaffyAtelier2026!";
      const passwordHash = hashPassword(fallback);
      db.prepare("INSERT INTO admin_users (email, password_hash, role) VALUES (?, ?, 'admin')").run(
        email,
        passwordHash,
      );
    }
  }
}

export function getDb(): DatabaseSync {
  if (!globalForDb.__saffyDb) {
    const dbPath = resolveDatabasePath();
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    const db = new DatabaseSync(dbPath);
    globalForDb.__saffyDb = db;
  }
  initializeDatabase(globalForDb.__saffyDb);
  return globalForDb.__saffyDb;
}
