import crypto from "crypto";
import { isSupabaseAdminConfigured, isSupabaseConfigured } from "@/lib/env";
import { getSqliteDb } from "@/lib/db/sqlite";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type {
  BookingStatus,
  CustomerAddress,
  Offer,
  Profile,
  ServiceAssignment,
  ServiceHistoryEntry,
  ServiceRequest,
  StaffMember,
  SubscriptionPlan,
  Vehicle,
} from "@/types";

function generateBookingCode(): string {
  const random = crypto.randomBytes(3).toString("hex").toUpperCase();
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  return `SHZ-${datePart}-${random}`;
}

function hydrateSqliteRequest(
  db: ReturnType<typeof getSqliteDb>,
  row: Record<string, unknown>
): ServiceRequest {
  const customer = db
    .prepare("SELECT id, full_name, email, phone FROM profiles WHERE id = ?")
    .get(String(row.user_id)) as
    | Pick<Profile, "id" | "full_name" | "email" | "phone">
    | undefined;
  const planRow = db
    .prepare("SELECT * FROM subscription_plans WHERE id = ?")
    .get(String(row.plan_id)) as Record<string, unknown> | undefined;
  const vehicle = db
    .prepare("SELECT * FROM vehicles WHERE id = ?")
    .get(String(row.vehicle_id)) as Vehicle | undefined;
  const addrRow = db
    .prepare("SELECT * FROM customer_addresses WHERE id = ?")
    .get(String(row.address_id)) as
    | (Omit<CustomerAddress, "is_default"> & { is_default: number })
    | undefined;
  const assignmentRow = db
    .prepare(
      `SELECT sa.*, st.full_name as staff_name, st.email as staff_email, st.phone as staff_phone,
              st.service_area, st.vehicle_specialty, st.is_active as staff_active, st.user_id as staff_user_id,
              st.created_at as staff_created_at, st.updated_at as staff_updated_at
       FROM service_assignments sa
       JOIN staff st ON st.id = sa.staff_id
       WHERE sa.service_request_id = ?
       ORDER BY sa.assigned_at DESC LIMIT 1`
    )
    .get(String(row.id)) as Record<string, unknown> | undefined;

  const plan: SubscriptionPlan | null = planRow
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
    : null;

  const assignment: ServiceAssignment | null = assignmentRow
    ? {
        id: String(assignmentRow.id),
        service_request_id: String(assignmentRow.service_request_id),
        staff_id: String(assignmentRow.staff_id),
        assigned_by: assignmentRow.assigned_by
          ? String(assignmentRow.assigned_by)
          : null,
        assigned_at: String(assignmentRow.assigned_at),
        status: assignmentRow.status as ServiceAssignment["status"],
        notes: assignmentRow.notes ? String(assignmentRow.notes) : null,
        staff: {
          id: String(assignmentRow.staff_id),
          user_id: assignmentRow.staff_user_id
            ? String(assignmentRow.staff_user_id)
            : null,
          full_name: String(assignmentRow.staff_name),
          email: String(assignmentRow.staff_email),
          phone: String(assignmentRow.staff_phone),
          service_area: String(assignmentRow.service_area),
          vehicle_specialty: assignmentRow.vehicle_specialty as
            | "car"
            | "bike"
            | "both",
          is_active: Number(assignmentRow.staff_active) === 1,
          created_at: String(assignmentRow.staff_created_at),
          updated_at: String(assignmentRow.staff_updated_at),
        },
      }
    : null;

  return {
    id: String(row.id),
    booking_code: String(row.booking_code),
    user_id: String(row.user_id),
    subscription_id: row.subscription_id ? String(row.subscription_id) : null,
    plan_id: String(row.plan_id),
    vehicle_id: String(row.vehicle_id),
    address_id: String(row.address_id),
    service_type: row.service_type as ServiceRequest["service_type"],
    preferred_date: String(row.preferred_date),
    time_slot: String(row.time_slot),
    special_instructions: row.special_instructions
      ? String(row.special_instructions)
      : null,
    quoted_amount: Number(row.quoted_amount),
    payment_status: row.payment_status as ServiceRequest["payment_status"],
    status: row.status as BookingStatus,
    cancellation_reason: row.cancellation_reason
      ? String(row.cancellation_reason)
      : null,
    reschedule_requested_date: row.reschedule_requested_date
      ? String(row.reschedule_requested_date)
      : null,
    reschedule_requested_slot: row.reschedule_requested_slot
      ? String(row.reschedule_requested_slot)
      : null,
    reschedule_reason: row.reschedule_reason
      ? String(row.reschedule_reason)
      : null,
    admin_notes: row.admin_notes ? String(row.admin_notes) : null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
    customer: customer ?? null,
    plan,
    vehicle: vehicle ?? null,
    address: addrRow
      ? { ...addrRow, is_default: addrRow.is_default === 1 }
      : null,
    assignment,
  };
}

