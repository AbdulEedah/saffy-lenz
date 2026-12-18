import type { NextRequest } from "next/server";
import { getDb } from "@/db";
import { apiError, apiSuccess, logServerError } from "@/lib/api-response";
import {
  buildSessionCookieOptions,
  createSessionToken,
  verifyPassword,
  verifySameOrigin,
} from "@/lib/auth";
import { loginSchema } from "@/lib/validation";

interface AdminRow {
  id: number;
  email: string;
  password_hash: string;
  role: "admin";
}

export async function POST(req: NextRequest) {
  try {
    if (!verifySameOrigin(req)) {
      return apiError("FORBIDDEN", "Cross-origin request rejected.", 403);
    }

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
    const db = getDb();
    const admin = db
      .prepare("SELECT id, email, password_hash, role FROM admin_users WHERE email = ?")
      .get(email) as unknown as AdminRow | undefined;

    if (!admin || !verifyPassword(parsed.data.password, admin.password_hash)) {
      return apiError("INVALID_CREDENTIALS", "Invalid studio email or password.", 401);
    }

    db.prepare("UPDATE admin_users SET last_login_at = datetime('now') WHERE id = ?").run(admin.id);

    const token = await createSessionToken({
      userId: admin.id,
      email: admin.email,
      role: "admin",
    });

    const response = apiSuccess({
      user: {
        id: admin.id,
        email: admin.email,
        role: admin.role,
      },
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
