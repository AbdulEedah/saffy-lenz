import { getDb } from "@/db";
import { CONTENT_DEFAULTS, CONTENT_FIELD_BY_KEY, type ContentValues } from "@/config/content";

/** Only keys that exist in the registry are ever returned, so stale rows can never leak onto the site. */
export async function getOverrides(): Promise<ContentValues> {
  const db = await getDb();
  const rows = await db.all<{ key: string; value: string }>("SELECT key, value FROM site_content");
  const out: ContentValues = {};
  for (const row of rows) if (row.key in CONTENT_FIELD_BY_KEY) out[row.key] = row.value;
  return out;
}

/** Defaults with the admin's edits laid over them: what the live site renders. */
export async function getContent(): Promise<ContentValues> {
  return { ...CONTENT_DEFAULTS, ...(await getOverrides()) };
}

/**
 * Saves edits. A value equal to the default (or blank, except for FAQ questions where blank hides the row)
 * removes the override, so "Reset" and "type the original back" behave the same.
 */
export async function saveContent(values: ContentValues): Promise<void> {
  const db = await getDb();
  const statements = [];

  for (const [key, raw] of Object.entries(values)) {
    const field = CONTENT_FIELD_BY_KEY[key];
    if (!field) continue;
    const value = raw.trim();
    const isFaqQuestion = /^faq\.\d+\.q$/.test(key);
    if ((value === "" && !isFaqQuestion) || value === field.fallback) {
      statements.push({ sql: "DELETE FROM site_content WHERE key = ?", args: [key] });
    } else {
      statements.push({
        sql: "INSERT INTO site_content (key, value, updated_at) VALUES (?, ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at",
        args: [key, value],
      });
    }
  }

  if (statements.length > 0) await db.batch(statements);
}