function computeQuotedPrice(
  plan: { monthly_price: number; slug: string },
  offer?: Offer | null
): number {
  let amount = Number(plan.monthly_price);
  if (offer && offer.is_active) {
    if (
      !offer.applicable_plan_slug ||
      offer.applicable_plan_slug === plan.slug
    ) {
      if (offer.discount_type === "flat") {
        amount = Math.max(0, amount - Number(offer.discount_value));
      } else {
        amount = Math.max(
          0,
          Math.round(amount * (1 - Number(offer.discount_value) / 100))
        );
      }
    }
  }
  return amount;
}

export async function createServiceBooking(
  userId: string,
  input: {
    planId: string;
    serviceType: "car_care" | "bike_care" | "combo";
    vehicleId: string;
    secondaryVehicleId?: string | null;
    addressId: string;
    preferredDate: string;
    timeSlot: string;
    specialInstructions?: string | null;
    offerCode?: string | null;
    requestSubscription?: boolean;
  }
): Promise<ServiceRequest> {
  const bookingCode = generateBookingCode();

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();

    const [{ data: plan }, { data: vehicle }, { data: address }] =
      await Promise.all([
        supabase
          .from("subscription_plans")
          .select("*")
          .eq("id", input.planId)
          .eq("is_active", true)
          .single(),
        supabase
          .from("vehicles")
          .select("*")
          .eq("id", input.vehicleId)
          .eq("user_id", userId)
          .single(),
        supabase
          .from("customer_addresses")
          .select("*")
          .eq("id", input.addressId)
          .eq("user_id", userId)
          .single(),
      ]);

    if (!plan) throw new Error("Selected subscription plan is unavailable.");
    if (!vehicle) throw new Error("Selected vehicle does not belong to your account.");
    if (!address) throw new Error("Selected address does not belong to your account.");

    let appliedOffer: Offer | null = null;
    if (input.offerCode) {
      const { data: offerRow } = await supabase
        .from("offers")
        .select("*")
        .eq("code", input.offerCode.trim().toUpperCase())
        .eq("is_active", true)
        .single();
      appliedOffer = (offerRow as Offer) || null;
    }

    const quotedAmount = computeQuotedPrice(plan, appliedOffer);
    let subscriptionId: string | null = null;

    if (input.requestSubscription !== false) {
      const { data: sub, error: subErr } = await supabase
        .from("customer_subscriptions")
        .insert({
          user_id: userId,
          plan_id: plan.id,
          vehicle_id: vehicle.id,
          secondary_vehicle_id: input.secondaryVehicleId || null,
          address_id: address.id,
          offer_id: appliedOffer?.id ?? null,
          status: "pending_payment",
          monthly_amount: quotedAmount,
        })
        .select()
        .single();
      if (subErr) throw new Error(subErr.message);
      subscriptionId = sub.id;
    }

    const { data: created, error } = await supabase
      .from("service_requests")
      .insert({
        booking_code: bookingCode,
        user_id: userId,
        subscription_id: subscriptionId,
        plan_id: plan.id,
        vehicle_id: vehicle.id,
        address_id: address.id,
        service_type: input.serviceType,
        preferred_date: input.preferredDate,
        time_slot: input.timeSlot,
        special_instructions: input.specialInstructions || null,
        quoted_amount: quotedAmount,
        payment_status: "unpaid",
        status: "Pending",
      })
      .select()
      .single();

    if (error) throw new Error(error.message);

    await supabase.from("service_history").insert({
      service_request_id: created.id,
      user_id: userId,
      vehicle_id: vehicle.id,
      action: "Booking Requested",
      previous_status: null,
      new_status: "Pending",
      notes: `Request ${bookingCode} submitted for ${input.preferredDate} (${input.timeSlot}). Payment pending verification.`,
      performed_by: userId,
    });

    await supabase.from("notifications").insert({
      user_id: userId,
      title: `Booking ${bookingCode} Received`,
      message: `Your doorstep service request for ${input.preferredDate} is Pending confirmation.`,
      type: "booking",
      link: "/dashboard",
    });

    return created as ServiceRequest;
  }

  const db = getSqliteDb();
  const planRow = db
    .prepare(
      "SELECT * FROM subscription_plans WHERE id = ? AND is_active = 1"
    )
    .get(input.planId) as Record<string, unknown> | undefined;
  if (!planRow) {
    throw new Error("Selected subscription plan is unavailable.");
  }

  const vehicle = db
    .prepare("SELECT * FROM vehicles WHERE id = ? AND user_id = ?")
    .get(input.vehicleId, userId) as Vehicle | undefined;
  if (!vehicle) {
    throw new Error("Selected vehicle does not belong to your account.");
  }

  const address = db
    .prepare("SELECT * FROM customer_addresses WHERE id = ? AND user_id = ?")
    .get(input.addressId, userId) as CustomerAddress | undefined;
  if (!address) {
    throw new Error("Selected address does not belong to your account.");
  }

  let appliedOffer: Offer | null = null;
  if (input.offerCode) {
    const offerRow = db
      .prepare("SELECT * FROM offers WHERE code = ? AND is_active = 1")
      .get(input.offerCode.trim().toUpperCase()) as
      | (Omit<Offer, "is_active"> & { is_active: number })
      | undefined;
    if (offerRow) {
      appliedOffer = { ...offerRow, is_active: true };
    }
  }

  const quotedAmount = computeQuotedPrice(
    { monthly_price: Number(planRow.monthly_price), slug: String(planRow.slug) },
    appliedOffer
  );

  const requestId = crypto.randomUUID();
  const now = new Date().toISOString();
  let subscriptionId: string | null = null;

  db.transaction(() => {
    if (input.requestSubscription !== false) {
      subscriptionId = crypto.randomUUID();
      db.prepare(
        `INSERT INTO customer_subscriptions (
          id, user_id, plan_id, vehicle_id, secondary_vehicle_id, address_id,
          offer_id, status, monthly_amount, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending_payment', ?, ?, ?)`
      ).run(
        subscriptionId,
        userId,
        String(planRow.id),
        vehicle.id,
        input.secondaryVehicleId || null,
        address.id,
        appliedOffer?.id ?? null,
        quotedAmount,
        now,
        now
      );
    }

    db.prepare(
      `INSERT INTO service_requests (
        id, booking_code, user_id, subscription_id, plan_id, vehicle_id, address_id,
        service_type, preferred_date, time_slot, special_instructions, quoted_amount,
        payment_status, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'unpaid', 'Pending', ?, ?)`
    ).run(
      requestId,
      bookingCode,
      userId,
      subscriptionId,
      String(planRow.id),
      vehicle.id,
      address.id,
      input.serviceType,
      input.preferredDate,
      input.timeSlot,
      input.specialInstructions || null,
      quotedAmount,
      now,
      now
    );

    db.prepare(
      `INSERT INTO service_history (
        id, service_request_id, user_id, vehicle_id, action, previous_status, new_status, notes, performed_by, created_at
      ) VALUES (?, ?, ?, ?, 'Booking Requested', NULL, 'Pending', ?, ?, ?)`
    ).run(
      crypto.randomUUID(),
      requestId,
      userId,
      vehicle.id,
      `Request ${bookingCode} submitted for ${input.preferredDate} (${input.timeSlot}). Payment pending verification.`,
      userId,
      now
    );

    db.prepare(
      `INSERT INTO notifications (id, user_id, title, message, type, link, created_at)
       VALUES (?, ?, ?, ?, 'booking', '/dashboard', ?)`
    ).run(
      crypto.randomUUID(),
      userId,
      `Booking ${bookingCode} Received`,
      `Your doorstep service request for ${input.preferredDate} is Pending confirmation.`,
      now
    );
  })();

  const createdRow = db
    .prepare("SELECT * FROM service_requests WHERE id = ?")
    .get(requestId) as Record<string, unknown>;
  return hydrateSqliteRequest(db, createdRow);
}

