import crypto from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(crypto.scrypt) as (
  password: string,
  salt: string,
  keylen: number,
) => Promise<Buffer>;

export const MIN_ADMIN_PASSWORD_LENGTH = 12;

/** Hashes a password with a per-user 16-byte random salt using scrypt (blocking; use for boot-time seeding only). */
export function hashPasswordSync(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function compare(candidate: Buffer, storedHex: string): boolean {
  const original = Buffer.from(storedHex, "hex");
  if (candidate.length !== original.length) return false;
  return crypto.timingSafeEqual(candidate, original);
}

/** Non-blocking, timing-safe verification against a stored `salt:hash` value. */
export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split(":");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return false;
  const candidate = await scryptAsync(password, parts[0], 64);
  return compare(candidate, parts[1]);
}

export function verifyPasswordSync(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return false;
  return compare(crypto.scryptSync(password, parts[0], 64), parts[1]);
}

// A throwaway hash so unknown-email logins spend the same time as real ones.
const DUMMY_HASH = hashPasswordSync(crypto.randomBytes(16).toString("hex"));

export async function burnPasswordCheck(password: string): Promise<void> {
  await verifyPassword(password, DUMMY_HASH);
}

/** Short fingerprint of a stored hash, embedded in session tokens so a password change revokes them. */
export function passwordFingerprint(storedHash: string): string {
  return crypto.createHash("sha256").update(storedHash).digest("hex").slice(0, 16);
}
