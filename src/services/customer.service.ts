import crypto from "crypto";
import { isSupabaseConfigured } from "@/lib/env";
import { getSqliteDb } from "@/lib/db/sqlite";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  CustomerAddress,
  CustomerSubscription,
  NotificationItem,
  Profile,
  Vehicle,
} from "@/types";

export async function updateCustomerProfile(
  userId: string,
  input: { fullName: string; phone: string }
): Promise<Profile> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("profiles")
      .update({
        full_name: input.fullName.trim(),
        phone: input.phone.trim(),
      })
      .eq("id", userId)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Profile;
  }

  const db = getSqliteDb();
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE profiles SET full_name = ?, phone = ?, updated_at = ? WHERE id = ?`
  ).run(input.fullName.trim(), input.phone.trim(), now, userId);

  const row = db
    .prepare("SELECT * FROM profiles WHERE id = ?")
    .get(userId) as Omit<Profile, "is_active"> & { is_active: number };
  return { ...row, is_active: row.is_active === 1 };
}

export async function getCustomerVehicles(userId: string): Promise<Vehicle[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("vehicles")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data || []) as Vehicle[];
  }

  const db = getSqliteDb();
  return db
    .prepare("SELECT * FROM vehicles WHERE user_id = ? ORDER BY created_at DESC")
    .all(userId) as Vehicle[];
}

export async function createVehicle(
  userId: string,
  input: {
    vehicleType: "car" | "bike";
    brand: string;
    model: string;
    registrationNumber: string;
    color: string;
    imageUrl?: string | null;
  }
): Promise<Vehicle> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("vehicles")
      .insert({
        user_id: userId,
        vehicle_type: input.vehicleType,
        brand: input.brand.trim(),
        model: input.model.trim(),
        registration_number: input.registrationNumber.trim().toUpperCase(),
        color: input.color.trim(),
        image_url: input.imageUrl || null,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Vehicle;
  }

  const db = getSqliteDb();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO vehicles (id, user_id, vehicle_type, brand, model, registration_number, color, image_url, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    userId,
    input.vehicleType,
    input.brand.trim(),
    input.model.trim(),
    input.registrationNumber.trim().toUpperCase(),
    input.color.trim(),
    input.imageUrl || null,
    now,
    now
  );
  return db.prepare("SELECT * FROM vehicles WHERE id = ?").get(id) as Vehicle;
}

export async function deleteVehicle(userId: string, vehicleId: string) {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase
      .from("vehicles")
      .delete()
      .eq("id", vehicleId)
      .eq("user_id", userId);
    if (error) throw new Error(error.message);
    return;
  }

  const db = getSqliteDb();
  const inUse = db
    .prepare(
      "SELECT id FROM service_requests WHERE vehicle_id = ? AND user_id = ? LIMIT 1"
    )
    .get(vehicleId, userId);
  if (inUse) {
    throw new Error(
      "Cannot delete a vehicle linked to existing service requests."
    );
  }
  db.prepare("DELETE FROM vehicles WHERE id = ? AND user_id = ?").run(
    vehicleId,
    userId
  );
}

export async function getCustomerAddresses(
  userId: string
): Promise<CustomerAddress[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("customer_addresses")
      .select("*")
      .eq("user_id", userId)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data || []) as CustomerAddress[];
  }

  const db = getSqliteDb();
  const rows = db
    .prepare(
      "SELECT * FROM customer_addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC"
    )
    .all(userId) as (Omit<CustomerAddress, "is_default"> & {
    is_default: number;
  })[];
  return rows.map((r) => ({ ...r, is_default: r.is_default === 1 }));
}

export async function createAddress(
  userId: string,
  input: {
    label: string;
    fullAddress: string;
    apartmentBuilding?: string | null;
    areaLocality: string;
    city: string;
    pinCode: string;
    landmark?: string | null;
    instructions?: string | null;
    isDefault?: boolean;
  }
): Promise<CustomerAddress> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (input.isDefault) {
      await supabase
        .from("customer_addresses")
        .update({ is_default: false })
        .eq("user_id", userId);
    }
    const { data, error } = await supabase
      .from("customer_addresses")
      .insert({
        user_id: userId,
        label: input.label,
        full_address: input.fullAddress,
        apartment_building: input.apartmentBuilding || null,
        area_locality: input.areaLocality,
        city: input.city,
        pin_code: input.pinCode,
        landmark: input.landmark || null,
        instructions: input.instructions || null,
        is_default: Boolean(input.isDefault),
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as CustomerAddress;
  }

  const db = getSqliteDb();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  const existingCount = (
    db
      .prepare("SELECT COUNT(*) as c FROM customer_addresses WHERE user_id = ?")
      .get(userId) as { c: number }
  ).c;
  const shouldBeDefault = input.isDefault || existingCount === 0;

  db.transaction(() => {
    if (shouldBeDefault) {
      db.prepare(
        "UPDATE customer_addresses SET is_default = 0 WHERE user_id = ?"
      ).run(userId);
    }
    db.prepare(
      `INSERT INTO customer_addresses (
        id, user_id, label, full_address, apartment_building, area_locality,
        city, pin_code, landmark, instructions, is_default, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      userId,
      input.label,
      input.fullAddress,
      input.apartmentBuilding || null,
      input.areaLocality,
      input.city,
      input.pinCode,
      input.landmark || null,
      input.instructions || null,
      shouldBeDefault ? 1 : 0,
      now,
      now
    );
  })();

  const created = db
    .prepare("SELECT * FROM customer_addresses WHERE id = ?")
    .get(id) as Omit<CustomerAddress, "is_default"> & { is_default: number };
  return { ...created, is_default: created.is_default === 1 };
}