export async function getUserServiceRequests(
  userId: string
): Promise<ServiceRequest[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("service_requests")
      .select(
        "*, plan:subscription_plans(*), vehicle:vehicles(*), address:customer_addresses(*), service_assignments(*, staff(*))"
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data || []).map((row) => ({
      ...row,
      assignment: Array.isArray(row.service_assignments)
        ? row.service_assignments[0] ?? null
        : null,
    })) as ServiceRequest[];
  }

  const db = getSqliteDb();
  const rows = db
    .prepare(
      "SELECT * FROM service_requests WHERE user_id = ? ORDER BY created_at DESC"
    )
    .all(userId) as Record<string, unknown>[];
  return rows.map((r) => hydrateSqliteRequest(db, r));
}

export async function getUserServiceHistory(
  userId: string
): Promise<ServiceHistoryEntry[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase
      .from("service_history")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(50);
    return (data || []) as ServiceHistoryEntry[];
  }

  const db = getSqliteDb();
  return db
    .prepare(
      "SELECT * FROM service_history WHERE user_id = ? ORDER BY created_at DESC LIMIT 50"
    )
    .all(userId) as ServiceHistoryEntry[];
}

export async function applyCustomerBookingAction(
  userId: string,
  requestId: string,
  input: {
    action: "reschedule" | "skip" | "cancel";
    preferredDate?: string;
    timeSlot?: string;
    reason: string;
  }
): Promise<ServiceRequest> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data: existing } = await supabase
      .from("service_requests")
      .select("*")
      .eq("id", requestId)
      .eq("user_id", userId)
      .single();
    if (!existing) throw new Error("Service request not found.");
    if (["Completed", "Cancelled"].includes(existing.status)) {
      throw new Error("Completed or cancelled requests cannot be modified.");
    }

    const updatePayload: Record<string, unknown> = {};
    if (input.action === "cancel") {
      updatePayload.status = "Cancelled";
      updatePayload.cancellation_reason = input.reason;
    } else {
      updatePayload.status = "Reschedule Requested";
      updatePayload.reschedule_requested_date = input.preferredDate || null;
      updatePayload.reschedule_requested_slot = input.timeSlot || null;
      updatePayload.reschedule_reason =
        input.action === "skip"
          ? `[SKIP REQUEST] ${input.reason}`
          : input.reason;
    }

    const { data: updated, error } = await supabase
      .from("service_requests")
      .update(updatePayload)
      .eq("id", requestId)
      .select()
      .single();
    if (error) throw new Error(error.message);

    await supabase.from("service_history").insert({
      service_request_id: requestId,
      user_id: userId,
      vehicle_id: existing.vehicle_id,
      action:
        input.action === "cancel"
          ? "Customer Cancelled"
          : input.action === "skip"
          ? "Skip Requested"
          : "Reschedule Requested",
      previous_status: existing.status,
      new_status: String(updatePayload.status),
      notes: input.reason,
      performed_by: userId,
    });

    return updated as ServiceRequest;
  }

  const db = getSqliteDb();
  const existing = db
    .prepare("SELECT * FROM service_requests WHERE id = ? AND user_id = ?")
    .get(requestId, userId) as Record<string, unknown> | undefined;

  if (!existing) throw new Error("Service request not found.");
  if (["Completed", "Cancelled"].includes(String(existing.status))) {
    throw new Error("Completed or cancelled requests cannot be modified.");
  }

  const now = new Date().toISOString();
  const nextStatus: BookingStatus =
    input.action === "cancel" ? "Cancelled" : "Reschedule Requested";

  db.transaction(() => {
    if (input.action === "cancel") {
      db.prepare(
        `UPDATE service_requests SET status = 'Cancelled', cancellation_reason = ?, updated_at = ? WHERE id = ?`
      ).run(input.reason, now, requestId);
    } else {
      db.prepare(
        `UPDATE service_requests SET
          status = 'Reschedule Requested',
          reschedule_requested_date = ?,
          reschedule_requested_slot = ?,
          reschedule_reason = ?,
          updated_at = ?
         WHERE id = ?`
      ).run(
        input.preferredDate || null,
        input.timeSlot || null,
        input.action === "skip"
          ? `[SKIP REQUEST] ${input.reason}`
          : input.reason,
        now,
        requestId
      );
    }

    db.prepare(
      `INSERT INTO service_history (
        id, service_request_id, user_id, vehicle_id, action, previous_status, new_status, notes, performed_by, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      crypto.randomUUID(),
      requestId,
      userId,
      String(existing.vehicle_id),
      input.action === "cancel"
        ? "Customer Cancelled"
        : input.action === "skip"
        ? "Skip Requested"
        : "Reschedule Requested",
      String(existing.status),
      nextStatus,
      input.reason,
      userId,
      now
    );
  })();

  const updated = db
    .prepare("SELECT * FROM service_requests WHERE id = ?")
    .get(requestId) as Record<string, unknown>;
  return hydrateSqliteRequest(db, updated);
}

export async function getAllServiceRequestsAdmin(filters?: {
  status?: string;
  planId?: string;
  city?: string;
  date?: string;
}): Promise<ServiceRequest[]> {
  if (isSupabaseConfigured()) {
    const client = isSupabaseAdminConfigured()
      ? createSupabaseAdminClient()
      : await createSupabaseServerClient();
    let query = client
      .from("service_requests")
      .select(
        "*, customer:profiles!user_id(id, full_name, email, phone), plan:subscription_plans(*), vehicle:vehicles(*), address:customer_addresses(*), service_assignments(*, staff(*))"
      )
      .order("created_at", { ascending: false });

    if (filters?.status && filters.status !== "ALL") {
      query = query.eq("status", filters.status);
    }
    if (filters?.planId && filters.planId !== "ALL") {
      query = query.eq("plan_id", filters.planId);
    }
    if (filters?.date) {
      query = query.eq("preferred_date", filters.date);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    let results = (data || []).map((row) => ({
      ...row,
      assignment: Array.isArray(row.service_assignments)
        ? row.service_assignments[0] ?? null
        : null,
    })) as ServiceRequest[];

    if (filters?.city) {
      const c = filters.city.toLowerCase();
      results = results.filter(
        (r) =>
          r.address?.city.toLowerCase().includes(c) ||
          r.address?.area_locality.toLowerCase().includes(c)
      );
    }
    return results;
  }

  const db = getSqliteDb();
  const rows = db
    .prepare("SELECT * FROM service_requests ORDER BY created_at DESC")
    .all() as Record<string, unknown>[];

  let hydrated = rows.map((r) => hydrateSqliteRequest(db, r));

  if (filters?.status && filters.status !== "ALL") {
    hydrated = hydrated.filter((r) => r.status === filters.status);
  }
  if (filters?.planId && filters.planId !== "ALL") {
    hydrated = hydrated.filter((r) => r.plan_id === filters.planId);
  }
  if (filters?.date) {
    hydrated = hydrated.filter((r) => r.preferred_date === filters.date);
  }
  if (filters?.city) {
    const c = filters.city.toLowerCase();
    hydrated = hydrated.filter(
      (r) =>
        r.address?.city.toLowerCase().includes(c) ||
        r.address?.area_locality.toLowerCase().includes(c)
    );
  }
  return hydrated;
}

export async function updateServiceRequestAdmin(
  adminId: string,
  requestId: string,
  input: {
    status?: BookingStatus;
    preferredDate?: string;
    timeSlot?: string;
    cancellationReason?: string | null;
    adminNotes?: string | null;
    staffId?: string | null;
    paymentStatus?: "unpaid" | "pending" | "paid" | "refunded";
    recordPaymentAmount?: number;
    paymentReference?: string;
  }
): Promise<ServiceRequest> {
  if (isSupabaseConfigured()) {
    const client = isSupabaseAdminConfigured()
      ? createSupabaseAdminClient()
      : await createSupabaseServerClient();

    const { data: existing } = await client
      .from("service_requests")
      .select("*")
      .eq("id", requestId)
      .single();
    if (!existing) throw new Error("Service request not found.");

    const nextStatus =
      input.status ??
      (input.staffId && existing.status === "Pending" ? "Assigned" : existing.status);

    const { data: updated, error } = await client
      .from("service_requests")
      .update({
        status: nextStatus,
        preferred_date: input.preferredDate ?? existing.preferred_date,
        time_slot: input.timeSlot ?? existing.time_slot,
        cancellation_reason:
          input.cancellationReason !== undefined
            ? input.cancellationReason
            : existing.cancellation_reason,
        admin_notes:
          input.adminNotes !== undefined ? input.adminNotes : existing.admin_notes,
        payment_status: input.paymentStatus ?? existing.payment_status,
      })
      .eq("id", requestId)
      .select()
      .single();
    if (error) throw new Error(error.message);

    if (input.staffId) {
      await client.from("service_assignments").insert({
        service_request_id: requestId,
        staff_id: input.staffId,
        assigned_by: adminId,
        status: "assigned",
      });
    }

    if (input.paymentStatus === "paid" && input.recordPaymentAmount) {
      await client.from("payments").insert({
        user_id: existing.user_id,
        subscription_id: existing.subscription_id,
        service_request_id: requestId,
        amount: input.recordPaymentAmount,
        provider: "manual_verified",
        provider_reference: input.paymentReference || null,
        status: "paid",
        recorded_by: adminId,
        paid_at: new Date().toISOString(),
      });
      if (existing.subscription_id) {
        const start = new Date().toISOString().slice(0, 10);
        const end = new Date(Date.now() + 30 * 86400000)
          .toISOString()
          .slice(0, 10);
        await client
          .from("customer_subscriptions")
          .update({
            status: "active",
            start_date: start,
            end_date: end,
            next_billing_date: end,
          })
          .eq("id", existing.subscription_id);
      }
    }

    await client.from("service_history").insert({
      service_request_id: requestId,
      user_id: existing.user_id,
      vehicle_id: existing.vehicle_id,
      staff_id: input.staffId || null,
      action: "Admin Updated Booking",
      previous_status: existing.status,
      new_status: nextStatus,
      notes: input.adminNotes || input.cancellationReason || "Updated by admin",
      performed_by: adminId,
    });

    await client.from("audit_logs").insert({
      actor_id: adminId,
      actor_role: "admin",
      action: "update_service_request",
      entity_type: "service_request",
      entity_id: requestId,
      metadata: { previous_status: existing.status, new_status: nextStatus },
    });

    await client.from("notifications").insert({
      user_id: existing.user_id,
      title: `Booking ${existing.booking_code} Updated`,
      message: `Status is now ${nextStatus}.`,
      type: "booking",
      link: "/dashboard",
    });

    return updated as ServiceRequest;
  }

  const db = getSqliteDb();
  const existing = db
    .prepare("SELECT * FROM service_requests WHERE id = ?")
    .get(requestId) as Record<string, unknown> | undefined;
  if (!existing) throw new Error("Service request not found.");

  const now = new Date().toISOString();
  const nextStatus =
    input.status ??
    (input.staffId && existing.status === "Pending"
      ? "Assigned"
      : (existing.status as BookingStatus));

  db.transaction(() => {
    db.prepare(
      `UPDATE service_requests SET
        status = ?, preferred_date = ?, time_slot = ?,
        cancellation_reason = ?, admin_notes = ?, payment_status = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      nextStatus,
      input.preferredDate ?? String(existing.preferred_date),
      input.timeSlot ?? String(existing.time_slot),
      input.cancellationReason !== undefined
        ? input.cancellationReason
        : existing.cancellation_reason,
      input.adminNotes !== undefined ? input.adminNotes : existing.admin_notes,
      input.paymentStatus ?? String(existing.payment_status),
      now,
      requestId
    );

    if (input.staffId) {
      db.prepare(
        `UPDATE service_assignments SET status = 'reassigned' WHERE service_request_id = ?`
      ).run(requestId);
      db.prepare(
        `INSERT INTO service_assignments (id, service_request_id, staff_id, assigned_by, assigned_at, status)
         VALUES (?, ?, ?, ?, ?, 'assigned')`
      ).run(crypto.randomUUID(), requestId, input.staffId, adminId, now);
    }

    if (input.paymentStatus === "paid") {
      const amount =
        input.recordPaymentAmount ?? Number(existing.quoted_amount);
      db.prepare(
        `INSERT INTO payments (
          id, user_id, subscription_id, service_request_id, amount, currency,
          provider, provider_reference, status, recorded_by, paid_at, created_at
        ) VALUES (?, ?, ?, ?, ?, 'INR', 'manual_verified', ?, 'paid', ?, ?, ?)`
      ).run(
        crypto.randomUUID(),
        String(existing.user_id),
        existing.subscription_id ? String(existing.subscription_id) : null,
        requestId,
        amount,
        input.paymentReference || null,
        adminId,
        now,
        now
      );

      if (existing.subscription_id) {
        const start = now.slice(0, 10);
        const end = new Date(Date.now() + 30 * 86400000)
          .toISOString()
          .slice(0, 10);
        db.prepare(
          `UPDATE customer_subscriptions SET status = 'active', start_date = ?, end_date = ?, next_billing_date = ?, updated_at = ? WHERE id = ?`
        ).run(start, end, end, now, String(existing.subscription_id));
      }
    }

    db.prepare(
      `INSERT INTO service_history (
        id, service_request_id, user_id, vehicle_id, staff_id, action, previous_status, new_status, notes, performed_by, created_at
      ) VALUES (?, ?, ?, ?, ?, 'Admin Updated Booking', ?, ?, ?, ?, ?)`
    ).run(
      crypto.randomUUID(),
      requestId,
      String(existing.user_id),
      String(existing.vehicle_id),
      input.staffId || null,
      String(existing.status),
      nextStatus,
      input.adminNotes || input.cancellationReason || "Updated by admin",
      adminId,
      now
    );

    db.prepare(
      `INSERT INTO audit_logs (id, actor_id, actor_role, action, entity_type, entity_id, metadata, created_at)
       VALUES (?, ?, 'admin', 'update_service_request', 'service_request', ?, ?, ?)`
    ).run(
      crypto.randomUUID(),
      adminId,
      requestId,
      JSON.stringify({
        previous_status: existing.status,
        new_status: nextStatus,
      }),
      now
    );

    db.prepare(
      `INSERT INTO notifications (id, user_id, title, message, type, link, created_at)
       VALUES (?, ?, ?, ?, 'booking', '/dashboard', ?)`
    ).run(
      crypto.randomUUID(),
      String(existing.user_id),
      `Booking ${existing.booking_code} Updated`,
      `Your request status is now ${nextStatus}.`,
      now
    );
  })();

  const updated = db
    .prepare("SELECT * FROM service_requests WHERE id = ?")
    .get(requestId) as Record<string, unknown>;
  return hydrateSqliteRequest(db, updated);
}

