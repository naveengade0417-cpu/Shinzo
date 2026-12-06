import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { getSqliteDb } from "@/lib/db/sqlite";

export async function GET() {
  const mode = isSupabaseConfigured() ? "supabase" : "sqlite";
  if (mode === "sqlite") {
    getSqliteDb();
  }
  return NextResponse.json({
    ok: true,
    brand: "SHINZO",
    backend: mode,
    timestamp: new Date().toISOString(),
  });
}