export async function deleteAddress(userId: string, addressId: string) {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase
      .from("customer_addresses")
      .delete()
      .eq("id", addressId)
      .eq("user_id", userId);
    if (error) throw new Error(error.message);
    return;
  }

  const db = getSqliteDb();
  const inUse = db
    .prepare(
      "SELECT id FROM service_requests WHERE address_id = ? AND user_id = ? LIMIT 1"
    )
    .get(addressId, userId);
  if (inUse) {
    throw new Error(
      "Cannot delete an address linked to existing service requests."
    );
  }
  db.prepare(
    "DELETE FROM customer_addresses WHERE id = ? AND user_id = ?"
  ).run(addressId, userId);
}

export async function getCustomerSubscriptions(
  userId: string
): Promise<CustomerSubscription[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("customer_subscriptions")
      .select("*, plan:subscription_plans(*), vehicle:vehicles!vehicle_id(*), address:customer_addresses(*)")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data || []) as CustomerSubscription[];
  }

  const db = getSqliteDb();
  const rows = db
    .prepare(
      "SELECT * FROM customer_subscriptions WHERE user_id = ? ORDER BY created_at DESC"
    )
    .all(userId) as Record<string, unknown>[];

  return rows.map((row) => {
    const planRow = db
      .prepare("SELECT * FROM subscription_plans WHERE id = ?")
      .get(String(row.plan_id)) as Record<string, unknown> | undefined;
    const vehicleRow = row.vehicle_id
      ? (db
          .prepare("SELECT * FROM vehicles WHERE id = ?")
          .get(String(row.vehicle_id)) as Vehicle | undefined)
      : undefined;
    const addressRow = row.address_id
      ? (db
          .prepare("SELECT * FROM customer_addresses WHERE id = ?")
          .get(String(row.address_id)) as
          | (Omit<CustomerAddress, "is_default"> & { is_default: number })
          | undefined)
      : undefined;

    return {
      id: String(row.id),
      user_id: String(row.user_id),
      plan_id: String(row.plan_id),
      vehicle_id: row.vehicle_id ? String(row.vehicle_id) : null,
      secondary_vehicle_id: row.secondary_vehicle_id
        ? String(row.secondary_vehicle_id)
        : null,
      address_id: row.address_id ? String(row.address_id) : null,
      offer_id: row.offer_id ? String(row.offer_id) : null,
      status: row.status as CustomerSubscription["status"],
      monthly_amount: Number(row.monthly_amount),
      start_date: row.start_date ? String(row.start_date) : null,
      end_date: row.end_date ? String(row.end_date) : null,
      next_billing_date: row.next_billing_date
        ? String(row.next_billing_date)
        : null,
      created_at: String(row.created_at),
      updated_at: String(row.updated_at),
      plan: planRow
        ? {
            id: String(planRow.id),
            slug: String(planRow.slug),
            name: String(planRow.name),
            vehicle_category: planRow.vehicle_category as "car" | "bike" | "combo",
            monthly_price: Number(planRow.monthly_price),
            currency: String(planRow.currency),
            frequency_label: String(planRow.frequency_label),
            cleanings_per_month: Number(planRow.cleanings_per_month),
            per_visit_price: Number(planRow.per_visit_price),
            savings_label: planRow.savings_label
              ? String(planRow.savings_label)
              : null,
            description: String(planRow.description),
            features: JSON.parse(String(planRow.features || "[]")),
            is_active: Number(planRow.is_active) === 1,
            is_featured: Number(planRow.is_featured) === 1,
            sort_order: Number(planRow.sort_order),
            created_at: String(planRow.created_at),
            updated_at: String(planRow.updated_at),
          }
        : undefined,
      vehicle: vehicleRow ?? null,
      address: addressRow
        ? { ...addressRow, is_default: addressRow.is_default === 1 }
        : null,
    };
  });
}

export async function getCustomerNotifications(
  userId: string
): Promise<NotificationItem[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(25);
    return (data || []) as NotificationItem[];
  }

  const db = getSqliteDb();
  const rows = db
    .prepare(
      "SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 25"
    )
    .all(userId) as (Omit<NotificationItem, "is_read"> & {
    is_read: number;
  })[];
  return rows.map((r) => ({ ...r, is_read: r.is_read === 1 }));
}

export async function markNotificationRead(userId: string, id: string) {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", id)
      .eq("user_id", userId);
    return;
  }

  const db = getSqliteDb();
  db.prepare(
    "UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?"
  ).run(id, userId);
}
