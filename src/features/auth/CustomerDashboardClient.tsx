"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Car,
  MapPin,
  Layers,
  History,
  User,
  LogOut,
  Plus,
  Trash2,
  Phone,
  MessageCircle,
  Bell,
  Clock,
  Loader2,
  X,
} from "lucide-react";
import { ShinzoLogo } from "@/components/brand/ShinzoLogo";
import { BookingStatusBadge } from "@/components/ui/BookingStatusBadge";
import { VehicleForm } from "@/features/vehicles/VehicleForm";
import { AddressForm } from "@/features/booking/AddressForm";
import { TIME_SLOTS } from "@/lib/validation";
import type {
  CustomerAddress,
  CustomerSubscription,
  NotificationItem,
  Profile,
  ServiceHistoryEntry,
  ServiceRequest,
  SiteConfig,
  SubscriptionPlan,
  Vehicle,
} from "@/types";

type TabKey =
  | "bookings"
  | "subscriptions"
  | "vehicles"
  | "addresses"
  | "history"
  | "profile";

export function CustomerDashboardClient({
  initialUser,
  initialVehicles,
  initialAddresses,
  initialRequests,
  initialSubscriptions,
  initialHistory,
  initialNotifications,
  plans,
  config,
}: {
  initialUser: Profile;
  initialVehicles: Vehicle[];
  initialAddresses: CustomerAddress[];
  initialRequests: ServiceRequest[];
  initialSubscriptions: CustomerSubscription[];
  initialHistory: ServiceHistoryEntry[];
  initialNotifications: NotificationItem[];
  plans: SubscriptionPlan[];
  config: SiteConfig;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("bookings");
  const [user, setUser] = useState<Profile>(initialUser);
  const [vehicles, setVehicles] = useState<Vehicle[]>(initialVehicles);
  const [addresses, setAddresses] =
    useState<CustomerAddress[]>(initialAddresses);
  const [requests, setRequests] = useState<ServiceRequest[]>(initialRequests);
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(initialNotifications);

  const [showVehicleModal, setShowVehicleModal] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);

  // Skip / Reschedule / Cancel modal
  const [actionTarget, setActionTarget] = useState<{
    request: ServiceRequest;
    mode: "reschedule" | "skip" | "cancel";
  } | null>(null);
  const [actionDate, setActionDate] = useState("");
  const [actionSlot, setActionSlot] = useState<string>(TIME_SLOTS[0]);
  const [actionReason, setActionReason] = useState("");
  const [actionSaving, setActionSaving] = useState(false);

  // Profile form
  const [profileName, setProfileName] = useState(initialUser.full_name);
  const [profilePhone, setProfilePhone] = useState(initialUser.phone);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  async function handleDeleteVehicle(id: string) {
    const res = await fetch(`/api/vehicles/${id}`, { method: "DELETE" });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setFeedback(json.error || "Cannot remove vehicle");
      return;
    }
    setVehicles((prev) => prev.filter((v) => v.id !== id));
  }

  async function handleDeleteAddress(id: string) {
    const res = await fetch(`/api/addresses/${id}`, { method: "DELETE" });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setFeedback(json.error || "Cannot remove address");
      return;
    }
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  }

  async function submitBookingAction(e: React.FormEvent) {
    e.preventDefault();
    if (!actionTarget) return;
    setActionSaving(true);
    try {
      const res = await fetch(`/api/bookings/${actionTarget.request.id}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: actionTarget.mode,
          preferredDate:
            actionTarget.mode === "reschedule" ? actionDate : undefined,
          timeSlot: actionTarget.mode === "reschedule" ? actionSlot : undefined,
          reason: actionReason,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || "Action failed");
      setRequests((prev) =>
        prev.map((r) =>
          r.id === actionTarget.request.id
            ? { ...r, ...json.data.booking }
            : r
        )
      );
      setActionTarget(null);
      setActionReason("");
      setFeedback("Your service request update has been submitted.");
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Update failed");
    } finally {
      setActionSaving(false);
    }
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileMsg(null);
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName: profileName, phone: profilePhone }),
    });
    const json = await res.json();
    if (res.ok && json.ok) {
      setUser(json.data.user);
      setProfileMsg("Profile updated successfully.");
    } else {
      setProfileMsg(json.error || "Failed to update profile");
    }
  }

  async function markRead(id: string) {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
    );
  }

  const tabs: Array<{ key: TabKey; label: string; icon: React.ElementType }> = [
    { key: "bookings", label: "Bookings", icon: Calendar },
    { key: "subscriptions", label: "Subscriptions", icon: Layers },
    { key: "vehicles", label: "Vehicles", icon: Car },
    { key: "addresses", label: "Addresses", icon: MapPin },
    { key: "history", label: "History & Alerts", icon: History },
    { key: "profile", label: "Profile & Support", icon: User },
  ];

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="min-h-screen bg-[#10051D] text-white flex flex-col">
      {/* Top Bar */}
      <header className="border-b border-white/10 bg-[#140724]/90 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <ShinzoLogo size="sm" showSubtitle />

          <div className="flex items-center gap-3">
            <Link
              href="/book"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full shinzo-gradient shinzo-glow text-xs sm:text-sm font-semibold text-white"
            >
              <Plus className="w-4 h-4" />
              New Booking
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-medium text-purple-100"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex-1 space-y-6">
        {/* Welcome Banner */}
        <div className="p-6 sm:p-7 rounded-3xl shinzo-glass flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-[#E000F5]">
              Customer Portal
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
              Welcome, {user.full_name}
            </h1>
            <p className="text-xs sm:text-sm text-purple-200/75 mt-1">
              {user.email} · {user.phone || "No mobile saved"}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="px-4 py-2.5 rounded-2xl bg-white/5 border border-white/10">
              <div className="font-display text-xl font-bold text-white">
                {requests.length}
              </div>
              <div className="text-[11px] text-purple-200/70">Requests</div>
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-white/5 border border-white/10">
              <div className="font-display text-xl font-bold text-white">
                {vehicles.length}
              </div>
              <div className="text-[11px] text-purple-200/70">Vehicles</div>
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-white/5 border border-white/10">
              <div className="font-display text-xl font-bold text-white">
                {addresses.length}
              </div>
              <div className="text-[11px] text-purple-200/70">Addresses</div>
            </div>
          </div>
        </div>

        {feedback && (
          <div className="p-3.5 rounded-2xl bg-[#7200E8]/25 border border-[#E000F5]/45 text-sm text-purple-100 flex items-center justify-between">
            <span>{feedback}</span>
            <button type="button" onClick={() => setFeedback(null)}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Responsive Tab Navigation */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {tabs.map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition ${
                  active
                    ? "shinzo-gradient text-white shinzo-glow"
                    : "bg-white/5 border border-white/10 text-purple-200 hover:bg-white/10"
                }`}
              >
                <t.icon className="w-4 h-4" />
                {t.label}
                {t.key === "history" && unreadCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-[#E000F5] text-white">
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB: BOOKINGS */}
        {tab === "bookings" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white">
                Your Service Requests & Schedules
              </h2>
              <Link
                href="/book"
                className="text-xs sm:text-sm font-semibold text-[#E000F5] hover:underline"
              >
                + Schedule Cleaning
              </Link>
            </div>

            {requests.length === 0 ? (
              <div className="p-10 rounded-3xl shinzo-glass text-center space-y-4">
                <p className="text-purple-100/80">
                  You haven&apos;t submitted any service requests yet.
                </p>
                <Link
                  href="/book"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full shinzo-gradient font-semibold text-sm text-white"
                >
                  Book Your First Cleaning
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {requests.map((req) => (
                  <div
                    key={req.id}
                    className="p-5 sm:p-6 rounded-3xl shinzo-glass flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-sm font-bold text-[#E000F5]">
                          {req.booking_code}
                        </span>
                        <BookingStatusBadge status={req.status} />
                        <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[11px] font-mono text-purple-200">
                          Payment: {req.payment_status}
                        </span>
                      </div>

                      <div className="font-display text-lg font-bold text-white">
                        {req.plan?.name || req.service_type} —{" "}
                        {req.vehicle
                          ? `${req.vehicle.brand} ${req.vehicle.model} (${req.vehicle.registration_number})`
                          : "Vehicle"}
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-purple-200/80">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#E000F5]" />
                          {req.preferred_date}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#E000F5]" />
                          {req.time_slot}
                        </span>
                        {req.address && (
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#E000F5]" />
                            {req.address.area_locality}, {req.address.city}
                          </span>
                        )}
                      </div>

                      {req.assignment?.staff && (
                        <div className="text-xs text-emerald-300">
                          Assigned Specialist: {req.assignment.staff.full_name} ({req.assignment.staff.phone})
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <div className="mr-3 font-display text-lg font-bold text-white">
                        ₹{Math.round(req.quoted_amount)}
                      </div>
                      {!["Completed", "Cancelled"].includes(req.status) && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setActionDate(req.preferred_date);
                              setActionSlot(req.time_slot);
                              setActionTarget({
                                request: req,
                                mode: "reschedule",
                              });
                            }}
                            className="px-3.5 py-2 rounded-full bg-white/5 border border-white/15 hover:border-[#E000F5] text-xs font-semibold text-white"
                          >
                            Reschedule
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setActionTarget({ request: req, mode: "skip" })
                            }
                            className="px-3.5 py-2 rounded-full bg-white/5 border border-white/15 hover:border-amber-400 text-xs font-semibold text-amber-200"
                          >
                            Skip
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setActionTarget({ request: req, mode: "cancel" })
                            }
                            className="px-3.5 py-2 rounded-full bg-rose-500/15 border border-rose-400/35 text-xs font-semibold text-rose-200"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB: SUBSCRIPTIONS */}
        {tab === "subscriptions" && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-xl font-bold text-white mb-3">
                Your Subscriptions
              </h2>
              {initialSubscriptions.length === 0 ? (
                <p className="text-sm text-purple-200/75">
                  No subscription records yet. Choose a plan below to get started.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {initialSubscriptions.map((sub) => (
                    <div
                      key={sub.id}
                      className="p-5 rounded-2xl shinzo-glass space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-display font-bold text-white">
                          {sub.plan?.name || "SHINZO Plan"}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-mono uppercase bg-[#7200E8]/35 border border-[#E000F5]/40">
                          {sub.status}
                        </span>
                      </div>
                      <div className="text-lg font-bold text-[#E000F5]">
                        ₹{Math.round(sub.monthly_amount)}/month
                      </div>
                      {sub.vehicle && (
                        <div className="text-xs text-purple-200/80">
                          Vehicle: {sub.vehicle.brand} {sub.vehicle.model} (
                          {sub.vehicle.registration_number})
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="font-display text-lg font-bold text-white mb-3">
                Available SHINZO Plans
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {plans.map((p) => (
                  <div
                    key={p.id}
                    className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="font-display font-bold text-white">
                        {p.name}
                      </div>
                      <div className="text-2xl font-display font-bold text-white mt-1">
                        ₹{Math.round(p.monthly_price)}
                        <span className="text-xs font-normal text-purple-200/60">
                          /month
                        </span>
                      </div>
                      <p className="text-xs text-purple-200/75 mt-2">
                        {p.frequency_label} · {p.cleanings_per_month} cleanings
                      </p>
                    </div>
                    <Link
                      href={`/book?plan=${p.slug}`}
                      className="block text-center py-2.5 rounded-full shinzo-gradient text-xs font-semibold text-white"
                    >
                      Select Plan
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB: VEHICLES */}
        {tab === "vehicles" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white">
                Saved Vehicles
              </h2>
              <button
                type="button"
                onClick={() => setShowVehicleModal((p) => !p)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full shinzo-gradient text-xs font-semibold text-white"
              >
                <Plus className="w-4 h-4" />
                Add Vehicle
              </button>
            </div>

            {showVehicleModal && (
              <div className="p-6 rounded-3xl shinzo-glass">
                <VehicleForm
                  onCreated={(v) => {
                    setVehicles((p) => [v, ...p]);
                    setShowVehicleModal(false);
                  }}
                  onCancel={() => setShowVehicleModal(false)}
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {vehicles.map((v) => (
                <div
                  key={v.id}
                  className="p-5 rounded-2xl shinzo-glass flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <span className="text-[11px] font-mono uppercase text-[#E000F5]">
                      {v.vehicle_type}
                    </span>
                    <div className="font-display font-bold text-lg text-white">
                      {v.brand} {v.model}
                    </div>
                    <div className="font-mono text-xs text-purple-200">
                      {v.registration_number}
                    </div>
                    <div className="text-xs text-purple-200/70">
                      Colour: {v.color}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteVehicle(v.id)}
                    aria-label="Delete vehicle"
                    className="p-2 rounded-lg text-purple-200/60 hover:text-rose-300 hover:bg-white/5"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: ADDRESSES */}
        {tab === "addresses" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white">
                Service Addresses
              </h2>
              <button
                type="button"
                onClick={() => setShowAddressModal((p) => !p)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full shinzo-gradient text-xs font-semibold text-white"
              >
                <Plus className="w-4 h-4" />
                Add Address
              </button>
            </div>

            {showAddressModal && (
              <div className="p-6 rounded-3xl shinzo-glass">
                <AddressForm
                  defaultCity={config.service_coverage.cities[0] || "Bengaluru"}
                  onCreated={(a) => {
                    setAddresses((p) => [a, ...p]);
                    setShowAddressModal(false);
                  }}
                  onCancel={() => setShowAddressModal(false)}
                />
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {addresses.map((a) => (
                <div
                  key={a.id}
                  className="p-5 rounded-2xl shinzo-glass flex items-start justify-between gap-3"
                >
                  <div className="space-y-1 text-sm">
                    <div className="text-xs font-mono uppercase text-[#E000F5]">
                      {a.label} {a.is_default ? "· Default" : ""}
                    </div>
                    <div className="font-semibold text-white">
                      {a.apartment_building ? `${a.apartment_building}, ` : ""}
                      {a.full_address}
                    </div>
                    <div className="text-xs text-purple-200/80">
                      {a.area_locality}, {a.city} – {a.pin_code}
                    </div>
                    {a.instructions && (
                      <div className="text-xs text-purple-200/65">
                        Note: {a.instructions}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteAddress(a.id)}
                    aria-label="Delete address"
                    className="p-2 rounded-lg text-purple-200/60 hover:text-rose-300 hover:bg-white/5"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: HISTORY & NOTIFICATIONS */}
        {tab === "history" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-3xl shinzo-glass space-y-4">
              <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#E000F5]" />
                Notifications
              </h2>
              {notifications.length === 0 ? (
                <p className="text-sm text-purple-200/70">No alerts yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-3.5 rounded-2xl border text-sm ${
                        n.is_read
                          ? "bg-white/[0.02] border-white/10 text-purple-200/70"
                          : "bg-[#30005F]/50 border-[#E000F5]/45 text-white"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold">{n.title}</span>
                        {!n.is_read && (
                          <button
                            type="button"
                            onClick={() => markRead(n.id)}
                            className="text-[11px] text-[#E000F5] hover:underline"
                          >
                            Mark read
                          </button>
                        )}
                      </div>
                      <p className="text-xs mt-1 opacity-85">{n.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-6 rounded-3xl shinzo-glass space-y-4">
              <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <History className="w-5 h-5 text-[#E000F5]" />
                Service Activity History
              </h2>
              {initialHistory.length === 0 ? (
                <p className="text-sm text-purple-200/70">
                  Service events will appear here after your first booking.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {initialHistory.map((h) => (
                    <div
                      key={h.id}
                      className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between font-semibold text-white">
                        <span>{h.action}</span>
                        <span className="font-mono text-purple-200/60">
                          {h.created_at.slice(0, 10)}
                        </span>
                      </div>
                      {h.notes && (
                        <p className="text-purple-200/75">{h.notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: PROFILE & SUPPORT */}
        {tab === "profile" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={saveProfile}
              className="p-6 rounded-3xl shinzo-glass space-y-4"
            >
              <h2 className="font-display text-xl font-bold text-white">
                Manage Profile
              </h2>
              {profileMsg && (
                <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs text-emerald-100">
                  {profileMsg}
                </div>
              )}
              <div>
                <label className="block text-xs text-purple-200 mb-1">
                  Full Name
                </label>
                <input
                  required
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-purple-200 mb-1">
                  Mobile Number
                </label>
                <input
                  required
                  type="tel"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-purple-200 mb-1">
                  Email (Account ID)
                </label>
                <input
                  disabled
                  type="email"
                  value={user.email}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-purple-200/60"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full shinzo-gradient text-sm font-semibold text-white"
              >
                Save Changes
              </button>
            </form>

            <div className="p-6 rounded-3xl shinzo-glass space-y-4">
              <h2 className="font-display text-xl font-bold text-white">
                SHINZO Support Concierge
              </h2>
              <p className="text-sm text-purple-100/75">
                Need urgent assistance with a visit, gate pass, or subscription
                change?
              </p>
              <div className="space-y-3">
                <a
                  href={`tel:${config.contact.phone}`}
                  className="flex items-center gap-3 p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-[#E000F5]"
                >
                  <Phone className="w-5 h-5 text-[#E000F5]" />
                  <div>
                    <div className="text-xs text-purple-200/70">Call SHINZO</div>
                    <div className="font-mono font-bold text-white">
                      {config.contact.phone_display}
                    </div>
                  </div>
                </a>
                <a
                  href={`https://wa.me/${config.contact.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/30"
                >
                  <MessageCircle className="w-5 h-5 text-emerald-300" />
                  <div>
                    <div className="text-xs text-emerald-200/80">WhatsApp</div>
                    <div className="font-semibold text-white">
                      Message Support Team
                    </div>
                  </div>
                </a>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Skip / Reschedule / Cancel Modal */}
      {actionTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={submitBookingAction}
            className="w-full max-w-md rounded-3xl shinzo-glass p-6 space-y-4 border border-[#E000F5]/40"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white capitalize">
                {actionTarget.mode} Service ({actionTarget.request.booking_code})
              </h3>
              <button
                type="button"
                onClick={() => setActionTarget(null)}
                className="p-1 text-purple-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {actionTarget.mode === "reschedule" && (
              <>
                <div>
                  <label className="block text-xs text-purple-200 mb-1">
                    New Preferred Date *
                  </label>
                  <input
                    required
                    type="date"
                    min={new Date().toISOString().slice(0, 10)}
                    value={actionDate}
                    onChange={(e) => setActionDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-purple-200 mb-1">
                    New Time Slot *
                  </label>
                  <select
                    value={actionSlot}
                    onChange={(e) => setActionSlot(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0A2E] border border-white/15 text-sm text-white"
                  >
                    {TIME_SLOTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs text-purple-200 mb-1">
                Reason / Note *
              </label>
              <textarea
                required
                rows={3}
                value={actionReason}
                onChange={(e) => setActionReason(e.target.value)}
                placeholder="Let our team know why you're updating this visit..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-white"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setActionTarget(null)}
                className="px-4 py-2 rounded-full border border-white/15 text-xs font-semibold"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={actionSaving}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full shinzo-gradient text-xs font-semibold text-white"
              >
                {actionSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Confirm
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
