import type { NextRequest } from "next/server";
import { getDb } from "@/db";
import { apiError, apiSuccess, logServerError } from "@/lib/api-response";
import { buildSessionCookieOptions, createSessionToken, verifySameOrigin } from "@/lib/auth";
import { burnPasswordCheck, verifyPassword } from "@/lib/password";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation";

interface AdminRow {
  id: number;
  email: string;
  password_hash: string;
  role: "admin";
}

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS_PER_IP = 10;
const MAX_ATTEMPTS_PER_EMAIL = 5;

function tooMany(retryAfterSeconds: number) {
  const res = apiError("RATE_LIMITED", "Too many sign-in attempts. Please try again later.", 429);
  res.headers.set("Retry-After", String(retryAfterSeconds));
  return res;
}

export async function POST(req: NextRequest) {
  try {
    if (!verifySameOrigin(req)) {
      return apiError("FORBIDDEN", "Cross-origin request rejected.", 403);
    }

    const ipLimit = checkRateLimit(`login:ip:${clientIp(req)}`, MAX_ATTEMPTS_PER_IP, WINDOW_MS);
    if (!ipLimit.allowed) return tooMany(ipLimit.retryAfterSeconds);

    const body = await req.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(
        "VALIDATION_ERROR",
        "Invalid login credentials format.",
        400,
        parsed.error.flatten().fieldErrors,
      );
    }

    const email = parsed.data.email.toLowerCase();
    const emailLimit = checkRateLimit(`login:email:${email}`, MAX_ATTEMPTS_PER_EMAIL, WINDOW_MS);
    if (!emailLimit.allowed) return tooMany(emailLimit.retryAfterSeconds);

    const db = getDb();
    const admin = db
      .prepare("SELECT id, email, password_hash, role FROM admin_users WHERE email = ?")
      .get(email) as unknown as AdminRow | undefined;

    // Same work whether or not the email exists, so response time does not reveal valid emails.
    const valid = admin
      ? await verifyPassword(parsed.data.password, admin.password_hash)
      : (await burnPasswordCheck(parsed.data.password), false);

    if (!admin || !valid) {
      return apiError("INVALID_CREDENTIALS", "Invalid studio email or password.", 401);
    }

    db.prepare("UPDATE admin_users SET last_login_at = datetime('now') WHERE id = ?").run(admin.id);

    const token = await createSessionToken(
      { userId: admin.id, email: admin.email, role: "admin" },
      admin.password_hash,
    );

    const response = apiSuccess({
      user: { id: admin.id, email: admin.email, role: admin.role },
    });
    response.cookies.set({
      ...buildSessionCookieOptions(),
      value: token,
    });
    return response;
  } catch (error) {
    logServerError("POST /api/auth/login", error);
    return apiError("INTERNAL_ERROR", "Unable to sign in right now.", 500);
  }
}
