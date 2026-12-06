"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  Layers,
  UserCog,
  MessageSquare,
  BarChart3,
  LogOut,
  Search,
  Plus,
  Loader2,
  X,
  ExternalLink,
} from "lucide-react";
import { ShinzoLogo } from "@/components/brand/ShinzoLogo";
import { BookingStatusBadge } from "@/components/ui/BookingStatusBadge";
import { TIME_SLOTS } from "@/lib/validation";
import type {
  AuditLog,
  BookingStatus,
  Enquiry,
  Offer,
  Profile,
  ServiceRequest,
  SiteConfig,
  StaffMember,
  SubscriptionPlan,
} from "@/types";
import type {
  AdminCustomerDetail,
  AdminOverviewData,
} from "@/services/admin.service";

type AdminTab =
  | "overview"
  | "requests"
  | "customers"
  | "plans"
  | "staff"
  | "enquiries"
  | "reports";

const BOOKING_STATUSES: BookingStatus[] = [
  "Pending",
  "Confirmed",
  "Assigned",
  "In Progress",
  "Completed",
  "Cancelled",
  "Reschedule Requested",
];

export function AdminDashboardClient({
  adminUser,
  initialOverview,
  initialRequests,
  initialCustomers,
  initialPlans,
  initialOffers,
  initialStaff,
  initialEnquiries,
  initialConfig,
  initialAuditLogs,
}: {
  adminUser: Profile;
  initialOverview: AdminOverviewData;
  initialRequests: ServiceRequest[];
  initialCustomers: AdminCustomerDetail[];
  initialPlans: SubscriptionPlan[];
  initialOffers: Offer[];
  initialStaff: StaffMember[];
  initialEnquiries: Enquiry[];
  initialConfig: SiteConfig;
  initialAuditLogs: AuditLog[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [overview, setOverview] = useState(initialOverview);
  const [requests, setRequests] = useState(initialRequests);
  const [customers, setCustomers] = useState(initialCustomers);
  const [plans, setPlans] = useState(initialPlans);
  const [offers, setOffers] = useState(initialOffers);
  const [staff, setStaff] = useState(initialStaff);
  const [enquiries, setEnquiries] = useState(initialEnquiries);
  const [config, setConfig] = useState(initialConfig);

  const [toast, setToast] = useState<string | null>(null);

  // Request filters & editing drawer
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [planFilter, setPlanFilter] = useState("ALL");
  const [cityFilter, setCityFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [editingRequest, setEditingRequest] = useState<ServiceRequest | null>(
    null
  );
  const [reqEditState, setReqEditState] = useState({
    status: "Pending" as BookingStatus,
    preferredDate: "",
    timeSlot: "",
    staffId: "",
    adminNotes: "",
    cancellationReason: "",
    paymentStatus: "unpaid" as "unpaid" | "pending" | "paid" | "refunded",
    paymentReference: "",
  });
  const [savingReq, setSavingReq] = useState(false);

  // Customer search & detail
  const [customerSearch, setCustomerSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] =
    useState<AdminCustomerDetail | null>(null);

  // Plan editor
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);
  const [planForm, setPlanForm] = useState({
    slug: "",
    name: "",
    vehicleCategory: "car" as "car" | "bike" | "combo",
    monthlyPrice: 499,
    frequencyLabel: "3 times a week",
    cleaningsPerMonth: 12,
    perVisitPrice: 41.6,
    savingsLabel: "",
    description: "",
    featuresText: "",
    isActive: true,
    isFeatured: false,
  });

  // Offer editor
  const [offerForm, setOfferForm] = useState({
    code: "",
    title: "",
    description: "",
    discountType: "flat" as "flat" | "percentage",
    discountValue: 50,
    applicablePlanSlug: "",
    conditions: "",
    isActive: true,
  });

  // Staff creator
  const [staffForm, setStaffForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    serviceArea: "",
    vehicleSpecialty: "both" as "car" | "bike" | "both",
    password: "",
  });

  // Site settings quick editors
  const [citiesInput, setCitiesInput] = useState(
    initialConfig.service_coverage.cities.join(", ")
  );
  const [phoneInput, setPhoneInput] = useState(initialConfig.contact.phone_display);
  const [comboDiscountInput, setComboDiscountInput] = useState(
    String(initialConfig.combo_discount.amount)
  );

  async function refreshOverview() {
    const res = await fetch("/api/admin/overview");
    const json = await res.json();
    if (res.ok && json.ok) {
      setOverview(json.data);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const filteredRequests = useMemo(() => {
    return requests.filter((r) => {
      if (statusFilter !== "ALL" && r.status !== statusFilter) return false;
      if (planFilter !== "ALL" && r.plan_id !== planFilter) return false;
      if (dateFilter && r.preferred_date !== dateFilter) return false;
      if (cityFilter) {
        const c = cityFilter.toLowerCase();
        const hit =
          r.address?.city.toLowerCase().includes(c) ||
          r.address?.area_locality.toLowerCase().includes(c);
        if (!hit) return false;
      }
      return true;
    });
  }, [requests, statusFilter, planFilter, cityFilter, dateFilter]);

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.full_name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
    );
  }, [customers, customerSearch]);

  function openRequestEditor(r: ServiceRequest) {
    setEditingRequest(r);
    setReqEditState({
      status: r.status,
      preferredDate: r.preferred_date,
      timeSlot: r.time_slot,
      staffId: r.assignment?.staff_id || "",
      adminNotes: r.admin_notes || "",
      cancellationReason: r.cancellation_reason || "",
      paymentStatus: r.payment_status,
      paymentReference: "",
    });
  }

  async function saveRequestChanges(e: React.FormEvent) {
    e.preventDefault();
    if (!editingRequest) return;
    setSavingReq(true);
    try {
      const res = await fetch(`/api/admin/requests/${editingRequest.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: reqEditState.status,
          preferredDate: reqEditState.preferredDate,
          timeSlot: reqEditState.timeSlot,
          staffId: reqEditState.staffId || null,
          adminNotes: reqEditState.adminNotes || null,
          cancellationReason: reqEditState.cancellationReason || null,
          paymentStatus: reqEditState.paymentStatus,
          recordPaymentAmount:
            reqEditState.paymentStatus === "paid"
              ? editingRequest.quoted_amount
              : undefined,
          paymentReference: reqEditState.paymentReference || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || "Update failed");
      const reqListRes = await fetch("/api/admin/requests");
      const reqListJson = await reqListRes.json();
      if (reqListRes.ok && reqListJson.ok) {
        setRequests(reqListJson.data.requests);
      }
      await refreshOverview();
      setEditingRequest(null);
      setToast(`Updated booking ${editingRequest.booking_code}.`);
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Failed to update request");
    } finally {
      setSavingReq(false);
    }
  }

  async function toggleCustomer(c: AdminCustomerDetail) {
    const res = await fetch("/api/admin/customers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customerId: c.id, isActive: !c.is_active }),
    });
    if (res.ok) {
      setCustomers((prev) =>
        prev.map((x) =>
          x.id === c.id ? { ...x, is_active: !c.is_active } : x
        )
      );
      setToast(
        `${c.full_name} account ${!c.is_active ? "activated" : "deactivated"}.`
      );
    }
  }

  function startEditPlan(p: SubscriptionPlan) {
    setEditingPlan(p);
    setPlanForm({
      slug: p.slug,
      name: p.name,
      vehicleCategory: p.vehicle_category,
      monthlyPrice: p.monthly_price,
      frequencyLabel: p.frequency_label,
      cleaningsPerMonth: p.cleanings_per_month,
      perVisitPrice: p.per_visit_price,
      savingsLabel: p.savings_label || "",
      description: p.description,
      featuresText: p.features.join("\n"),
      isActive: p.is_active,
      isFeatured: p.is_featured,
    });
  }

  async function savePlan(e: React.FormEvent) {
    e.preventDefault();
    const features = planForm.featuresText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const res = await fetch("/api/admin/plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editingPlan?.id,
        slug: planForm.slug,
        name: planForm.name,
        vehicleCategory: planForm.vehicleCategory,
        monthlyPrice: Number(planForm.monthlyPrice),
        frequencyLabel: planForm.frequencyLabel,
        cleaningsPerMonth: Number(planForm.cleaningsPerMonth),
        perVisitPrice: Number(planForm.perVisitPrice),
        savingsLabel: planForm.savingsLabel || null,
        description: planForm.description,
        features,
        isActive: planForm.isActive,
        isFeatured: planForm.isFeatured,
        sortOrder: editingPlan?.sort_order ?? plans.length + 1,
      }),
    });
    const json = await res.json();
    if (res.ok && json.ok) {
      const allRes = await fetch("/api/admin/plans");
      const allJson = await allRes.json();
      if (allRes.ok && allJson.ok) setPlans(allJson.data.plans);
      setEditingPlan(null);
      setPlanForm({
        slug: "",
        name: "",
        vehicleCategory: "car",
        monthlyPrice: 499,
        frequencyLabel: "3 times a week",
        cleaningsPerMonth: 12,
        perVisitPrice: 41.6,
        savingsLabel: "",
        description: "",
        featuresText: "",
        isActive: true,
        isFeatured: false,
      });
      setToast("Subscription plan saved and synced to public website.");
    } else {
      setToast(json.error || "Failed to save plan");
    }
  }

  async function saveOffer(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/offers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...offerForm,
        discountValue: Number(offerForm.discountValue),
        applicablePlanSlug: offerForm.applicablePlanSlug || null,
      }),
    });
    const json = await res.json();
    if (res.ok && json.ok) {
      const listRes = await fetch("/api/admin/offers");
      const listJson = await listRes.json();
      if (listRes.ok && listJson.ok) setOffers(listJson.data.offers);
      setOfferForm({
        code: "",
        title: "",
        description: "",
        discountType: "flat",
        discountValue: 50,
        applicablePlanSlug: "",
        conditions: "",
        isActive: true,
      });
      setToast("Offer saved.");
    } else {
      setToast(json.error || "Failed to save offer");
    }
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    const cities = citiesInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        key: "service_coverage",
        value: { ...config.service_coverage, cities },
      }),
    });
    await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        key: "contact",
        value: {
          ...config.contact,
          phone_display: phoneInput,
          phone: phoneInput.replace(/\s+/g, ""),
        },
      }),
    });
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        key: "combo_discount",
        value: { amount: Number(comboDiscountInput) || 0, currency: "INR" },
      }),
    });
    const json = await res.json();
    if (res.ok && json.ok) {
      setConfig(json.data.config);
      setToast("Platform settings updated.");
    }
  }

  async function addStaff(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...staffForm,
        password: staffForm.password || undefined,
      }),
    });
    const json = await res.json();
    if (res.ok && json.ok) {
      setStaff((prev) => [json.data.member, ...prev]);
      setStaffForm({
        fullName: "",
        email: "",
        phone: "",
        serviceArea: "",
        vehicleSpecialty: "both",
        password: "",
      });
      setToast("Staff member added.");
    } else {
      setToast(json.error || "Unable to add staff");
    }
  }

  async function toggleStaff(s: StaffMember) {
    const res = await fetch("/api/admin/staff", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ staffId: s.id, isActive: !s.is_active }),
    });
    if (res.ok) {
      setStaff((prev) =>
        prev.map((x) =>
          x.id === s.id ? { ...x, is_active: !s.is_active } : x
        )
      );
    }
  }

  async function updateEnquiryStatus(id: string, status: Enquiry["status"]) {
    const res = await fetch("/api/admin/enquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setEnquiries((prev) =>
        prev.map((e) => (e.id === id ? { ...e, status } : e))
      );
      setToast("Enquiry status updated.");
    }
  }

  const navItems: Array<{ key: AdminTab; label: string; icon: React.ElementType }> = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    { key: "requests", label: "Service Requests", icon: ClipboardList },
    { key: "customers", label: "Customers", icon: Users },
    { key: "plans", label: "Plans & Offers", icon: Layers },
    { key: "staff", label: "Staff", icon: UserCog },
    { key: "enquiries", label: "Enquiries", icon: MessageSquare },
    { key: "reports", label: "Reports", icon: BarChart3 },
  ];

  const maxDaily = Math.max(
    1,
    ...overview.charts.dailyBookings.map((d) => d.count)
  );

  return (
    <div className="min-h-screen bg-[#10051D] text-white flex flex-col">
      <header className="border-b border-white/10 bg-[#140724]/95 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <ShinzoLogo size="sm" showSubtitle href="/admin" />
            <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-widest bg-[#7200E8]/40 border border-[#E000F5]/40">
              Admin Console
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs text-purple-200 hover:text-white"
            >
              Public Site <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <span className="text-xs text-purple-200/75 hidden md:inline">
              {adminUser.email}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-semibold"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[1400px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex-1 space-y-6">
        {toast && (
          <div className="p-3.5 rounded-2xl bg-[#7200E8]/30 border border-[#E000F5]/50 text-sm text-white flex items-center justify-between">
            <span>{toast}</span>
            <button type="button" onClick={() => setToast(null)}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Navigation tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {navItems.map((n) => {
            const active = tab === n.key;
            return (
              <button
                key={n.key}
                type="button"
                onClick={() => setTab(n.key)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition ${
                  active
                    ? "shinzo-gradient text-white shinzo-glow"
                    : "bg-white/5 border border-white/10 text-purple-200 hover:bg-white/10"
                }`}
              >
                <n.icon className="w-4 h-4" />
                {n.label}
              </button>
            );
          })}
        </div>

        {/* OVERVIEW */}
        {tab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Total Customers", val: overview.metrics.totalCustomers },
                { label: "Active Subscriptions", val: overview.metrics.activeSubscriptions },
                { label: "Total Service Requests", val: overview.metrics.totalRequests },
                { label: "Pending Requests", val: overview.metrics.pendingRequests },
                { label: "Confirmed / Assigned", val: overview.metrics.confirmedBookings },
                { label: "Completed Services", val: overview.metrics.completedServices },
                { label: "Cancelled Bookings", val: overview.metrics.cancelledBookings },
                {
                  label: "Monthly Recorded Revenue",
                  val: `₹${Math.round(overview.metrics.monthlyRevenue)}`,
                },
              ].map((kpi) => (
                <div key={kpi.label} className="p-5 rounded-2xl shinzo-glass">
                  <div className="text-xs text-purple-200/70">{kpi.label}</div>
                  <div className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                    {kpi.val}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-6 rounded-3xl shinzo-glass space-y-4">
                <h2 className="font-display text-lg font-bold text-white">
                  Recent Booking Activity
                </h2>
                {overview.recentActivity.length === 0 ? (
                  <p className="text-sm text-purple-200/70">
                    No customer booking activity recorded yet.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {overview.recentActivity.map((act) => (
                      <div
                        key={act.id}
                        className="p-3 rounded-xl bg-white/[0.03] border border-white/10 text-xs flex items-start justify-between gap-3"
                      >
                        <div>
                          <div className="font-semibold text-white">
                            {act.action}
                          </div>
                          {act.notes && (
                            <div className="text-purple-200/75 mt-0.5">
                              {act.notes}
                            </div>
                          )}
                        </div>
                        <span className="font-mono text-purple-200/55 shrink-0">
                          {act.created_at.slice(0, 10)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-6 rounded-3xl shinzo-glass space-y-4">
                <h2 className="font-display text-lg font-bold text-white">
                  Audit Logs
                </h2>
                {initialAuditLogs.length === 0 ? (
                  <p className="text-sm text-purple-200/70">
                    Admin actions will appear here for accountability.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {initialAuditLogs.slice(0, 10).map((log) => (
                      <div
                        key={log.id}
                        className="p-3 rounded-xl bg-white/[0.03] border border-white/10 text-xs flex justify-between"
                      >
                        <span className="font-mono text-purple-100">
                          {log.action} · {log.entity_type}
                        </span>
                        <span className="text-purple-200/60">
                          {log.created_at.slice(0, 16)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* SERVICE REQUESTS */}
        {tab === "requests" && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl shinzo-glass grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-[#1A0A2E] border border-white/15 text-xs text-white"
              >
                <option value="ALL">All Statuses</option>
                {BOOKING_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <select
                value={planFilter}
                onChange={(e) => setPlanFilter(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-[#1A0A2E] border border-white/15 text-xs text-white"
              >
                <option value="ALL">All Plans</option>
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                placeholder="Filter by city or locality..."
                className="px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>

            {filteredRequests.length === 0 ? (
              <div className="p-10 rounded-3xl shinzo-glass text-center text-sm text-purple-200/75">
                No matching service requests found.
              </div>
            ) : (
              <div className="rounded-3xl shinzo-glass overflow-x-auto">
                <table className="w-full min-w-[920px] text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-purple-200/70 font-mono text-xs uppercase">
                      <th className="p-4">Booking ID</th>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Plan & Vehicle</th>
                      <th className="p-4">Schedule & Location</th>
                      <th className="p-4">Staff</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredRequests.map((r) => (
                      <tr key={r.id} className="hover:bg-white/[0.03]">
                        <td className="p-4 font-mono text-[#E000F5] font-semibold">
                          {r.booking_code}
                          <div className="text-[11px] text-purple-200/60">
                            ₹{Math.round(r.quoted_amount)} · {r.payment_status}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-semibold text-white">
                            {r.customer?.full_name || "Customer"}
                          </div>
                          <div className="text-xs text-purple-200/70">
                            {r.customer?.phone}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-medium text-white">
                            {r.plan?.name}
                          </div>
                          <div className="text-xs text-purple-200/70">
                            {r.vehicle?.brand} {r.vehicle?.model} (
                            {r.vehicle?.registration_number})
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="text-white">{r.preferred_date}</div>
                          <div className="text-xs text-purple-200/70">
                            {r.time_slot} · {r.address?.area_locality},{" "}
                            {r.address?.city}
                          </div>
                        </td>
                        <td className="p-4 text-xs text-purple-100">
                          {r.assignment?.staff?.full_name || "Unassigned"}
                        </td>
                        <td className="p-4">
                          <BookingStatusBadge status={r.status} />
                        </td>
                        <td className="p-4">
                          <button
                            type="button"
                            onClick={() => openRequestEditor(r)}
                            className="px-3.5 py-1.5 rounded-full shinzo-gradient text-xs font-semibold text-white"
                          >
                            Manage
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* CUSTOMERS */}
        {tab === "customers" && (
          <div className="space-y-4">
            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-purple-200/60 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                placeholder="Search customers by name, email, or phone..."
                className="w-full pl-11 pr-4 py-3 rounded-full bg-white/5 border border-white/15 text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-3">
                {filteredCustomers.length === 0 ? (
                  <div className="p-8 rounded-3xl shinzo-glass text-sm text-purple-200/75">
                    No registered customers match your search yet.
                  </div>
                ) : (
                  filteredCustomers.map((c) => (
                    <div
                      key={c.id}
                      className="p-5 rounded-2xl shinzo-glass flex flex-wrap items-center justify-between gap-4"
                    >
                      <div>
                        <div className="font-display font-bold text-white flex items-center gap-2">
                          {c.full_name}
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                              c.is_active
                                ? "bg-emerald-500/20 text-emerald-200"
                                : "bg-rose-500/20 text-rose-200"
                            }`}
                          >
                            {c.is_active ? "Active" : "Inactive"}
                          </span>
                        </div>
                        <div className="text-xs text-purple-200/75 mt-0.5">
                          {c.email} · {c.phone}
                        </div>
                        <div className="text-xs font-mono text-purple-200/60 mt-1">
                          {c.vehicles.length} vehicles · {c.addresses.length} addresses ·{" "}
                          {c.requestCount} requests
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedCustomer(c)}
                          className="px-3.5 py-2 rounded-full bg-white/10 text-xs font-semibold text-white"
                        >
                          View Profile
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleCustomer(c)}
                          className="px-3.5 py-2 rounded-full border border-white/15 text-xs font-semibold text-purple-100"
                        >
                          {c.is_active ? "Deactivate" : "Activate"}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="lg:col-span-5">
                {selectedCustomer ? (
                  <div className="p-6 rounded-3xl shinzo-glass space-y-4 sticky top-24">
                    <h3 className="font-display text-xl font-bold text-white">
                      {selectedCustomer.full_name}
                    </h3>
                    <div className="text-xs text-purple-200/80 space-y-1">
                      <div>Email: {selectedCustomer.email}</div>
                      <div>Phone: {selectedCustomer.phone}</div>
                    </div>
                    <div>
                      <div className="text-xs font-mono uppercase text-[#E000F5] mb-2">
                        Registered Vehicles
                      </div>
                      {selectedCustomer.vehicles.map((v) => (
                        <div
                          key={v.id}
                          className="text-xs p-2.5 rounded-xl bg-white/5 mb-1.5"
                        >
                          {v.vehicle_type.toUpperCase()} — {v.brand} {v.model} (
                          {v.registration_number})
                        </div>
                      ))}
                    </div>
                    <div>
                      <div className="text-xs font-mono uppercase text-[#E000F5] mb-2">
                        Saved Addresses
                      </div>
                      {selectedCustomer.addresses.map((a) => (
                        <div
                          key={a.id}
                          className="text-xs p-2.5 rounded-xl bg-white/5 mb-1.5"
                        >
                          {a.label}: {a.full_address}, {a.area_locality},{" "}
                          {a.city} – {a.pin_code}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="p-6 rounded-3xl shinzo-glass text-sm text-purple-200/70">
                    Select a customer to view their vehicles, addresses, and
                    subscriptions.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* PLANS & OFFERS & SETTINGS */}
        {tab === "plans" && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 space-y-3">
                <h2 className="font-display text-xl font-bold text-white">
                  Configured Subscription Plans
                </h2>
                {plans.map((p) => (
                  <div
                    key={p.id}
                    className="p-5 rounded-2xl shinzo-glass flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="font-display font-bold text-white">
                        {p.name}{" "}
                        {!p.is_active && (
                          <span className="text-xs text-rose-300">(Disabled)</span>
                        )}
                      </div>
                      <div className="text-sm text-[#E000F5] font-semibold">
                        ₹{Math.round(p.monthly_price)}/mo · {p.frequency_label}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => startEditPlan(p)}
                      className="px-4 py-2 rounded-full bg-white/10 text-xs font-semibold text-white"
                    >
                      Edit
                    </button>
                  </div>
                ))}
              </div>

              <form
                onSubmit={savePlan}
                className="lg:col-span-7 p-6 rounded-3xl shinzo-glass space-y-4"
              >
                <h3 className="font-display text-lg font-bold text-white">
                  {editingPlan
                    ? `Edit ${editingPlan.name}`
                    : "Create New Subscription Plan"}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    placeholder="Slug (car-care)"
                    value={planForm.slug}
                    onChange={(e) =>
                      setPlanForm((p) => ({ ...p, slug: e.target.value }))
                    }
                    className="px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
                  />
                  <input
                    required
                    placeholder="Plan Name"
                    value={planForm.name}
                    onChange={(e) =>
                      setPlanForm((p) => ({ ...p, name: e.target.value }))
                    }
                    className="px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
                  />
                  <select
                    value={planForm.vehicleCategory}
                    onChange={(e) =>
                      setPlanForm((p) => ({
                        ...p,
                        vehicleCategory: e.target.value as "car" | "bike" | "combo",
                      }))
                    }
                    className="px-3.5 py-2.5 rounded-xl bg-[#1A0A2E] border border-white/15 text-xs text-white"
                  >
                    <option value="car">Car</option>
                    <option value="bike">Bike</option>
                    <option value="combo">Combo</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="text-[11px] text-purple-200">
                      Monthly ₹
                    </label>
                    <input
                      required
                      type="number"
                      value={planForm.monthlyPrice}
                      onChange={(e) =>
                        setPlanForm((p) => ({
                          ...p,
                          monthlyPrice: Number(e.target.value),
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-purple-200">
                      Visits / Month
                    </label>
                    <input
                      required
                      type="number"
                      value={planForm.cleaningsPerMonth}
                      onChange={(e) =>
                        setPlanForm((p) => ({
                          ...p,
                          cleaningsPerMonth: Number(e.target.value),
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-purple-200">
                      Per Visit ₹
                    </label>
                    <input
                      required
                      type="number"
                      step="0.1"
                      value={planForm.perVisitPrice}
                      onChange={(e) =>
                        setPlanForm((p) => ({
                          ...p,
                          perVisitPrice: Number(e.target.value),
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-purple-200">
                      Frequency
                    </label>
                    <input
                      required
                      value={planForm.frequencyLabel}
                      onChange={(e) =>
                        setPlanForm((p) => ({
                          ...p,
                          frequencyLabel: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
                    />
                  </div>
                </div>

                <input
                  required
                  placeholder="Short Description"
                  value={planForm.description}
                  onChange={(e) =>
                    setPlanForm((p) => ({ ...p, description: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
                />

                <textarea
                  required
                  rows={4}
                  placeholder="Features (one per line)"
                  value={planForm.featuresText}
                  onChange={(e) =>
                    setPlanForm((p) => ({ ...p, featuresText: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
                />

                <div className="flex flex-wrap items-center gap-5 text-xs">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={planForm.isActive}
                      onChange={(e) =>
                        setPlanForm((p) => ({
                          ...p,
                          isActive: e.target.checked,
                        }))
                      }
                    />
                    Plan Active
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={planForm.isFeatured}
                      onChange={(e) =>
                        setPlanForm((p) => ({
                          ...p,
                          isFeatured: e.target.checked,
                        }))
                      }
                    />
                    Highlight as Featured
                  </label>
                </div>

                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full shinzo-gradient text-xs font-semibold text-white"
                >
                  Save Plan
                </button>
              </form>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form
                onSubmit={saveOffer}
                className="p-6 rounded-3xl shinzo-glass space-y-3"
              >
                <h3 className="font-display text-lg font-bold text-white">
                  Configure Offer / Discount
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Offer Code (e.g. WELCOME50)"
                    value={offerForm.code}
                    onChange={(e) =>
                      setOfferForm((p) => ({ ...p, code: e.target.value }))
                    }
                    className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/15 text-xs font-mono uppercase text-white"
                  />
                  <input
                    required
                    placeholder="Title"
                    value={offerForm.title}
                    onChange={(e) =>
                      setOfferForm((p) => ({ ...p, title: e.target.value }))
                    }
                    className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={offerForm.discountType}
                    onChange={(e) =>
                      setOfferForm((p) => ({
                        ...p,
                        discountType: e.target.value as "flat" | "percentage",
                      }))
                    }
                    className="px-3.5 py-2 rounded-xl bg-[#1A0A2E] border border-white/15 text-xs text-white"
                  >
                    <option value="flat">Flat ₹ Discount</option>
                    <option value="percentage">Percentage % Discount</option>
                  </select>
                  <input
                    required
                    type="number"
                    value={offerForm.discountValue}
                    onChange={(e) =>
                      setOfferForm((p) => ({
                        ...p,
                        discountValue: Number(e.target.value),
                      }))
                    }
                    className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
                  />
                </div>
                <input
                  required
                  placeholder="Offer Description"
                  value={offerForm.description}
                  onChange={(e) =>
                    setOfferForm((p) => ({ ...p, description: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-full shinzo-gradient text-xs font-semibold text-white"
                >
                  Save Offer
                </button>
                <div className="pt-3 space-y-2">
                  {offers.map((o) => (
                    <div
                      key={o.id}
                      className="text-xs p-3 rounded-xl bg-white/5 flex justify-between"
                    >
                      <span>
                        <strong className="font-mono text-[#E000F5]">
                          {o.code}
                        </strong>{" "}
                        — {o.title}
                      </span>
                      <span>
                        {o.discount_type === "flat"
                          ? `₹${o.discount_value}`
                          : `${o.discount_value}%`}
                      </span>
                    </div>
                  ))}
                </div>
              </form>

              <form
                onSubmit={saveSettings}
                className="p-6 rounded-3xl shinzo-glass space-y-4"
              >
                <h3 className="font-display text-lg font-bold text-white">
                  Platform Coverage, Combo & Contact Config
                </h3>
                <div>
                  <label className="text-xs text-purple-200 block mb-1">
                    Active Service Cities (comma-separated)
                  </label>
                  <input
                    value={citiesInput}
                    onChange={(e) => setCitiesInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-purple-200 block mb-1">
                    Booking & Enquiry Phone Display
                  </label>
                  <input
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs font-mono text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-purple-200 block mb-1">
                    Combo Savings Display Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={comboDiscountInput}
                    onChange={(e) => setComboDiscountInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full shinzo-gradient text-xs font-semibold text-white"
                >
                  Save Platform Settings
                </button>
              </form>
            </div>
          </div>
        )}

        {/* STAFF */}
        {tab === "staff" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={addStaff}
              className="lg:col-span-5 p-6 rounded-3xl shinzo-glass space-y-3.5"
            >
              <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#E000F5]" />
                Add Cleaning Specialist
              </h2>
              <input
                required
                placeholder="Full Name *"
                value={staffForm.fullName}
                onChange={(e) =>
                  setStaffForm((p) => ({ ...p, fullName: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
              <input
                required
                type="email"
                placeholder="Email *"
                value={staffForm.email}
                onChange={(e) =>
                  setStaffForm((p) => ({ ...p, email: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
              <input
                required
                placeholder="Mobile Number *"
                value={staffForm.phone}
                onChange={(e) =>
                  setStaffForm((p) => ({ ...p, phone: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
              <input
                required
                placeholder="Assigned Service Area (e.g. Indiranagar)"
                value={staffForm.serviceArea}
                onChange={(e) =>
                  setStaffForm((p) => ({ ...p, serviceArea: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
              <select
                value={staffForm.vehicleSpecialty}
                onChange={(e) =>
                  setStaffForm((p) => ({
                    ...p,
                    vehicleSpecialty: e.target.value as "car" | "bike" | "both",
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0A2E] border border-white/15 text-xs text-white"
              >
                <option value="both">Cars & Bikes</option>
                <option value="car">Cars Only</option>
                <option value="bike">Bikes Only</option>
              </select>
              <input
                type="password"
                placeholder="Staff Portal Login Password (min 8 chars, optional)"
                value={staffForm.password}
                onChange={(e) =>
                  setStaffForm((p) => ({ ...p, password: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-full shinzo-gradient text-xs font-semibold text-white"
              >
                Create Staff Member
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              <h2 className="font-display text-lg font-bold text-white">
                Cleaning Crew ({staff.length})
              </h2>
              {staff.length === 0 ? (
                <div className="p-8 rounded-3xl shinzo-glass text-sm text-purple-200/75">
                  No staff members added yet. Add your first technician on the
                  left.
                </div>
              ) : (
                staff.map((s) => (
                  <div
                    key={s.id}
                    className="p-5 rounded-2xl shinzo-glass flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="font-display font-bold text-white">
                        {s.full_name}
                      </div>
                      <div className="text-xs text-purple-200/75">
                        {s.email} · {s.phone}
                      </div>
                      <div className="text-xs font-mono text-[#E000F5] mt-1">
                        Area: {s.service_area} · Specialty: {s.vehicle_specialty}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleStaff(s)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border ${
                        s.is_active
                          ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                          : "border-rose-400/40 bg-rose-500/15 text-rose-200"
                      }`}
                    >
                      {s.is_active ? "Active" : "Inactive"}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ENQUIRIES */}
        {tab === "enquiries" && (
          <div className="space-y-3">
            <h2 className="font-display text-xl font-bold text-white">
              Contact & Booking Enquiries ({enquiries.length})
            </h2>
            {enquiries.length === 0 ? (
              <div className="p-8 rounded-3xl shinzo-glass text-sm text-purple-200/75">
                No enquiries submitted yet.
              </div>
            ) : (
              enquiries.map((enq) => (
                <div
                  key={enq.id}
                  className="p-5 rounded-2xl shinzo-glass flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-white">
                        {enq.name}
                      </span>
                      <span className="text-xs font-mono text-[#E000F5]">
                        {enq.phone}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-white/10">
                        {enq.source}
                      </span>
                    </div>
                    <p className="text-sm text-purple-100/80">{enq.message}</p>
                    <div className="text-xs text-purple-200/60">
                      {enq.city || "—"} · {enq.vehicle_type || "—"} ·{" "}
                      {enq.created_at.slice(0, 10)}
                    </div>
                  </div>
                  <select
                    value={enq.status}
                    onChange={(e) =>
                      updateEnquiryStatus(
                        enq.id,
                        e.target.value as Enquiry["status"]
                      )
                    }
                    className="px-3.5 py-2 rounded-xl bg-[#1A0A2E] border border-white/15 text-xs text-white"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="converted">Converted</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              ))
            )}
          </div>
        )}

        {/* REPORTS */}
        {tab === "reports" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-3xl shinzo-glass space-y-5">
              <h2 className="font-display text-lg font-bold text-white">
                7-Day Daily Bookings Volume
              </h2>
              <div className="flex items-end gap-3 h-48 pt-4">
                {overview.charts.dailyBookings.map((d) => {
                  const pct = Math.round((d.count / maxDaily) * 100);
                  return (
                    <div
                      key={d.date}
                      className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
                    >
                      <span className="text-xs font-mono text-white">
                        {d.count}
                      </span>
                      <div className="w-full bg-white/5 rounded-t-xl h-32 flex items-end overflow-hidden">
                        <div
                          className="w-full shinzo-gradient rounded-t-xl transition-all"
                          style={{ height: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-mono text-purple-200/65">
                        {d.date.slice(5)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-6 rounded-3xl shinzo-glass space-y-4">
              <h2 className="font-display text-lg font-bold text-white">
                Plan & Status Breakdown
              </h2>
              <div className="space-y-3">
                <div className="text-xs font-mono uppercase text-[#E000F5]">
                  By Plan
                </div>
                {overview.charts.planDistribution.length === 0 ? (
                  <p className="text-xs text-purple-200/60">No bookings yet.</p>
                ) : (
                  overview.charts.planDistribution.map((p) => (
                    <div key={p.name} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span>{p.name}</span>
                        <span className="font-mono">{p.count}</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full shinzo-gradient"
                          style={{
                            width: `${Math.min(
                              100,
                              (p.count /
                                Math.max(1, overview.metrics.totalRequests)) *
                                100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))
                )}

                <div className="text-xs font-mono uppercase text-[#E000F5] pt-3">
                  By Service Status
                </div>
                {overview.charts.statusBreakdown.map((s) => (
                  <div
                    key={s.status}
                    className="flex items-center justify-between text-xs py-1 border-b border-white/10"
                  >
                    <span>{s.status}</span>
                    <span className="font-mono font-bold">{s.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Manage Request Modal */}
      {editingRequest && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={saveRequestChanges}
            className="w-full max-w-xl rounded-3xl shinzo-glass p-6 space-y-4 border border-[#E000F5]/45 my-8"
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-mono text-[#E000F5]">
                  {editingRequest.booking_code}
                </span>
                <h3 className="font-display text-xl font-bold text-white">
                  Manage Service Request
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingRequest(null)}
                className="p-1 text-purple-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/[0.04] text-xs space-y-1 text-purple-100/85">
              <div>
                <strong>Customer:</strong> {editingRequest.customer?.full_name} (
                {editingRequest.customer?.phone})
              </div>
              <div>
                <strong>Address:</strong> {editingRequest.address?.full_address},{" "}
                {editingRequest.address?.area_locality}
              </div>
              {editingRequest.special_instructions && (
                <div>
                  <strong>Customer Instructions:</strong>{" "}
                  {editingRequest.special_instructions}
                </div>
              )}
              {editingRequest.reschedule_reason && (
                <div className="text-fuchsia-200">
                  <strong>Reschedule/Skip Request:</strong>{" "}
                  {editingRequest.reschedule_requested_date}{" "}
                  {editingRequest.reschedule_requested_slot} —{" "}
                  {editingRequest.reschedule_reason}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-purple-200 block mb-1">
                  Booking Status
                </label>
                <select
                  value={reqEditState.status}
                  onChange={(e) =>
                    setReqEditState((p) => ({
                      ...p,
                      status: e.target.value as BookingStatus,
                    }))
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-[#1A0A2E] border border-white/15 text-xs text-white"
                >
                  {BOOKING_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-purple-200 block mb-1">
                  Assign Staff
                </label>
                <select
                  value={reqEditState.staffId}
                  onChange={(e) =>
                    setReqEditState((p) => ({ ...p, staffId: e.target.value }))
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-[#1A0A2E] border border-white/15 text-xs text-white"
                >
                  <option value="">Unassigned</option>
                  {staff
                    .filter((s) => s.is_active)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.full_name} ({s.service_area})
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-purple-200 block mb-1">
                  Service Date
                </label>
                <input
                  type="date"
                  value={reqEditState.preferredDate}
                  onChange={(e) =>
                    setReqEditState((p) => ({
                      ...p,
                      preferredDate: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs text-purple-200 block mb-1">
                  Time Slot
                </label>
                <select
                  value={reqEditState.timeSlot}
                  onChange={(e) =>
                    setReqEditState((p) => ({ ...p, timeSlot: e.target.value }))
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-[#1A0A2E] border border-white/15 text-xs text-white"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-purple-200 block mb-1">
                  Payment Status
                </label>
                <select
                  value={reqEditState.paymentStatus}
                  onChange={(e) =>
                    setReqEditState((p) => ({
                      ...p,
                      paymentStatus: e.target.value as
                        | "unpaid"
                        | "pending"
                        | "paid"
                        | "refunded",
                    }))
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-[#1A0A2E] border border-white/15 text-xs text-white"
                >
                  <option value="unpaid">Unpaid</option>
                  <option value="pending">Pending Verification</option>
                  <option value="paid">Paid (Record Payment)</option>
                  <option value="refunded">Refunded</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-purple-200 block mb-1">
                  Payment Reference
                </label>
                <input
                  placeholder="UPI / Receipt Ref (optional)"
                  value={reqEditState.paymentReference}
                  onChange={(e) =>
                    setReqEditState((p) => ({
                      ...p,
                      paymentReference: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-purple-200 block mb-1">
                Internal Admin Notes
              </label>
              <textarea
                rows={2}
                value={reqEditState.adminNotes}
                onChange={(e) =>
                  setReqEditState((p) => ({ ...p, adminNotes: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
              />
            </div>

            {reqEditState.status === "Cancelled" && (
              <div>
                <label className="text-xs text-purple-200 block mb-1">
                  Cancellation Reason
                </label>
                <input
                  required
                  value={reqEditState.cancellationReason}
                  onChange={(e) =>
                    setReqEditState((p) => ({
                      ...p,
                      cancellationReason: e.target.value,
                    }))
                  }
                  placeholder="Reason for cancellation"
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
                />
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingRequest(null)}
                className="px-4 py-2 rounded-full border border-white/15 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingReq}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full shinzo-gradient text-xs font-semibold text-white"
              >
                {savingReq && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Save Updates
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
