import crypto from "crypto";
import { isSupabaseAdminConfigured, isSupabaseConfigured } from "@/lib/env";
import { getSqliteDb } from "@/lib/db/sqlite";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { hashPassword } from "@/lib/auth/session";
import type {
  AuditLog,
  CustomerAddress,
  CustomerSubscription,
  Enquiry,
  Profile,
  StaffMember,
  Vehicle,
} from "@/types";

export interface AdminOverviewData {
  metrics: {
    totalCustomers: number;
    activeSubscriptions: number;
    totalRequests: number;
    pendingRequests: number;
    confirmedBookings: number;
    completedServices: number;
    cancelledBookings: number;
    monthlyRevenue: number;
  };
  recentActivity: Array<{
    id: string;
    action: string;
    notes: string | null;
    created_at: string;
  }>;
  charts: {
    dailyBookings: Array<{ date: string; count: number }>;
    statusBreakdown: Array<{ status: string; count: number }>;
    planDistribution: Array<{ name: string; count: number }>;
  };
}

export interface AdminCustomerDetail extends Profile {
  vehicles: Vehicle[];
  addresses: CustomerAddress[];
  subscriptions: CustomerSubscription[];
  requestCount: number;
}

export async function getAdminOverview(): Promise<AdminOverviewData> {
  if (isSupabaseConfigured()) {
    const client = isSupabaseAdminConfigured()
      ? createSupabaseAdminClient()
      : await createSupabaseServerClient();

    const [
      { data: customers },
      { data: subs },
      { data: requests },
      { data: payments },
      { data: history },
      { data: plans },
    ] = await Promise.all([
      client.from("profiles").select("id").eq("role", "customer"),
      client.from("customer_subscriptions").select("id, status"),
      client.from("service_requests").select("id, status, plan_id, created_at"),
      client.from("payments").select("amount, status, paid_at").eq("status", "paid"),
      client
        .from("service_history")
        .select("id, action, notes, created_at")
        .order("created_at", { ascending: false })
        .limit(12),
      client.from("subscription_plans").select("id, name"),
    ]);

    const reqList = requests || [];
    const subList = subs || [];
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const monthlyRevenue = (payments || [])
      .filter((p) => !p.paid_at || new Date(p.paid_at) >= monthStart)
      .reduce((acc, p) => acc + Number(p.amount), 0);

    const dailyMap = new Map<string, number>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
      dailyMap.set(d, 0);
    }
    for (const r of reqList) {
      const day = String(r.created_at).slice(0, 10);
      if (dailyMap.has(day)) dailyMap.set(day, (dailyMap.get(day) || 0) + 1);
    }

    const statusMap = new Map<string, number>();
    for (const r of reqList) {
      statusMap.set(r.status, (statusMap.get(r.status) || 0) + 1);
    }

    const planNames = new Map((plans || []).map((p) => [p.id, p.name]));
    const planMap = new Map<string, number>();
    for (const r of reqList) {
      const label = planNames.get(r.plan_id) || "Other";
      planMap.set(label, (planMap.get(label) || 0) + 1);
    }

    return {
      metrics: {
        totalCustomers: (customers || []).length,
        activeSubscriptions: subList.filter((s) => s.status === "active").length,
        totalRequests: reqList.length,
        pendingRequests: reqList.filter(
          (r) => r.status === "Pending" || r.status === "Reschedule Requested"
        ).length,
        confirmedBookings: reqList.filter(
          (r) => r.status === "Confirmed" || r.status === "Assigned"
        ).length,
        completedServices: reqList.filter((r) => r.status === "Completed").length,
        cancelledBookings: reqList.filter((r) => r.status === "Cancelled").length,
        monthlyRevenue,
      },
      recentActivity: (history || []) as AdminOverviewData["recentActivity"],
      charts: {
        dailyBookings: Array.from(dailyMap.entries()).map(([date, count]) => ({
          date,
          count,
        })),
        statusBreakdown: Array.from(statusMap.entries()).map(
          ([status, count]) => ({ status, count })
        ),
        planDistribution: Array.from(planMap.entries()).map(([name, count]) => ({
          name,
          count,
        })),
      },
    };
  }

  const db = getSqliteDb();
  const totalCustomers = (
    db
      .prepare("SELECT COUNT(*) as c FROM profiles WHERE role = 'customer'")
      .get() as { c: number }
  ).c;
  const activeSubscriptions = (
    db
      .prepare(
        "SELECT COUNT(*) as c FROM customer_subscriptions WHERE status = 'active'"
      )
      .get() as { c: number }
  ).c;

  const requests = db
    .prepare(
      "SELECT id, status, plan_id, created_at FROM service_requests"
    )
    .all() as Array<{
    id: string;
    status: string;
    plan_id: string;
    created_at: string;
  }>;

  const monthPrefix = new Date().toISOString().slice(0, 7);
  const revRow = db
    .prepare(
      "SELECT COALESCE(SUM(amount), 0) as total FROM payments WHERE status = 'paid' AND substr(COALESCE(paid_at, created_at), 1, 7) = ?"
    )
    .get(monthPrefix) as { total: number };

  const recentActivity = db
    .prepare(
      "SELECT id, action, notes, created_at FROM service_history ORDER BY created_at DESC LIMIT 12"
    )
    .all() as AdminOverviewData["recentActivity"];

  const dailyMap = new Map<string, number>();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    dailyMap.set(d, 0);
  }
  for (const r of requests) {
    const day = r.created_at.slice(0, 10);
    if (dailyMap.has(day)) {
      dailyMap.set(day, (dailyMap.get(day) || 0) + 1);
    }
  }

  const statusMap = new Map<string, number>();
  for (const r of requests) {
    statusMap.set(r.status, (statusMap.get(r.status) || 0) + 1);
  }

  const plans = db
    .prepare("SELECT id, name FROM subscription_plans")
    .all() as Array<{ id: string; name: string }>;
  const planNames = new Map(plans.map((p) => [p.id, p.name]));
  const planMap = new Map<string, number>();
  for (const r of requests) {
    const label = planNames.get(r.plan_id) || "Other";
    planMap.set(label, (planMap.get(label) || 0) + 1);
  }

  return {
    metrics: {
      totalCustomers,
      activeSubscriptions,
      totalRequests: requests.length,
      pendingRequests: requests.filter(
        (r) => r.status === "Pending" || r.status === "Reschedule Requested"
      ).length,
      confirmedBookings: requests.filter(
        (r) => r.status === "Confirmed" || r.status === "Assigned"
      ).length,
      completedServices: requests.filter((r) => r.status === "Completed").length,
      cancelledBookings: requests.filter((r) => r.status === "Cancelled").length,
      monthlyRevenue: Number(revRow.total || 0),
    },
    recentActivity,
    charts: {
      dailyBookings: Array.from(dailyMap.entries()).map(([date, count]) => ({
        date,
        count,
      })),
      statusBreakdown: Array.from(statusMap.entries()).map(
        ([status, count]) => ({ status, count })
      ),
      planDistribution: Array.from(planMap.entries()).map(([name, count]) => ({
        name,
        count,
      })),
    },
  };
}

