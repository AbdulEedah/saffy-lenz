import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const dbPath = path.resolve(process.cwd(), process.env.DATABASE_PATH ?? "./data/saffy.db");
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new DatabaseSync(dbPath);
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");

const schemaPath = path.resolve(process.cwd(), "src", "db", "schema.sql");
db.exec(fs.readFileSync(schemaPath, "utf-8"));

const categoryCount = db.prepare("SELECT COUNT(*) AS count FROM categories").get();
if (categoryCount.count === 0) {
  const stmt = db.prepare(
    "INSERT INTO categories (slug, name, tagline, description, sort_order) VALUES (?, ?, ?, ?, ?)",
  );
  stmt.run("portrait", "Portrait", "Intimate character studies in chiaroscuro.", "Unrushed medium-format sittings.", 1);
  stmt.run("wedding", "Wedding", "Heirloom monochrome cinema for modern vows.", "Architectural framing paired with fleeting emotion.", 2);
  stmt.run("editorials", "Editorials", "High-fashion campaigns and sculptural silhouettes.", "Tailored commissions for fashion houses.", 3);
}

const adminCount = db.prepare("SELECT COUNT(*) AS count FROM admin_users").get();
if (adminCount.count === 0) {
  const email = (process.env.ADMIN_EMAIL ?? "studio@saffy.photo").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "SaffyAtelier2026!";
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  db.prepare("INSERT INTO admin_users (email, password_hash, role) VALUES (?, ?, 'admin')").run(
    email,
    `${salt}:${hash}`,
  );
}

db.close();
console.log("Seed script completed.");
