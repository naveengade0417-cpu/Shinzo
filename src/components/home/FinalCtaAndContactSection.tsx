"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Phone,
  MessageCircle,
  Send,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { RevealBlock } from "@/components/animations/MotionPrimitives";
import type { SiteConfig } from "@/types";

export function FinalCtaAndContactSection({ config }: { config: SiteConfig }) {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    vehicleType: "car",
    city: config.service_coverage.cities[0] || "Bengaluru",
    source: "booking_enquiry" as "contact_form" | "booking_enquiry",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Unable to send enquiry");
      }
      setSubmittedId(json.data.enquiry.id);
      setForm((prev) => ({ ...prev, name: "", phone: "", email: "", message: "" }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit enquiry");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="contact"
      className="relative py-24 sm:py-32 bg-[#10051D] overflow-hidden"
    >
      {/* Dramatic backdrop */}
      <div className="absolute inset-0 pointer-events-none">
        <Image
          src="/images/cta-car.jpg"
          alt="Luxury dark vehicle in spotlight"
          fill
          sizes="100vw"
          className="object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#10051D] via-[#10051D]/85 to-[#0B0315]" />
        <div className="absolute top-1/3 left-1/4 w-[480px] h-[480px] rounded-full bg-[#7200E8]/25 blur-[150px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Section 11 Final CTA Banner */}
        <RevealBlock className="text-center max-w-3xl mx-auto space-y-6">
          <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#E000F5]">
            Shine Wherever You Go
          </span>
          <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.08]">
            Ready to Give Your Vehicle the{" "}
            <span className="shinzo-text-gradient">SHINZO Shine?</span>
          </h2>
          <p className="text-purple-100/80 text-base sm:text-lg max-w-xl mx-auto">
            Choose a monthly plan, schedule your first doorstep visit, or talk
            directly with our team.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              href="/#plans"
              className="inline-flex items-center gap-2 px-7 py-4 rounded-full shinzo-gradient shinzo-glow font-semibold text-white hover:brightness-110 transition"
            >
              Subscribe Now
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/book"
              className="inline-flex items-center gap-2 px-7 py-4 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 font-semibold text-white transition"
            >
              Book a Service
            </Link>
            <a
              href="#enquiry-form"
              className="inline-flex items-center gap-2 px-7 py-4 rounded-full border border-[#E000F5]/40 bg-[#30005F]/40 hover:bg-[#30005F]/70 font-semibold text-white transition"
            >
              Contact Us
            </a>
          </div>
        </RevealBlock>

        {/* Contact & Lead Generation Block */}
        <div
          id="enquiry-form"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          <RevealBlock className="lg:col-span-5 space-y-5">
            <div className="p-7 rounded-3xl shinzo-glass space-y-6">
              <div>
                <span className="text-xs font-mono uppercase tracking-widest text-[#E000F5]">
                  Direct Concierge
                </span>
                <h3 className="font-display text-2xl font-bold text-white mt-2">
                  Call or Message SHINZO
                </h3>
                <p className="text-sm text-purple-100/75 mt-2">
                  Questions about apartment society onboarding, multi-vehicle
                  pricing, or your locality? Reach our booking desk directly.
                </p>
              </div>

              <div className="space-y-3">
                <a
                  href={`tel:${config.contact.phone}`}
                  className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-[#E000F5]/60 transition group"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl shinzo-gradient flex items-center justify-center">
                      <Phone className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <div className="text-xs text-purple-200/70">
                        Booking & Enquiry Number
                      </div>
                      <div className="font-mono text-lg font-bold text-white">
                        {config.contact.phone_display}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-purple-200 group-hover:translate-x-1 transition-transform" />
                </a>

                <a
                  href={`https://wa.me/${config.contact.whatsapp}?text=${encodeURIComponent(
                    "Hi SHINZO! I want to enquire about doorstep vehicle cleaning."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/25 hover:border-emerald-400/60 transition group"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center">
                      <MessageCircle className="w-5 h-5 text-emerald-300" />
                    </div>
                    <div>
                      <div className="text-xs text-emerald-200/80">
                        Instant Chat
                      </div>
                      <div className="font-semibold text-white">
                        WhatsApp SHINZO Team
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-emerald-300 group-hover:translate-x-1 transition-transform" />
                </a>
              </div>

              <div className="pt-3 border-t border-white/10 text-xs text-purple-200/70">
                Active service coverage:{" "}
                <span className="text-white font-medium">
                  {config.service_coverage.cities.join(", ")}
                </span>
                . {config.service_coverage.expansion_note}
              </div>
            </div>
          </RevealBlock>

          <RevealBlock delay={0.1} className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="p-7 sm:p-8 rounded-3xl shinzo-glass space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-2xl font-bold text-white">
                    Send a Contact or Booking Enquiry
                  </h3>
                  <p className="text-xs sm:text-sm text-purple-200/70 mt-1">
                    Enquiries are saved directly to our operations console for
                    callback.
                  </p>
                </div>
                <div className="inline-flex rounded-full bg-white/5 p-1 border border-white/10 text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({ ...p, source: "booking_enquiry" }))
                    }
                    className={`px-3 py-1.5 rounded-full transition ${
                      form.source === "booking_enquiry"
                        ? "shinzo-gradient text-white font-semibold"
                        : "text-purple-200/75"
                    }`}
                  >
                    Booking Enquiry
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({ ...p, source: "contact_form" }))
                    }
                    className={`px-3 py-1.5 rounded-full transition ${
                      form.source === "contact_form"
                        ? "shinzo-gradient text-white font-semibold"
                        : "text-purple-200/75"
                    }`}
                  >
                    General Contact
                  </button>
                </div>
              </div>

              {submittedId && (
                <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 flex items-center gap-3 text-sm text-emerald-100">
                  <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
                  <span>
                    Thank you! Your enquiry has been recorded (Ref:{" "}
                    <span className="font-mono">{submittedId.slice(0, 8)}</span>
                    ). Our team will contact you shortly.
                  </span>
                </div>
              )}

              {error && (
                <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-sm text-rose-200">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-purple-200 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="Your name"
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-purple-200/40 focus:outline-none focus:border-[#E000F5]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-purple-200 mb-1.5">
                    Mobile Number *
                  </label>
                  <input
                    required
                    type="tel"
                    value={form.phone}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, phone: e.target.value }))
                    }
                    placeholder="e.g. 9876543210"
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-purple-200/40 focus:outline-none focus:border-[#E000F5]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-purple-200 mb-1.5">
                    Email (optional)
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, email: e.target.value }))
                    }
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-purple-200/40 focus:outline-none focus:border-[#E000F5]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-purple-200 mb-1.5">
                    Vehicle Type
                  </label>
                  <select
                    value={form.vehicleType}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, vehicleType: e.target.value }))
                    }
                    className="w-full px-4 py-3 rounded-xl bg-[#1A0A2E] border border-white/15 text-white focus:outline-none focus:border-[#E000F5]"
                  >
                    <option value="car">Car</option>
                    <option value="bike">Bike</option>
                    <option value="combo">Car + Bike (Combo)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-purple-200 mb-1.5">
                    City / Locality
                  </label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, city: e.target.value }))
                    }
                    placeholder="City"
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-purple-200/40 focus:outline-none focus:border-[#E000F5]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-purple-200 mb-1.5">
                  Message *
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.message}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, message: e.target.value }))
                  }
                  placeholder="Tell us your apartment/locality or preferred morning/evening slot..."
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-purple-200/40 focus:outline-none focus:border-[#E000F5]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full shinzo-gradient shinzo-glow font-semibold text-white hover:brightness-110 transition disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                {submitting ? "Sending..." : "Submit Enquiry"}
              </button>
            </form>
          </RevealBlock>
        </div>
      </div>
    </section>
  );
}
