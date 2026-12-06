"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Car,
  Bike,
  Sparkles,
  Check,
  Plus,
  MapPin,
  Calendar,
  Clock,
  Tag,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import { TIME_SLOTS } from "@/lib/validation";
import { VehicleForm } from "@/features/vehicles/VehicleForm";
import { AddressForm } from "@/features/booking/AddressForm";
import type {
  CustomerAddress,
  Offer,
  Profile,
  ServiceRequest,
  SubscriptionPlan,
  Vehicle,
} from "@/types";

const WIZARD_STEPS = [
  "Select Plan",
  "Vehicle",
  "Address",
  "Date & Slot",
  "Review & Submit",
];

function getTomorrowIso(): string {
  const d = new Date(Date.now() + 86400000);
  return d.toISOString().slice(0, 10);
}

export function BookingWizard({
  user,
  plans,
  offers,
  initialVehicles,
  initialAddresses,
  defaultCity,
  initialPlanSlug,
  initialServiceType,
  paymentGatewayEnabled,
}: {
  user: Profile | null;
  plans: SubscriptionPlan[];
  offers: Offer[];
  initialVehicles: Vehicle[];
  initialAddresses: CustomerAddress[];
  defaultCity: string;
  initialPlanSlug?: string;
  initialServiceType?: string;
  paymentGatewayEnabled: boolean;
}) {
  const defaultPlan = useMemo(() => {
    if (initialPlanSlug) {
      const bySlug = plans.find((p) => p.slug === initialPlanSlug);
      if (bySlug) return bySlug;
    }
    if (initialServiceType) {
      const cat =
        initialServiceType === "car_care"
          ? "car"
          : initialServiceType === "bike_care"
          ? "bike"
          : "combo";
      const byCat = plans.find((p) => p.vehicle_category === cat);
      if (byCat) return byCat;
    }
    return plans[0];
  }, [plans, initialPlanSlug, initialServiceType]);

  const [step, setStep] = useState(0);
  const [selectedPlanId, setSelectedPlanId] = useState<string>(
    defaultPlan?.id || ""
  );
  const [vehicles, setVehicles] = useState<Vehicle[]>(initialVehicles);
  const [addresses, setAddresses] =
    useState<CustomerAddress[]>(initialAddresses);

  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(
    initialVehicles[0]?.id || ""
  );
  const [secondaryVehicleId, setSecondaryVehicleId] = useState<string>("");
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    initialAddresses.find((a) => a.is_default)?.id || initialAddresses[0]?.id || ""
  );
  const [preferredDate, setPreferredDate] = useState<string>(getTomorrowIso());
  const [timeSlot, setTimeSlot] = useState<string>(TIME_SLOTS[0]);
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [offerCode, setOfferCode] = useState("");

  const [showAddVehicle, setShowAddVehicle] = useState(
    initialVehicles.length === 0
  );
  const [showAddAddress, setShowAddAddress] = useState(
    initialAddresses.length === 0
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] =
    useState<ServiceRequest | null>(null);

  const selectedPlan = plans.find((p) => p.id === selectedPlanId) || plans[0];
  const serviceType: "car_care" | "bike_care" | "combo" =
    selectedPlan?.vehicle_category === "car"
      ? "car_care"
      : selectedPlan?.vehicle_category === "bike"
      ? "bike_care"
      : "combo";

  const matchedOffer = useMemo(() => {
    const code = offerCode.trim().toUpperCase();
    if (!code) return null;
    const found = offers.find((o) => o.code === code && o.is_active);
    if (!found) return null;
    if (
      found.applicable_plan_slug &&
      selectedPlan &&
      found.applicable_plan_slug !== selectedPlan.slug
    ) {
      return null;
    }
    return found;
  }, [offerCode, offers, selectedPlan]);

  const finalPrice = useMemo(() => {
    if (!selectedPlan) return 0;
    const base = Number(selectedPlan.monthly_price);
    if (!matchedOffer) return base;
    if (matchedOffer.discount_type === "flat") {
      return Math.max(0, base - Number(matchedOffer.discount_value));
    }
    return Math.max(
      0,
      Math.round(base * (1 - Number(matchedOffer.discount_value) / 100))
    );
  }, [selectedPlan, matchedOffer]);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto rounded-3xl shinzo-glass p-8 sm:p-10 text-center space-y-6">
        <div className="w-14 h-14 rounded-2xl shinzo-gradient flex items-center justify-center mx-auto shinzo-glow">
          <Sparkles className="w-7 h-7 text-white" />
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
          Sign In to Complete Your Booking
        </h2>
        <p className="text-sm sm:text-base text-purple-100/75">
          To save your vehicles, service addresses, and track your booking ID
          live, please sign in or create a SHINZO customer account.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link
            href={`/login?redirect=${encodeURIComponent(
              `/book${selectedPlan ? `?plan=${selectedPlan.slug}` : ""}`
            )}`}
            className="px-7 py-3.5 rounded-full shinzo-gradient shinzo-glow font-semibold text-white text-sm"
          >
            Sign In
          </Link>
          <Link
            href={`/register?redirect=${encodeURIComponent(
              `/book${selectedPlan ? `?plan=${selectedPlan.slug}` : ""}`
            )}`}
            className="px-7 py-3.5 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 font-semibold text-white text-sm"
          >
            Create Account
          </Link>
        </div>
      </div>
    );
  }

  if (confirmedBooking) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl mx-auto rounded-3xl shinzo-glass p-8 sm:p-10 space-y-6 border border-[#E000F5]/45 shinzo-glow"
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-8 h-8 text-emerald-300" />
          </div>
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-emerald-300">
              Service Request Recorded
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Booking Submitted Successfully
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 rounded-2xl bg-white/[0.04] border border-white/10 text-sm">
          <div>
            <div className="text-xs text-purple-200/60">Unique Booking ID</div>
            <div className="font-mono text-lg font-bold text-[#E000F5] mt-0.5">
              {confirmedBooking.booking_code}
            </div>
          </div>
          <div>
            <div className="text-xs text-purple-200/60">Current Status</div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-semibold mt-1">
              {confirmedBooking.status} · Payment{" "}
              {confirmedBooking.payment_status}
            </div>
          </div>
          <div>
            <div className="text-xs text-purple-200/60">Preferred Slot</div>
            <div className="text-white font-medium mt-0.5">
              {confirmedBooking.preferred_date} · {confirmedBooking.time_slot}
            </div>
          </div>
          <div>
            <div className="text-xs text-purple-200/60">Subscription Quote</div>
            <div className="font-display text-lg font-bold text-white mt-0.5">
              ₹{Math.round(confirmedBooking.quoted_amount)}/month
            </div>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-purple-100/75 leading-relaxed">
          Your request is visible in the SHINZO operations console. Our team
          will confirm your slot, verify payment details, and assign a doorstep
          cleaning specialist.
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full shinzo-gradient shinzo-glow font-semibold text-sm text-white"
          >
            Track in Customer Dashboard
            <ArrowRight className="w-4 h-4" />
          </Link>
          <button
            type="button"
            onClick={() => {
              setConfirmedBooking(null);
              setStep(0);
            }}
            className="px-6 py-3.5 rounded-full border border-white/15 bg-white/5 hover:bg-white/10 text-sm font-semibold text-white"
          >
            Book Another Vehicle
          </button>
        </div>
      </motion.div>
    );
  }

  async function submitBooking() {
    if (!selectedPlan || !selectedVehicleId || !selectedAddressId) {
      setError("Please complete plan, vehicle, and address selection.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: selectedPlan.id,
          serviceType,
          vehicleId: selectedVehicleId,
          secondaryVehicleId: secondaryVehicleId || null,
          addressId: selectedAddressId,
          preferredDate,
          timeSlot,
          specialInstructions: specialInstructions || null,
          offerCode: matchedOffer ? matchedOffer.code : null,
          requestSubscription: true,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Failed to submit booking");
      }
      setConfirmedBooking(json.data.booking);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Booking submission failed");
    } finally {
      setSubmitting(false);
    }
  }

  const canGoNext =
    (step === 0 && Boolean(selectedPlan)) ||
    (step === 1 && Boolean(selectedVehicleId)) ||
    (step === 2 && Boolean(selectedAddressId)) ||
    (step === 3 && Boolean(preferredDate && timeSlot));

  const selectedVehicle = vehicles.find((v) => v.id === selectedVehicleId);
  const selectedAddress = addresses.find((a) => a.id === selectedAddressId);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Animated Step Progress Indicator */}
      <div className="p-4 sm:p-5 rounded-2xl shinzo-glass">
        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
          {WIZARD_STEPS.map((label, idx) => {
            const completed = idx < step;
            const active = idx === step;
            return (
              <button
                key={label}
                type="button"
                disabled={idx > step}
                onClick={() => idx <= step && setStep(idx)}
                className={`flex items-center gap-2 text-xs sm:text-sm whitespace-nowrap px-3 py-1.5 rounded-full transition ${
                  active
                    ? "shinzo-gradient text-white font-semibold"
                    : completed
                    ? "bg-[#7200E8]/30 text-purple-100 border border-[#7200E8]/50"
                    : "text-purple-200/50"
                }`}
              >
                <span className="font-mono text-xs">0{idx + 1}</span>
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-400/40 text-sm text-rose-200">
          {error}
        </div>
      )}

      <div className="rounded-3xl shinzo-glass p-6 sm:p-8">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step0"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              className="space-y-6"
            >
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  Choose Your Cleaning Plan
                </h2>
                <p className="text-sm text-purple-200/70 mt-1">
                  Select Car Care, Bike Care, or the Combo Plan.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {plans.map((plan) => {
                  const active = plan.id === selectedPlanId;
                  const Icon =
                    plan.vehicle_category === "bike"
                      ? Bike
                      : plan.vehicle_category === "combo"
                      ? Sparkles
                      : Car;
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setSelectedPlanId(plan.id)}
                      className={`text-left p-5 rounded-2xl border transition flex flex-col justify-between ${
                        active
                          ? "bg-[#30005F]/80 border-[#E000F5] shinzo-glow"
                          : "bg-white/[0.03] border-white/12 hover:border-white/30"
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <Icon className="w-5 h-5 text-[#E000F5]" />
                          {plan.savings_label && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#E000F5]/20 text-purple-100">
                              {plan.savings_label}
                            </span>
                          )}
                        </div>
                        <div className="font-display font-bold text-lg text-white">
                          {plan.name}
                        </div>
                        <div className="font-display text-2xl font-bold text-white">
                          ₹{Math.round(plan.monthly_price)}
                          <span className="text-xs font-normal text-purple-200/70">
                            /mo
                          </span>
                        </div>
                        <p className="text-xs text-purple-200/70">
                          {plan.frequency_label} · {plan.cleanings_per_month} visits
                        </p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-white/10 text-xs flex items-center gap-1.5 text-purple-100">
                        <Check className="w-3.5 h-3.5 text-[#E000F5]" />
                        {active ? "Selected" : "Tap to select"}
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">
                    Select or Add Your Vehicle
                  </h2>
                  <p className="text-sm text-purple-200/70 mt-1">
                    Choose the vehicle for this service request.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddVehicle((p) => !p)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#E000F5]/40 bg-[#7200E8]/25 text-xs font-semibold text-white hover:bg-[#7200E8]/45"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {showAddVehicle ? "Hide Form" : "Add New Vehicle"}
                </button>
              </div>

              {vehicles.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {vehicles.map((v) => {
                    const active = v.id === selectedVehicleId;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVehicleId(v.id)}
                        className={`text-left p-4 rounded-2xl border transition flex items-center justify-between gap-3 ${
                          active
                            ? "bg-[#30005F]/80 border-[#E000F5]"
                            : "bg-white/[0.03] border-white/12 hover:border-white/30"
                        }`}
                      >
                        <div>
                          <div className="text-xs font-mono uppercase text-[#E000F5]">
                            {v.vehicle_type} · {v.registration_number}
                          </div>
                          <div className="font-display font-bold text-white mt-0.5">
                            {v.brand} {v.model}
                          </div>
                          <div className="text-xs text-purple-200/70">
                            Colour: {v.color}
                          </div>
                        </div>
                        {active && (
                          <CheckCircle2 className="w-5 h-5 text-[#E000F5] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {selectedPlan?.vehicle_category === "combo" &&
                vehicles.length > 1 && (
                  <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
                    <label className="block text-xs font-medium text-purple-200">
                      Secondary Vehicle for Combo Plan (Optional)
                    </label>
                    <select
                      value={secondaryVehicleId}
                      onChange={(e) => setSecondaryVehicleId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0A2E] border border-white/15 text-sm text-white"
                    >
                      <option value="">Select second vehicle (optional)</option>
                      {vehicles
                        .filter((v) => v.id !== selectedVehicleId)
                        .map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.vehicle_type.toUpperCase()} — {v.brand} {v.model} ({v.registration_number})
                          </option>
                        ))}
                    </select>
                  </div>
                )}

              {showAddVehicle && (
                <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/12">
                  <h3 className="font-display font-semibold text-white mb-4">
                    Add Vehicle Details
                  </h3>
                  <VehicleForm
                    defaultType={
                      selectedPlan?.vehicle_category === "bike" ? "bike" : "car"
                    }
                    onCreated={(v) => {
                      setVehicles((prev) => [v, ...prev]);
                      setSelectedVehicleId(v.id);
                      setShowAddVehicle(false);
                    }}
                    onCancel={
                      vehicles.length > 0
                        ? () => setShowAddVehicle(false)
                        : undefined
                    }
                  />
                </div>
              )}
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">
                    Select Service Address
                  </h2>
                  <p className="text-sm text-purple-200/70 mt-1">
                    Where should our doorstep specialist clean your vehicle?
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddAddress((p) => !p)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#E000F5]/40 bg-[#7200E8]/25 text-xs font-semibold text-white hover:bg-[#7200E8]/45"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {showAddAddress ? "Hide Form" : "Add New Address"}
                </button>
              </div>

              {addresses.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {addresses.map((addr) => {
                    const active = addr.id === selectedAddressId;
                    return (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => setSelectedAddressId(addr.id)}
                        className={`text-left p-4 rounded-2xl border transition space-y-1 ${
                          active
                            ? "bg-[#30005F]/80 border-[#E000F5]"
                            : "bg-white/[0.03] border-white/12 hover:border-white/30"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase text-[#E000F5]">
                            <MapPin className="w-3.5 h-3.5" />
                            {addr.label}
                          </span>
                          {active && (
                            <CheckCircle2 className="w-4 h-4 text-[#E000F5]" />
                          )}
                        </div>
                        <div className="text-sm font-semibold text-white">
                          {addr.apartment_building
                            ? `${addr.apartment_building}, `
                            : ""}
                          {addr.full_address}
                        </div>
                        <div className="text-xs text-purple-200/70">
                          {addr.area_locality}, {addr.city} – {addr.pin_code}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {showAddAddress && (
                <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/12">
                  <h3 className="font-display font-semibold text-white mb-4">
                    Add Doorstep Service Address
                  </h3>
                  <AddressForm
                    defaultCity={defaultCity}
                    onCreated={(addr) => {
                      setAddresses((prev) => [addr, ...prev]);
                      setSelectedAddressId(addr.id);
                      setShowAddAddress(false);
                    }}
                    onCancel={
                      addresses.length > 0
                        ? () => setShowAddAddress(false)
                        : undefined
                    }
                  />
                </div>
              )}
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              className="space-y-6"
            >
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  Preferred Date, Slot & Instructions
                </h2>
                <p className="text-sm text-purple-200/70 mt-1">
                  Pick your preferred start date and time window.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-2 text-xs font-medium text-purple-200 mb-2">
                    <Calendar className="w-4 h-4 text-[#E000F5]" />
                    Preferred Start Date *
                  </label>
                  <input
                    type="date"
                    min={new Date().toISOString().slice(0, 10)}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white focus:outline-none focus:border-[#E000F5]"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-2 text-xs font-medium text-purple-200 mb-2">
                    <Tag className="w-4 h-4 text-[#E000F5]" />
                    Offer Code (Optional)
                  </label>
                  <input
                    type="text"
                    value={offerCode}
                    onChange={(e) =>
                      setOfferCode(e.target.value.toUpperCase())
                    }
                    placeholder="e.g. SHINZOFIRST"
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white font-mono uppercase focus:outline-none focus:border-[#E000F5]"
                  />
                  {matchedOffer && (
                    <p className="text-xs text-emerald-300 mt-1">
                      Offer {matchedOffer.code} applied!
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-xs font-medium text-purple-200 mb-2">
                  <Clock className="w-4 h-4 text-[#E000F5]" />
                  Available Time Slots *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {TIME_SLOTS.map((slot) => {
                    const active = slot === timeSlot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setTimeSlot(slot)}
                        className={`px-3.5 py-3 rounded-xl border text-xs font-mono transition ${
                          active
                            ? "shinzo-gradient border-[#E000F5] text-white font-semibold"
                            : "bg-white/5 border-white/12 text-purple-100 hover:bg-white/10"
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-purple-200 mb-2">
                  Special Instructions for Cleaning Team
                </label>
                <textarea
                  rows={3}
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  placeholder="Parking bay number, security gate code, or areas needing extra care..."
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-sm text-white placeholder:text-purple-200/40 focus:outline-none focus:border-[#E000F5]"
                />
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              className="space-y-6"
            >
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  Review Subscription & Pricing
                </h2>
                <p className="text-sm text-purple-200/70 mt-1">
                  Verify your booking details before submitting.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1">
                  <div className="text-xs text-purple-200/60">Plan</div>
                  <div className="font-display font-bold text-white">
                    {selectedPlan?.name}
                  </div>
                  <div className="text-xs text-purple-200/75">
                    {selectedPlan?.frequency_label} ({selectedPlan?.cleanings_per_month} cleanings/month)
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1">
                  <div className="text-xs text-purple-200/60">Vehicle</div>
                  <div className="font-display font-bold text-white">
                    {selectedVehicle?.brand} {selectedVehicle?.model}
                  </div>
                  <div className="text-xs font-mono text-purple-200/75">
                    {selectedVehicle?.registration_number} · {selectedVehicle?.color}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1">
                  <div className="text-xs text-purple-200/60">Service Address</div>
                  <div className="font-semibold text-white">
                    {selectedAddress?.label} — {selectedAddress?.area_locality}
                  </div>
                  <div className="text-xs text-purple-200/75">
                    {selectedAddress?.full_address}, {selectedAddress?.city} – {selectedAddress?.pin_code}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1">
                  <div className="text-xs text-purple-200/60">Schedule</div>
                  <div className="font-semibold text-white">{preferredDate}</div>
                  <div className="text-xs font-mono text-purple-200/75">
                    {timeSlot}
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#30005F]/40 border border-[#7200E8]/45 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-purple-200/75">
                    Monthly Subscription Total
                  </div>
                  <div className="font-display text-3xl font-bold text-white">
                    ₹{Math.round(finalPrice)}
                    <span className="text-sm font-normal text-purple-200/70">
                      /month
                    </span>
                  </div>
                  {matchedOffer && (
                    <div className="text-xs text-emerald-300">
                      Includes {matchedOffer.code} discount
                    </div>
                  )}
                </div>

                <div className="flex items-start gap-2.5 max-w-sm text-xs text-purple-100/80">
                  <ShieldAlert className="w-4 h-4 text-[#E000F5] shrink-0 mt-0.5" />
                  <span>
                    {paymentGatewayEnabled
                      ? "Online payment gateway enabled."
                      : "Your booking will be created as Pending with payment unpaid until verified by SHINZO."}
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Step Navigation */}
        <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between gap-4">
          <button
            type="button"
            disabled={step === 0 || submitting}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-white/15 text-sm font-semibold text-purple-100 hover:bg-white/5 disabled:opacity-35"
          >
            <ArrowLeft className="w-4 h-4" />
            Previous
          </button>

          {step < WIZARD_STEPS.length - 1 ? (
            <button
              type="button"
              disabled={!canGoNext}
              onClick={() => setStep((s) => s + 1)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full shinzo-gradient shinzo-glow text-sm font-semibold text-white hover:brightness-110 disabled:opacity-40"
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={submitBooking}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full shinzo-gradient shinzo-glow text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              {submitting ? "Submitting Request..." : "Submit Service Request"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
