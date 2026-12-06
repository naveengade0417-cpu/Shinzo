#!/usr/bin/env node
/**
 * Create or promote a SHINZO Admin or Staff user in the local SQLite database
 * (or Supabase when SUPABASE_SERVICE_ROLE_KEY is configured).
 *
 * Usage:
 *   node scripts/create-admin.mjs <email> <password> "<fullName>" [admin|staff]
 */

import crypto from "crypto";
import path from "path";
import fs from "fs";
import Database from "better-sqlite3";

const [, , emailArg, passwordArg, nameArg = "SHINZO Admin", roleArg = "admin"] =
  process.argv;

if (!emailArg || !passwordArg) {
  console.error(
    'Usage: node scripts/create-admin.mjs <email> <password> "<fullName>" [admin|staff]'
  );
  process.exit(1);
}

if (!["admin", "staff"].includes(roleArg)) {
  console.error("Role must be 'admin' or 'staff'.");
  process.exit(1);
}

const email = emailArg.trim().toLowerCase();
const password = passwordArg;
const fullName = nameArg.trim();

function hashPassword(pwd) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(pwd, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

async function run() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (supabaseUrl && serviceKey) {
    const { createClient } = await import("@supabase/supabase-js");
    const adminClient = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: usersData, error: listErr } =
      await adminClient.auth.admin.listUsers();
    if (listErr) throw listErr;

    let user = usersData.users.find((u) => u.email?.toLowerCase() === email);
    if (!user) {
      const { data: created, error: createErr } =
        await adminClient.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: { full_name: fullName, phone: "9182361042" },
        });
      if (createErr) throw createErr;
      user = created.user;
    }

    const { error: upsertErr } = await adminClient.from("profiles").upsert({
      id: user.id,
      role: roleArg,
      full_name: fullName,
      email,
      phone: "9182361042",
      is_active: true,
    });
    if (upsertErr) throw upsertErr;

    if (roleArg === "staff") {
      await adminClient.from("staff").upsert(
        {
          user_id: user.id,
          full_name: fullName,
          email,
          phone: "9182361042",
          service_area: "Bengaluru Central",
          vehicle_specialty: "both",
          is_active: true,
        },
        { onConflict: "email" }
      );
    }

    console.log(`Supabase ${roleArg} account ready: ${email}`);
    return;
  }

  // Local SQLite mode
  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  const dbPath = path.join(dataDir, "shinzo.db");
  if (!fs.existsSync(dbPath)) {
    console.error(
      "Local database not initialized yet. Start the Next.js server once or hit /api/plans before running this script."
    );
    process.exit(1);
  }

  const db = new Database(dbPath);
  const existing = db
    .prepare("SELECT id FROM profiles WHERE email = ?")
    .get(email);
  const roleRow = db
    .prepare("SELECT id FROM roles WHERE name = ?")
    .get(roleArg);

  const userId = existing ? existing.id : crypto.randomUUID();
  if (existing) {
    db.prepare(
      "UPDATE profiles SET role = ?, role_id = ?, full_name = ?, is_active = 1, updated_at = datetime('now') WHERE id = ?"
    ).run(roleArg, roleRow?.id ?? null, fullName, userId);
  } else {
    db.prepare(
      "INSERT INTO profiles (id, role_id, role, full_name, email, phone, is_active) VALUES (?, ?, ?, ?, ?, '9182361042', 1)"
    ).run(userId, roleRow?.id ?? null, roleArg, fullName, email);
  }

  const hash = hashPassword(password);
  db.prepare(
    "INSERT INTO password_hashes (user_id, password_hash) VALUES (?, ?) ON CONFLICT(user_id) DO UPDATE SET password_hash = excluded.password_hash, updated_at = datetime('now')"
  ).run(userId, hash);

  if (roleArg === "staff") {
    const staffExists = db
      .prepare("SELECT id FROM staff WHERE email = ?")
      .get(email);
    if (!staffExists) {
      db.prepare(
        "INSERT INTO staff (id, user_id, full_name, email, phone, service_area, vehicle_specialty, is_active) VALUES (?, ?, ?, ?, '9182361042', 'Bengaluru Central', 'both', 1)"
      ).run(crypto.randomUUID(), userId, fullName, email);
    }
  }

  console.log(`Local ${roleArg} account ready: ${email}`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
