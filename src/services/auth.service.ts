import crypto from "crypto";
import { isSupabaseConfigured, PUBLIC_CONFIG } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSqliteDb } from "@/lib/db/sqlite";
import {
  clearSessionCookie,
  hashPassword,
  setLocalSessionCookie,
  verifyPassword,
} from "@/lib/auth/session";
import type { Profile } from "@/types";

export async function registerCustomer(input: {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}): Promise<{ user: Profile; needsEmailVerification?: boolean }> {
  const email = input.email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password: input.password,
      options: {
        data: {
          full_name: input.fullName.trim(),
          phone: input.phone.trim(),
        },
        emailRedirectTo: `${PUBLIC_CONFIG.appUrl}/login`,
      },
    });
    if (error || !data.user) {
      throw new Error(error?.message || "Unable to create account");
    }
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", data.user.id)
      .single();

    return {
      user: (profile as Profile) || {
        id: data.user.id,
        role: "customer",
        full_name: input.fullName.trim(),
        email,
        phone: input.phone.trim(),
        avatar_url: null,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      needsEmailVerification: !data.session,
    };
  }

  const db = getSqliteDb();
  const existing = db
    .prepare("SELECT id FROM profiles WHERE email = ?")
    .get(email) as { id: string } | undefined;
  if (existing) {
    throw new Error("An account with this email already exists.");
  }

  const roleRow = db
    .prepare("SELECT id FROM roles WHERE name = 'customer'")
    .get() as { id: string } | undefined;
  const userId = crypto.randomUUID();
  const now = new Date().toISOString();

  const insertTx = db.transaction(() => {
    db.prepare(
      `INSERT INTO profiles (id, role_id, role, full_name, email, phone, is_active, created_at, updated_at)
       VALUES (?, ?, 'customer', ?, ?, ?, 1, ?, ?)`
    ).run(
      userId,
      roleRow?.id ?? null,
      input.fullName.trim(),
      email,
      input.phone.trim(),
      now,
      now
    );

    db.prepare(
      `INSERT INTO password_hashes (user_id, password_hash, updated_at) VALUES (?, ?, ?)`
    ).run(userId, hashPassword(input.password), now);

    db.prepare(
      `INSERT INTO notifications (id, user_id, title, message, type, link)
       VALUES (?, ?, 'Welcome to SHINZO', 'Add your vehicle and address to schedule your first doorstep clean.', 'info', '/book')`
    ).run(crypto.randomUUID(), userId);
  });

  insertTx();
  await setLocalSessionCookie(userId, "customer");

  const created = db
    .prepare("SELECT * FROM profiles WHERE id = ?")
    .get(userId) as Omit<Profile, "is_active"> & { is_active: number };

  return {
    user: { ...created, is_active: created.is_active === 1 },
  };
}

export async function loginWithEmailPassword(input: {
  email: string;
  password: string;
}): Promise<Profile> {
  const email = input.email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: input.password,
    });
    if (error || !data.user) {
      throw new Error(error?.message || "Invalid email or password.");
    }
    const { data: profile, error: profErr } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", data.user.id)
      .single();
    if (profErr || !profile) {
      throw new Error("Profile record not found.");
    }
    if (!profile.is_active) {
      await supabase.auth.signOut();
      throw new Error("Your account has been deactivated. Please contact SHINZO support.");
    }
    return profile as Profile;
  }

  const db = getSqliteDb();
  const row = db
    .prepare("SELECT * FROM profiles WHERE email = ?")
    .get(email) as (Omit<Profile, "is_active"> & { is_active: number }) | undefined;

  if (!row) {
    throw new Error("Invalid email or password.");
  }

  if (row.is_active !== 1) {
    throw new Error("Your account has been deactivated. Please contact SHINZO support.");
  }

  const pwdRow = db
    .prepare("SELECT password_hash FROM password_hashes WHERE user_id = ?")
    .get(row.id) as { password_hash: string } | undefined;

  if (!pwdRow || !verifyPassword(input.password, pwdRow.password_hash)) {
    throw new Error("Invalid email or password.");
  }

  await setLocalSessionCookie(row.id, row.role);
  return { ...row, is_active: row.is_active === 1 };
}

export async function requestPasswordReset(emailInput: string): Promise<{
  message: string;
  localResetUrl?: string;
}> {
  const email = emailInput.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${PUBLIC_CONFIG.appUrl}/reset-password`,
    });
    if (error) throw new Error(error.message);
    return {
      message:
        "If an account exists for that email, a password reset link has been sent.",
    };
  }

  const db = getSqliteDb();
  const user = db
    .prepare("SELECT id FROM profiles WHERE email = ?")
    .get(email) as { id: string } | undefined;

  if (!user) {
    return {
      message:
        "If an account exists for that email, password reset instructions have been prepared.",
    };
  }

  const rawToken = crypto.randomBytes(24).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();

  db.prepare(
    `INSERT INTO password_resets (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, ?)`
  ).run(crypto.randomUUID(), user.id, tokenHash, expiresAt);

  return {
    message:
      "Password reset link generated. In local mode without an SMTP provider, use the direct reset link below.",
    localResetUrl: `/reset-password?token=${rawToken}`,
  };
}

export async function resetPasswordWithToken(input: {
  token: string;
  password: string;
}): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.updateUser({
      password: input.password,
    });
    if (error) throw new Error(error.message);
    return;
  }

  const db = getSqliteDb();
  const tokenHash = crypto
    .createHash("sha256")
    .update(input.token)
    .digest("hex");

  const resetRow = db
    .prepare(
      `SELECT id, user_id, expires_at, used_at FROM password_resets WHERE token_hash = ?`
    )
    .get(tokenHash) as
    | { id: string; user_id: string; expires_at: string; used_at: string | null }
    | undefined;

  if (!resetRow || resetRow.used_at || new Date(resetRow.expires_at) < new Date()) {
    throw new Error("Reset link is invalid or has expired.");
  }

  const now = new Date().toISOString();
  db.transaction(() => {
    db.prepare(
      `INSERT INTO password_hashes (user_id, password_hash, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET password_hash = excluded.password_hash, updated_at = excluded.updated_at`
    ).run(resetRow.user_id, hashPassword(input.password), now);

    db.prepare(`UPDATE password_resets SET used_at = ? WHERE id = ?`).run(
      now,
      resetRow.id
    );
  })();
}

export async function logoutCurrent() {
  await clearSessionCookie();
}
