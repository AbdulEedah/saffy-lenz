import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { SignJWT, jwtVerify } from "jose";
import { getDb } from "@/db";
import { passwordFingerprint } from "@/lib/password";
import type { AdminSession } from "@/types/portfolio";

export const SESSION_COOKIE_NAME = "saffy_studio_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

const globalForSecret = globalThis as unknown as { __saffyDevSecret?: string };

function getSessionSecretKey(): Uint8Array {
  const configured = process.env.SESSION_SECRET;
  if (configured && configured.length >= 32) {
    return new TextEncoder().encode(configured);
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET environment variable must be set and at least 32 characters in production.");
  }

  // Dev only: survives HMR reloads so sessions are not invalidated on every edit.
  if (!globalForSecret.__saffyDevSecret) {
    globalForSecret.__saffyDevSecret = crypto.randomBytes(32).toString("hex");
  }
  return new TextEncoder().encode(globalForSecret.__saffyDevSecret);
}

export async function createSessionToken(session: AdminSession, passwordHash: string): Promise<string> {
  const key = getSessionSecretKey();
  return new SignJWT({
    sub: String(session.userId),
    email: session.email,
    role: session.role,
    pv: passwordFingerprint(passwordHash),
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(key);
}

/**
 * Verifies the JWT, then confirms the admin still exists and has not changed their password
 * since the token was issued, so a password change or a deleted admin revokes old sessions.
 */
export async function verifySessionToken(token: string): Promise<AdminSession | null> {
  try {
    const key = getSessionSecretKey();
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    const userId = Number(payload.sub);
    const email = typeof payload.email === "string" ? payload.email : "";
    const role = payload.role === "admin" ? "admin" : null;
    const pv = typeof payload.pv === "string" ? payload.pv : "";
    if (!Number.isInteger(userId) || userId <= 0 || !email || !role || !pv) {
      return null;
    }

    const db = await getDb();
    const row = await db.get<{ email: string; password_hash: string }>(
      "SELECT email, password_hash FROM admin_users WHERE id = ?",
      [userId],
    );
    if (!row || row.email !== email || passwordFingerprint(row.password_hash) !== pv) {
      return null;
    }
    return { userId, email, role };
  } catch {
    return null;
  }
}

export async function getAdminSessionFromCookies(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getAdminSessionFromRequest(req: NextRequest): Promise<AdminSession | null> {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export function buildSessionCookieOptions(maxAgeSeconds = SESSION_TTL_SECONDS) {
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

function allowedHosts(req: NextRequest): Set<string> {
  const hosts = new Set<string>();
  const host = req.headers.get("host");
  if (host) hosts.add(host);
  const forwarded = req.headers.get("x-forwarded-host");
  if (forwarded) hosts.add(forwarded.split(",")[0].trim());
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (site) {
    try {
      hosts.add(new URL(site).host);
    } catch {
      /* ignore malformed site URL */
    }
  }
  return hosts;
}

/**
 * CSRF defence for mutating requests: fetch-metadata first, then Origin/Referer against the
 * site's own hosts. A request carrying neither is rejected (browsers always send one of them).
 */
export function verifySameOrigin(req: NextRequest): boolean {
  const fetchSite = req.headers.get("sec-fetch-site");
  if (fetchSite) {
    return fetchSite === "same-origin" || fetchSite === "none";
  }

  const hosts = allowedHosts(req);
  const source = req.headers.get("origin") ?? req.headers.get("referer");
  if (!source || hosts.size === 0) return false;
  try {
    return hosts.has(new URL(source).host);
  } catch {
    return false;
  }
}
