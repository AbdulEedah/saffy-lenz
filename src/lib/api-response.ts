import { NextResponse } from "next/server";

export interface ApiErrorPayload {
  ok: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
}

export interface ApiSuccessPayload<T> {
  ok: true;
  data: T;
}

export function apiSuccess<T>(data: T, status = 200): NextResponse<ApiSuccessPayload<T>> {
  return NextResponse.json({ ok: true, data }, { status });
}

export function apiError(
  code: string,
  message: string,
  status = 400,
  details?: Record<string, string[]>,
): NextResponse<ApiErrorPayload> {
  return NextResponse.json(
    {
      ok: false,
      error: {
        code,
        message,
        ...(details ? { details } : {}),
      },
    },
    { status },
  );
}

export function logServerError(context: string, error: unknown): void {
  const err = error instanceof Error ? { name: error.name, message: error.message } : { raw: String(error) };
  console.error(
    JSON.stringify({
      level: "error",
      timestamp: new Date().toISOString(),
      context,
      error: err,
    }),
  );
}