export async function getStaffAssignedJobs(
  staffUserId: string
): Promise<{ staff: StaffMember | null; jobs: ServiceRequest[] }> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data: staffRow } = await supabase
      .from("staff")
      .select("*")
      .eq("user_id", staffUserId)
      .single();
    if (!staffRow) return { staff: null, jobs: [] };

    const { data: assignments } = await supabase
      .from("service_assignments")
      .select("service_request_id")
      .eq("staff_id", staffRow.id);
    const reqIds = (assignments || []).map((a) => a.service_request_id);
    if (reqIds.length === 0) return { staff: staffRow as StaffMember, jobs: [] };

    const { data: reqs } = await supabase
      .from("service_requests")
      .select(
        "*, customer:profiles!user_id(id, full_name, phone, email), plan:subscription_plans(*), vehicle:vehicles(*), address:customer_addresses(*)"
      )
      .in("id", reqIds)
      .order("preferred_date", { ascending: true });

    return {
      staff: staffRow as StaffMember,
      jobs: (reqs || []) as ServiceRequest[],
    };
  }

  const db = getSqliteDb();
  const staffRow = db
    .prepare("SELECT * FROM staff WHERE user_id = ?")
    .get(staffUserId) as
    | (Omit<StaffMember, "is_active"> & { is_active: number })
    | undefined;
  if (!staffRow) return { staff: null, jobs: [] };

  const reqRows = db
    .prepare(
      `SELECT sr.* FROM service_requests sr
       JOIN service_assignments sa ON sa.service_request_id = sr.id
       WHERE sa.staff_id = ? AND sa.status != 'reassigned'
       ORDER BY sr.preferred_date ASC`
    )
    .all(staffRow.id) as Record<string, unknown>[];

  return {
    staff: { ...staffRow, is_active: staffRow.is_active === 1 },
    jobs: reqRows.map((r) => hydrateSqliteRequest(db, r)),
  };
}