export async function getAdminCustomers(
  search?: string
): Promise<AdminCustomerDetail[]> {
  if (isSupabaseConfigured()) {
    const client = isSupabaseAdminConfigured()
      ? createSupabaseAdminClient()
      : await createSupabaseServerClient();
    const { data: profiles } = await client
      .from("profiles")
      .select("*")
      .eq("role", "customer")
      .order("created_at", { ascending: false });

    const [{ data: vehicles }, { data: addresses }, { data: subs }, { data: reqs }] =
      await Promise.all([
        client.from("vehicles").select("*"),
        client.from("customer_addresses").select("*"),
        client
          .from("customer_subscriptions")
          .select("*, plan:subscription_plans(*)"),
        client.from("service_requests").select("id, user_id"),
      ]);

    let list = (profiles || []).map((p) => ({
      ...(p as Profile),
      vehicles: (vehicles || []).filter((v) => v.user_id === p.id) as Vehicle[],
      addresses: (addresses || []).filter(
        (a) => a.user_id === p.id
      ) as CustomerAddress[],
      subscriptions: (subs || []).filter(
        (s) => s.user_id === p.id
      ) as CustomerSubscription[],
      requestCount: (reqs || []).filter((r) => r.user_id === p.id).length,
    }));

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (c) =>
          c.full_name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q)
      );
    }
    return list;
  }

  const db = getSqliteDb();
  const rows = db
    .prepare(
      "SELECT * FROM profiles WHERE role = 'customer' ORDER BY created_at DESC"
    )
    .all() as Array<Omit<Profile, "is_active"> & { is_active: number }>;

  let list: AdminCustomerDetail[] = rows.map((p) => {
    const vehicles = db
      .prepare("SELECT * FROM vehicles WHERE user_id = ?")
      .all(p.id) as Vehicle[];
    const addresses = (
      db
        .prepare("SELECT * FROM customer_addresses WHERE user_id = ?")
        .all(p.id) as Array<
        Omit<CustomerAddress, "is_default"> & { is_default: number }
      >
    ).map((a) => ({ ...a, is_default: a.is_default === 1 }));
    const subs = db
      .prepare("SELECT * FROM customer_subscriptions WHERE user_id = ?")
      .all(p.id) as CustomerSubscription[];
    const reqCount = (
      db
        .prepare("SELECT COUNT(*) as c FROM service_requests WHERE user_id = ?")
        .get(p.id) as { c: number }
    ).c;

    return {
      ...p,
      is_active: p.is_active === 1,
      vehicles,
      addresses,
      subscriptions: subs,
      requestCount: reqCount,
    };
  });

  if (search) {
    const q = search.toLowerCase();
    list = list.filter(
      (c) =>
        c.full_name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
    );
  }
  return list;
}

