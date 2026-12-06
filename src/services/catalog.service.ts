import crypto from "crypto";
import { isSupabaseAdminConfigured, isSupabaseConfigured, PUBLIC_CONFIG } from "@/lib/env";
import { getSqliteDb } from "@/lib/db/sqlite";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Offer, SiteConfig, SubscriptionPlan } from "@/types";

function mapSqlitePlan(row: Record<string, unknown>): SubscriptionPlan {
  let features: string[] = [];
  try {
    features = JSON.parse(String(row.features || "[]"));
  } catch {
    features = [];
  }
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    vehicle_category: row.vehicle_category as SubscriptionPlan["vehicle_category"],
    monthly_price: Number(row.monthly_price),
    currency: String(row.currency || "INR"),
    frequency_label: String(row.frequency_label),
    cleanings_per_month: Number(row.cleanings_per_month),
    per_visit_price: Number(row.per_visit_price),
    savings_label: row.savings_label ? String(row.savings_label) : null,
    description: String(row.description),
    features,
    is_active: Number(row.is_active) === 1,
    is_featured: Number(row.is_featured) === 1,
    sort_order: Number(row.sort_order),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

function mapSqliteOffer(row: Record<string, unknown>): Offer {
  return {
    id: String(row.id),
    code: String(row.code),
    title: String(row.title),
    description: String(row.description),
    discount_type: row.discount_type as "flat" | "percentage",
    discount_value: Number(row.discount_value),
    applicable_plan_slug: row.applicable_plan_slug
      ? String(row.applicable_plan_slug)
      : null,
    conditions: row.conditions ? String(row.conditions) : null,
    is_active: Number(row.is_active) === 1,
    valid_from: row.valid_from ? String(row.valid_from) : null,
    valid_until: row.valid_until ? String(row.valid_until) : null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

export async function getSubscriptionPlans(
  includeInactive = false
): Promise<SubscriptionPlan[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    let query = supabase
      .from("subscription_plans")
      .select("*")
      .order("sort_order", { ascending: true });
    if (!includeInactive) {
      query = query.eq("is_active", true);
    }
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data || []) as SubscriptionPlan[];
  }

  const db = getSqliteDb();
  const rows = db
    .prepare(
      includeInactive
        ? "SELECT * FROM subscription_plans ORDER BY sort_order ASC"
        : "SELECT * FROM subscription_plans WHERE is_active = 1 ORDER BY sort_order ASC"
    )
    .all() as Record<string, unknown>[];
  return rows.map(mapSqlitePlan);
}

export async function upsertSubscriptionPlan(input: {
  id?: string;
  slug: string;
  name: string;
  vehicleCategory: "car" | "bike" | "combo";
  monthlyPrice: number;
  frequencyLabel: string;
  cleaningsPerMonth: number;
  perVisitPrice: number;
  savingsLabel?: string | null;
  description: string;
  features: string[];
  isActive: boolean;
  isFeatured?: boolean;
  sortOrder?: number;
}): Promise<SubscriptionPlan> {
  if (isSupabaseConfigured()) {
    const client = isSupabaseAdminConfigured()
      ? createSupabaseAdminClient()
      : await createSupabaseServerClient();
    const payload = {
      ...(input.id ? { id: input.id } : {}),
      slug: input.slug,
      name: input.name,
      vehicle_category: input.vehicleCategory,
      monthly_price: input.monthlyPrice,
      frequency_label: input.frequencyLabel,
      cleanings_per_month: input.cleaningsPerMonth,
      per_visit_price: input.perVisitPrice,
      savings_label: input.savingsLabel ?? null,
      description: input.description,
      features: input.features,
      is_active: input.isActive,
      is_featured: Boolean(input.isFeatured),
      sort_order: input.sortOrder ?? 0,
    };
    const { data, error } = await client
      .from("subscription_plans")
      .upsert(payload, { onConflict: input.id ? "id" : "slug" })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as SubscriptionPlan;
  }

  const db = getSqliteDb();
  const id = input.id || crypto.randomUUID();
  const now = new Date().toISOString();

  const existing = db
    .prepare("SELECT id FROM subscription_plans WHERE id = ? OR slug = ?")
    .get(id, input.slug) as { id: string } | undefined;

  if (existing) {
    db.prepare(
      `UPDATE subscription_plans SET
        slug = ?, name = ?, vehicle_category = ?, monthly_price = ?,
        frequency_label = ?, cleanings_per_month = ?, per_visit_price = ?,
        savings_label = ?, description = ?, features = ?,
        is_active = ?, is_featured = ?, sort_order = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      input.slug,
      input.name,
      input.vehicleCategory,
      input.monthlyPrice,
      input.frequencyLabel,
      input.cleaningsPerMonth,
      input.perVisitPrice,
      input.savingsLabel ?? null,
      input.description,
      JSON.stringify(input.features),
      input.isActive ? 1 : 0,
      input.isFeatured ? 1 : 0,
      input.sortOrder ?? 0,
      now,
      existing.id
    );
    const updated = db
      .prepare("SELECT * FROM subscription_plans WHERE id = ?")
      .get(existing.id) as Record<string, unknown>;
    return mapSqlitePlan(updated);
  }

  db.prepare(
    `INSERT INTO subscription_plans (
      id, slug, name, vehicle_category, monthly_price, currency,
      frequency_label, cleanings_per_month, per_visit_price, savings_label,
      description, features, is_active, is_featured, sort_order, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, 'INR', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    input.slug,
    input.name,
    input.vehicleCategory,
    input.monthlyPrice,
    input.frequencyLabel,
    input.cleaningsPerMonth,
    input.perVisitPrice,
    input.savingsLabel ?? null,
    input.description,
    JSON.stringify(input.features),
    input.isActive ? 1 : 0,
    input.isFeatured ? 1 : 0,
    input.sortOrder ?? 0,
    now,
    now
  );
  const inserted = db
    .prepare("SELECT * FROM subscription_plans WHERE id = ?")
    .get(id) as Record<string, unknown>;
  return mapSqlitePlan(inserted);
}

export async function getOffers(includeInactive = false): Promise<Offer[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    let query = supabase
      .from("offers")
      .select("*")
      .order("created_at", { ascending: false });
    if (!includeInactive) {
      query = query.eq("is_active", true);
    }
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data || []) as Offer[];
  }

  const db = getSqliteDb();
  const rows = db
    .prepare(
      includeInactive
        ? "SELECT * FROM offers ORDER BY created_at DESC"
        : "SELECT * FROM offers WHERE is_active = 1 ORDER BY created_at DESC"
    )
    .all() as Record<string, unknown>[];
  return rows.map(mapSqliteOffer);
}

export async function upsertOffer(input: {
  id?: string;
  code: string;
  title: string;
  description: string;
  discountType: "flat" | "percentage";
  discountValue: number;
  applicablePlanSlug?: string | null;
  conditions?: string | null;
  isActive: boolean;
}): Promise<Offer> {
  if (isSupabaseConfigured()) {
    const client = isSupabaseAdminConfigured()
      ? createSupabaseAdminClient()
      : await createSupabaseServerClient();
    const { data, error } = await client
      .from("offers")
      .upsert(
        {
          ...(input.id ? { id: input.id } : {}),
          code: input.code.toUpperCase(),
          title: input.title,
          description: input.description,
          discount_type: input.discountType,
          discount_value: input.discountValue,
          applicable_plan_slug: input.applicablePlanSlug || null,
          conditions: input.conditions || null,
          is_active: input.isActive,
        },
        { onConflict: input.id ? "id" : "code" }
      )
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Offer;
  }

  const db = getSqliteDb();
  const now = new Date().toISOString();
  const existing = db
    .prepare("SELECT id FROM offers WHERE id = ? OR code = ?")
    .get(input.id || "", input.code.toUpperCase()) as { id: string } | undefined;

  if (existing) {
    db.prepare(
      `UPDATE offers SET
        code = ?, title = ?, description = ?, discount_type = ?, discount_value = ?,
        applicable_plan_slug = ?, conditions = ?, is_active = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      input.code.toUpperCase(),
      input.title,
      input.description,
      input.discountType,
      input.discountValue,
      input.applicablePlanSlug || null,
      input.conditions || null,
      input.isActive ? 1 : 0,
      now,
      existing.id
    );
    const updated = db
      .prepare("SELECT * FROM offers WHERE id = ?")
      .get(existing.id) as Record<string, unknown>;
    return mapSqliteOffer(updated);
  }

  const id = input.id || crypto.randomUUID();
  db.prepare(
    `INSERT INTO offers (
      id, code, title, description, discount_type, discount_value,
      applicable_plan_slug, conditions, is_active, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    input.code.toUpperCase(),
    input.title,
    input.description,
    input.discountType,
    input.discountValue,
    input.applicablePlanSlug || null,
    input.conditions || null,
    input.isActive ? 1 : 0,
    now,
    now
  );
  const created = db
    .prepare("SELECT * FROM offers WHERE id = ?")
    .get(id) as Record<string, unknown>;
  return mapSqliteOffer(created);
}

const DEFAULT_SITE_CONFIG: SiteConfig = {
  contact: {
    phone: PUBLIC_CONFIG.contactPhone,
    phone_display: PUBLIC_CONFIG.contactPhoneDisplay,
    whatsapp: PUBLIC_CONFIG.whatsappNumber,
    email: "care@shinzo.in",
    instagram: "https://instagram.com",
    x: "https://x.com",
    linkedin: "https://linkedin.com",
  },
  service_coverage: {
    cities: PUBLIC_CONFIG.defaultCities,
    expansion_note:
      "Expanding rapidly across major Indian metro residential communities.",
  },
  payment_config: {
    gateway_enabled: PUBLIC_CONFIG.paymentGatewayEnabled,
    provider: "manual_confirmation",
    note: "Online payment gateway is configurable; bookings remain Pending until verified or paid.",
  },
  combo_discount: {
    amount: 49,
    currency: "INR",
  },
};

export async function getSiteConfig(): Promise<SiteConfig> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase.from("site_settings").select("*");
    const merged: SiteConfig = structuredClone(DEFAULT_SITE_CONFIG);
    for (const row of data || []) {
      if (row.key in merged) {
        (merged as unknown as Record<string, unknown>)[row.key] = row.value;
      }
    }
    return merged;
  }

  const db = getSqliteDb();
  const rows = db
    .prepare("SELECT key, value FROM site_settings")
    .all() as { key: string; value: string }[];
  const merged: SiteConfig = structuredClone(DEFAULT_SITE_CONFIG);
  for (const row of rows) {
    if (row.key in merged) {
      try {
        (merged as unknown as Record<string, unknown>)[row.key] = JSON.parse(
          row.value
        );
      } catch {
        // Keep default
      }
    }
  }
  return merged;
}

export async function updateSiteConfigKey(
  key: keyof SiteConfig,
  value: SiteConfig[keyof SiteConfig]
): Promise<SiteConfig> {
  if (isSupabaseConfigured()) {
    const client = isSupabaseAdminConfigured()
      ? createSupabaseAdminClient()
      : await createSupabaseServerClient();
    const { error } = await client
      .from("site_settings")
      .upsert({ key, value, updated_at: new Date().toISOString() });
    if (error) throw new Error(error.message);
    return getSiteConfig();
  }

  const db = getSqliteDb();
  db.prepare(
    `INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
  ).run(key, JSON.stringify(value), new Date().toISOString());
  return getSiteConfig();
}
