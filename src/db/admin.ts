import type { DatabaseSync } from "node:sqlite";
import { MIN_ADMIN_PASSWORD_LENGTH, hashPasswordSync, verifyPasswordSync } from "../lib/password.ts";

/**
 * Makes ADMIN_EMAIL / ADMIN_PASSWORD the source of truth for the single studio admin.
 * - No admin yet: create one (requires a strong password; there is no built-in default).
 * - Admin exists and the env values differ: update them, which also revokes old sessions.
 * Returns a human-readable warning when nothing could be done, otherwise null.
 */
export function syncAdminUser(db: DatabaseSync): string | null {
  const email = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";

  const existing = db.prepare("SELECT id, email, password_hash FROM admin_users ORDER BY id LIMIT 1").get() as
    | { id: number; email: string; password_hash: string }
    | undefined;

  if (!email || !password) {
    return existing
      ? null
      : "No admin user exists. Set ADMIN_EMAIL and ADMIN_PASSWORD, then restart, to create the studio login.";
  }
  if (password.length < MIN_ADMIN_PASSWORD_LENGTH) {
    return `ADMIN_PASSWORD must be at least ${MIN_ADMIN_PASSWORD_LENGTH} characters; admin account was not changed.`;
  }

  if (!existing) {
    db.prepare("INSERT INTO admin_users (email, password_hash, role) VALUES (?, ?, 'admin')").run(
      email,
      hashPasswordSync(password),
    );
    return null;
  }

  const passwordMatches = verifyPasswordSync(password, existing.password_hash);
  if (existing.email !== email || !passwordMatches) {
    db.prepare("UPDATE admin_users SET email = ?, password_hash = ? WHERE id = ?").run(
      email,
      passwordMatches ? existing.password_hash : hashPasswordSync(password),
      existing.id,
    );
  }
  return null;
}