export async function toggleCustomerActiveStatus(
  adminId: string,
  customerId: string,
  isActive: boolean
) {
  if (isSupabaseConfigured()) {
    const client = isSupabaseAdminConfigured()
      ? createSupabaseAdminClient()
      : await createSupabaseServerClient();
    const { error } = await client
      .from("profiles")
      .update({ is_active: isActive })
      .eq("id", customerId)
      .eq("role", "customer");
    if (error) throw new Error(error.message);
    await client.from("audit_logs").insert({
      actor_id: adminId,
      actor_role: "admin",
      action: isActive ? "activate_customer" : "deactivate_customer",
      entity_type: "profile",
      entity_id: customerId,
    });
    return;
  }

  const db = getSqliteDb();
  const now = new Date().toISOString();
  db.prepare(
    "UPDATE profiles SET is_active = ?, updated_at = ? WHERE id = ? AND role = 'customer'"
  ).run(isActive ? 1 : 0, now, customerId);
  db.prepare(
    `INSERT INTO audit_logs (id, actor_id, actor_role, action, entity_type, entity_id, metadata, created_at)
     VALUES (?, ?, 'admin', ?, 'profile', ?, '{}', ?)`
  ).run(
    crypto.randomUUID(),
    adminId,
    isActive ? "activate_customer" : "deactivate_customer",
    customerId,
    now
  );
}

export async function getStaffList(): Promise<StaffMember[]> {
  if (isSupabaseConfigured()) {
    const client = isSupabaseAdminConfigured()
      ? createSupabaseAdminClient()
      : await createSupabaseServerClient();
    const { data, error } = await client
      .from("staff")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data || []) as StaffMember[];
  }

  const db = getSqliteDb();
  const rows = db
    .prepare("SELECT * FROM staff ORDER BY created_at DESC")
    .all() as Array<Omit<StaffMember, "is_active"> & { is_active: number }>;
  return rows.map((r) => ({ ...r, is_active: r.is_active === 1 }));
}

