"use client";

import React from "react";
import Link from "next/link";
import { CalendarX2, CalendarSync, Tag, ArrowRight } from "lucide-react";
import { RevealBlock } from "@/components/animations/MotionPrimitives";
import type { Offer } from "@/types";

export function FlexibleOffersSection({ offers }: { offers: Offer[] }) {
  return (
    <section className="py-24 bg-[#140724] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 space-y-6">
            <RevealBlock>
              <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#E000F5]">
                Flexible Subscriptions
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-3">
                Plans That Adapt When Your Week Changes
              </h2>
              <p className="text-purple-100/75 mt-4 leading-relaxed">
                No rigid lock-ins. Manage your monthly doorstep schedule from
                your customer dashboard with transparent skip and reschedule
                options.
              </p>
            </RevealBlock>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <RevealBlock delay={0.08}>
                <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2.5 h-full">
                  <CalendarX2 className="w-6 h-6 text-[#E000F5]" />
                  <h3 className="font-display font-semibold text-white">
                    Skip a Service
                  </h3>
                  <p className="text-xs sm:text-sm text-purple-100/70 leading-relaxed">
                    Travelling or parked elsewhere? Request a skip before your
                    scheduled window so our crew knows in advance.
                  </p>
                </div>
              </RevealBlock>
              <RevealBlock delay={0.14}>
                <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2.5 h-full">
                  <CalendarSync className="w-6 h-6 text-[#E000F5]" />
                  <h3 className="font-display font-semibold text-white">
                    Reschedule Easily
                  </h3>
                  <p className="text-xs sm:text-sm text-purple-100/70 leading-relaxed">
                    Pick a new date or morning/evening time slot right from your
                    dashboard; our ops team confirms promptly.
                  </p>
                </div>
              </RevealBlock>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <RevealBlock delay={0.1}>
              <div className="p-6 sm:p-8 rounded-3xl bg-[#10051D] border border-white/12 space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 text-sm font-semibold text-white">
                    <Tag className="w-4 h-4 text-[#E000F5]" />
                    Active Introductory & Combo Offers
                  </div>
                  <span className="text-[11px] font-mono text-purple-200/60 uppercase">
                    Admin Configurable
                  </span>
                </div>

                {offers.length === 0 ? (
                  <p className="text-sm text-purple-200/70">
                    Standard monthly subscription rates currently apply. Check
                    back soon for seasonal offers.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {offers.map((offer) => (
                      <div
                        key={offer.id}
                        className="p-4 rounded-2xl bg-white/[0.04] border border-[#7200E8]/35 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display font-semibold text-white">
                            {offer.title}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-[#7200E8]/45 border border-[#E000F5]/45 text-white">
                            {offer.code}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-purple-100/80">
                          {offer.description}
                        </p>
                        {offer.conditions && (
                          <p className="text-[11px] text-purple-200/60">
                            Conditions: {offer.conditions}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <Link
                  href="/book"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#E000F5] hover:text-white transition"
                >
                  Apply an offer during booking
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </RevealBlock>
          </div>
        </div>
      </div>
    </section>
  );
}