export async function updateAssignedJobStatusByStaff(
  staffUserId: string,
  requestId: string,
  nextStatus: "In Progress" | "Completed",
  notes?: string
): Promise<ServiceRequest> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data: staffRow } = await supabase
      .from("staff")
      .select("*")
      .eq("user_id", staffUserId)
      .single();
    if (!staffRow) throw new Error("Staff profile not found.");

    const { data: assignment } = await supabase
      .from("service_assignments")
      .select("*")
      .eq("service_request_id", requestId)
      .eq("staff_id", staffRow.id)
      .single();
    if (!assignment) throw new Error("This job is not assigned to you.");

    const { data: existing } = await supabase
      .from("service_requests")
      .select("*")
      .eq("id", requestId)
      .single();
    if (!existing) throw new Error("Job not found.");

    const { data: updated, error } = await supabase
      .from("service_requests")
      .update({ status: nextStatus })
      .eq("id", requestId)
      .select()
      .single();
    if (error) throw new Error(error.message);

    await supabase
      .from("service_assignments")
      .update({
        status: nextStatus === "Completed" ? "completed" : "in_progress",
        notes: notes || null,
      })
      .eq("id", assignment.id);

    await supabase.from("service_history").insert({
      service_request_id: requestId,
      user_id: existing.user_id,
      vehicle_id: existing.vehicle_id,
      staff_id: staffRow.id,
      action: `Staff Marked ${nextStatus}`,
      previous_status: existing.status,
      new_status: nextStatus,
      notes: notes || null,
      performed_by: staffUserId,
    });

    return updated as ServiceRequest;
  }

  const db = getSqliteDb();
  const staffRow = db
    .prepare("SELECT * FROM staff WHERE user_id = ?")
    .get(staffUserId) as { id: string } | undefined;
  if (!staffRow) throw new Error("Staff profile not found.");

  const assignment = db
    .prepare(
      `SELECT * FROM service_assignments WHERE service_request_id = ? AND staff_id = ? AND status != 'reassigned'`
    )
    .get(requestId, staffRow.id) as { id: string } | undefined;
  if (!assignment) throw new Error("This job is not assigned to you.");

  const existing = db
    .prepare("SELECT * FROM service_requests WHERE id = ?")
    .get(requestId) as Record<string, unknown>;
  const now = new Date().toISOString();

  db.transaction(() => {
    db.prepare(
      "UPDATE service_requests SET status = ?, updated_at = ? WHERE id = ?"
    ).run(nextStatus, now, requestId);

    db.prepare(
      "UPDATE service_assignments SET status = ?, notes = ? WHERE id = ?"
    ).run(
      nextStatus === "Completed" ? "completed" : "in_progress",
      notes || null,
      assignment.id
    );

    db.prepare(
      `INSERT INTO service_history (
        id, service_request_id, user_id, vehicle_id, staff_id, action, previous_status, new_status, notes, performed_by, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      crypto.randomUUID(),
      requestId,
      String(existing.user_id),
      String(existing.vehicle_id),
      staffRow.id,
      `Staff Marked ${nextStatus}`,
      String(existing.status),
      nextStatus,
      notes || null,
      staffUserId,
      now
    );

    db.prepare(
      `INSERT INTO notifications (id, user_id, title, message, type, link, created_at)
       VALUES (?, ?, ?, ?, 'booking', '/dashboard', ?)`
    ).run(
      crypto.randomUUID(),
      String(existing.user_id),
      `Service ${nextStatus}`,
      `Your doorstep cleaning (${existing.booking_code}) is now ${nextStatus}.`,
      now
    );
  })();

  const updated = db
    .prepare("SELECT * FROM service_requests WHERE id = ?")
    .get(requestId) as Record<string, unknown>;
  return hydrateSqliteRequest(db, updated);
}