export async function createStaffMember(input: {
  fullName: string;
  email: string;
  phone: string;
  serviceArea: string;
  vehicleSpecialty: "car" | "bike" | "both";
  password?: string;
}): Promise<StaffMember> {
  const email = input.email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const client = createSupabaseAdminClient();
    let userId: string | null = null;
    if (input.password) {
      const { data: createdUser, error: uErr } =
        await client.auth.admin.createUser({
          email,
          password: input.password,
          email_confirm: true,
          user_metadata: { full_name: input.fullName.trim(), phone: input.phone },
        });
      if (uErr) throw new Error(uErr.message);
      userId = createdUser.user.id;
      await client.from("profiles").upsert({
        id: userId,
        role: "staff",
        full_name: input.fullName.trim(),
        email,
        phone: input.phone.trim(),
        is_active: true,
      });
    }

    const { data, error } = await client
      .from("staff")
      .insert({
        user_id: userId,
        full_name: input.fullName.trim(),
        email,
        phone: input.phone.trim(),
        service_area: input.serviceArea.trim(),
        vehicle_specialty: input.vehicleSpecialty,
        is_active: true,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as StaffMember;
  }

  const db = getSqliteDb();
  const existing = db
    .prepare("SELECT id FROM staff WHERE email = ?")
    .get(email);
  if (existing) {
    throw new Error("A staff member with this email already exists.");
  }

  const staffId = crypto.randomUUID();
  const now = new Date().toISOString();
  let linkedUserId: string | null = null;

  db.transaction(() => {
    if (input.password) {
      const existingProfile = db
        .prepare("SELECT id FROM profiles WHERE email = ?")
        .get(email) as { id: string } | undefined;
      if (existingProfile) {
        throw new Error("A user account with this email already exists.");
      }
      const roleRow = db
        .prepare("SELECT id FROM roles WHERE name = 'staff'")
        .get() as { id: string } | undefined;
      linkedUserId = crypto.randomUUID();
      db.prepare(
        `INSERT INTO profiles (id, role_id, role, full_name, email, phone, is_active, created_at, updated_at)
         VALUES (?, ?, 'staff', ?, ?, ?, 1, ?, ?)`
      ).run(
        linkedUserId,
        roleRow?.id ?? null,
        input.fullName.trim(),
        email,
        input.phone.trim(),
        now,
        now
      );
      db.prepare(
        `INSERT INTO password_hashes (user_id, password_hash, updated_at) VALUES (?, ?, ?)`
      ).run(linkedUserId, hashPassword(input.password), now);
    }

    db.prepare(
      `INSERT INTO staff (id, user_id, full_name, email, phone, service_area, vehicle_specialty, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`
    ).run(
      staffId,
      linkedUserId,
      input.fullName.trim(),
      email,
      input.phone.trim(),
      input.serviceArea.trim(),
      input.vehicleSpecialty,
      now,
      now
    );
  })();

  const created = db
    .prepare("SELECT * FROM staff WHERE id = ?")
    .get(staffId) as Omit<StaffMember, "is_active"> & { is_active: number };
  return { ...created, is_active: created.is_active === 1 };
}

export async function toggleStaffActive(staffId: string, isActive: boolean) {
  if (isSupabaseConfigured()) {
    const client = isSupabaseAdminConfigured()
      ? createSupabaseAdminClient()
      : await createSupabaseServerClient();
    await client
      .from("staff")
      .update({ is_active: isActive })
      .eq("id", staffId);
    return;
  }

  const db = getSqliteDb();
  db.prepare(
    "UPDATE staff SET is_active = ?, updated_at = ? WHERE id = ?"
  ).run(isActive ? 1 : 0, new Date().toISOString(), staffId);
}

export async function getAdminEnquiries(): Promise<Enquiry[]> {
  if (isSupabaseConfigured()) {
    const client = isSupabaseAdminConfigured()
      ? createSupabaseAdminClient()
      : await createSupabaseServerClient();
    const { data, error } = await client
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data || []) as Enquiry[];
  }

  const db = getSqliteDb();
  return db
    .prepare("SELECT * FROM enquiries ORDER BY created_at DESC")
    .all() as Enquiry[];
}

export async function updateAdminEnquiry(
  id: string,
  status: Enquiry["status"],
  adminNotes?: string | null
) {
  if (isSupabaseConfigured()) {
    const client = isSupabaseAdminConfigured()
      ? createSupabaseAdminClient()
      : await createSupabaseServerClient();
    await client
      .from("enquiries")
      .update({ status, admin_notes: adminNotes ?? null })
      .eq("id", id);
    return;
  }

  const db = getSqliteDb();
  db.prepare(
    "UPDATE enquiries SET status = ?, admin_notes = ?, updated_at = ? WHERE id = ?"
  ).run(status, adminNotes ?? null, new Date().toISOString(), id);
}

export async function getAdminAuditLogs(): Promise<AuditLog[]> {
  if (isSupabaseConfigured()) {
    const client = isSupabaseAdminConfigured()
      ? createSupabaseAdminClient()
      : await createSupabaseServerClient();
    const { data } = await client
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(40);
    return (data || []) as AuditLog[];
  }

  const db = getSqliteDb();
  const rows = db
    .prepare("SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 40")
    .all() as Array<Omit<AuditLog, "metadata"> & { metadata: string }>;
  return rows.map((r) => ({
    ...r,
    metadata: JSON.parse(r.metadata || "{}"),
  }));
}
