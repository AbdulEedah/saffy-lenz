import type { DatabaseSync } from "node:sqlite";

/**
 * Versioned migrations tracked with `PRAGMA user_version`.
 * Append new entries; never edit a released one.
 * Keep this file free of path aliases and non-erasable TS syntax: `node src/db/migrate.mjs` imports it directly.
 */
interface Migration {
  version: number;
  /** Table rebuilds need foreign keys off, which SQLite only honours outside a transaction. */
  foreignKeysOff?: boolean;
  sql: string;
}

const MIGRATIONS: Migration[] = [
  {
    version: 1,
    sql: `
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE CHECK (slug IN ('portrait', 'wedding', 'editorials')),
  name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  description TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  caption TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL,
  alt_text TEXT NOT NULL,
  camera_spec TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  year INTEGER NOT NULL DEFAULT 2026,
  aspect_ratio TEXT NOT NULL DEFAULT '4/5' CHECK (aspect_ratio IN ('4/5', '3/4', '1/1', '16/10', '2/3')),
  featured INTEGER NOT NULL DEFAULT 0 CHECK (featured IN (0, 1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_photos_category ON photos(category_id, sort_order, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_photos_featured ON photos(featured, sort_order);

CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_name TEXT NOT NULL,
  client_role TEXT NOT NULL,
  category_slug TEXT NOT NULL CHECK (category_slug IN ('portrait', 'wedding', 'editorials')),
  quote TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  project_title TEXT NOT NULL DEFAULT '',
  published INTEGER NOT NULL DEFAULT 1 CHECK (published IN (0, 1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_reviews_published ON reviews(published, sort_order, created_at DESC);

CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_name TEXT NOT NULL,
  client_email TEXT NOT NULL,
  client_phone TEXT NOT NULL DEFAULT '',
  category_slug TEXT NOT NULL CHECK (category_slug IN ('portrait', 'wedding', 'editorials')),
  preferred_date TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  budget_tier TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewing', 'confirmed', 'archived')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status, created_at DESC);

CREATE TABLE IF NOT EXISTS admin_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_login_at TEXT
);
`,
  },
  {
    // Category slugs are validated by Zod and live in config; drop the hard-coded CHECKs so a new
    // category no longer needs a table rebuild.
    version: 2,
    foreignKeysOff: true,
    sql: `
CREATE TABLE categories_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  description TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
INSERT INTO categories_new (id, slug, name, tagline, description, sort_order, created_at)
  SELECT id, slug, name, tagline, description, sort_order, created_at FROM categories;
DROP TABLE categories;
ALTER TABLE categories_new RENAME TO categories;

CREATE TABLE reviews_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_name TEXT NOT NULL,
  client_role TEXT NOT NULL,
  category_slug TEXT NOT NULL,
  quote TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  project_title TEXT NOT NULL DEFAULT '',
  published INTEGER NOT NULL DEFAULT 1 CHECK (published IN (0, 1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
INSERT INTO reviews_new (id, client_name, client_role, category_slug, quote, rating, project_title, published, sort_order, created_at)
  SELECT id, client_name, client_role, category_slug, quote, rating, project_title, published, sort_order, created_at FROM reviews;
DROP TABLE reviews;
ALTER TABLE reviews_new RENAME TO reviews;
CREATE INDEX IF NOT EXISTS idx_reviews_published ON reviews(published, sort_order, created_at DESC);

CREATE TABLE bookings_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_name TEXT NOT NULL,
  client_email TEXT NOT NULL,
  client_phone TEXT NOT NULL DEFAULT '',
  category_slug TEXT NOT NULL,
  preferred_date TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  budget_tier TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewing', 'confirmed', 'archived')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
INSERT INTO bookings_new (id, client_name, client_email, client_phone, category_slug, preferred_date, location, budget_tier, message, status, created_at, updated_at)
  SELECT id, client_name, client_email, client_phone, category_slug, preferred_date, location, budget_tier, message, status, created_at, updated_at FROM bookings;
DROP TABLE bookings;
ALTER TABLE bookings_new RENAME TO bookings;
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status, created_at DESC);
`,
  },
];

export const LATEST_SCHEMA_VERSION = MIGRATIONS[MIGRATIONS.length - 1].version;

/** Applies pending migrations, each in its own transaction. Returns the resulting schema version. */
export function runMigrations(db: DatabaseSync): number {
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA busy_timeout = 5000;");
  db.exec("PRAGMA foreign_keys = ON;");

  const current = (db.prepare("PRAGMA user_version").get() as { user_version: number }).user_version;

  for (const migration of MIGRATIONS) {
    if (migration.version <= current) continue;

    if (migration.foreignKeysOff) db.exec("PRAGMA foreign_keys = OFF;");
    try {
      db.exec("BEGIN IMMEDIATE;");
      try {
        // Another process may have applied this while we waited for the write lock.
        const live = (db.prepare("PRAGMA user_version").get() as { user_version: number }).user_version;
        if (live < migration.version) {
          db.exec(migration.sql);
          const violations = db.prepare("PRAGMA foreign_key_check").all();
          if (violations.length > 0) {
            throw new Error(`Migration ${migration.version} left foreign key violations.`);
          }
          db.exec(`PRAGMA user_version = ${migration.version};`);
        }
        db.exec("COMMIT;");
      } catch (error) {
        db.exec("ROLLBACK;");
        throw error;
      }
    } finally {
      if (migration.foreignKeysOff) db.exec("PRAGMA foreign_keys = ON;");
    }
  }

  return LATEST_SCHEMA_VERSION;
}
