import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function apiSuccess<T>(data: T, status = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}

export function apiError(err: unknown, fallbackStatus = 400) {
  if (err instanceof ZodError) {
    return NextResponse.json(
      {
        ok: false,
        error: err.issues[0]?.message || "Validation failed",
        issues: err.issues,
      },
      { status: 400 }
    );
  }
  const message =
    err instanceof Error ? err.message : "An unexpected error occurred";
  if (message === "UNAUTHORIZED") {
    return NextResponse.json(
      { ok: false, error: "Authentication required" },
      { status: 401 }
    );
  }
  if (message === "FORBIDDEN") {
    return NextResponse.json(
      { ok: false, error: "Insufficient permissions" },
      { status: 403 }
    );
  }
  return NextResponse.json(
    { ok: false, error: message },
    { status: fallbackStatus }
  );
}
