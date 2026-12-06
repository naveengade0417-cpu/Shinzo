"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { RevealBlock } from "@/components/animations/MotionPrimitives";
import type { SubscriptionPlan } from "@/types";

function getCtaText(plan: SubscriptionPlan): string {
  if (plan.vehicle_category === "car") return "Subscribe to Car Care";
  if (plan.vehicle_category === "bike") return "Subscribe to Bike Care";
  return "Get Combo Plan";
}

function getServiceParam(plan: SubscriptionPlan): string {
  if (plan.vehicle_category === "car") return "car_care";
  if (plan.vehicle_category === "bike") return "bike_care";
  return "combo";
}

export function PricingSection({
  plans,
  comboSavingsAmount,
}: {
  plans: SubscriptionPlan[];
  comboSavingsAmount: number;
}) {
  return (
    <section
      id="plans"
      className="py-24 sm:py-32 bg-[#10051D] relative overflow-hidden"
    >
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[780px] h-[340px] bg-[#7200E8]/20 blur-[150px] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealBlock className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#E000F5]">
            Subscription Plans
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white mt-3">
            Simple Monthly Plans. Zero Hassle.
          </h2>
          <p className="text-purple-100/75 text-base sm:text-lg mt-4">
            Consistent doorstep care 3 times a week (12 cleanings/month). All
            plans include flexible skip and reschedule support.
          </p>
        </RevealBlock>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {plans.map((plan, idx) => {
            const featured = plan.is_featured || plan.vehicle_category === "combo";
            const savingsText =
              plan.savings_label ||
              (plan.vehicle_category === "combo" && comboSavingsAmount > 0
                ? `Save ₹${comboSavingsAmount}/month`
                : null);

            return (
              <RevealBlock key={plan.id} delay={idx * 0.09} className="flex">
                <motion.div
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.25 }}
                  className={`relative flex flex-col justify-between w-full rounded-3xl p-7 sm:p-8 border transition ${
                    featured
                      ? "bg-gradient-to-b from-[#30005F]/90 to-[#140724] border-[#E000F5]/60 shinzo-glow"
                      : "bg-white/[0.03] border-white/12 hover:border-[#7200E8]/60"
                  }`}
                >
                  {featured && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 px-4 py-1 rounded-full shinzo-gradient text-xs font-semibold tracking-wider uppercase text-white shadow-lg">
                      <Sparkles className="w-3.5 h-3.5" />
                      Best Value · Car + Bike
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h3 className="font-display text-xl font-bold tracking-wide text-white">
                        {plan.name}
                      </h3>
                      {savingsText && (
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#E000F5]/20 border border-[#E000F5]/40 text-purple-100">
                          {savingsText}
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-purple-100/70 min-h-[42px]">
                      {plan.description}
                    </p>

                    <div className="mt-6 pb-6 border-b border-white/10">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-display text-4xl sm:text-5xl font-bold text-white">
                          ₹{Math.round(plan.monthly_price)}
                        </span>
                        <span className="text-sm text-purple-200/70">
                          /month
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-purple-200/80 font-mono">
                        <span>{plan.frequency_label}</span>
                        <span>·</span>
                        <span>{plan.cleanings_per_month} cleanings/month</span>
                        <span>·</span>
                        <span className="text-[#E000F5] font-semibold">
                          Approx. ₹{plan.per_visit_price.toFixed(1)}/visit
                        </span>
                      </div>
                    </div>

                    <ul className="mt-6 space-y-3">
                      {plan.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2.5 text-sm text-purple-100/90"
                        >
                          <span className="w-5 h-5 rounded-full bg-[#7200E8]/35 border border-[#7200E8]/60 flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="w-3 h-3 text-[#E000F5]" />
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 pt-2">
                    <Link
                      href={`/book?plan=${plan.slug}&service=${getServiceParam(plan)}`}
                      className={`w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full font-semibold text-sm transition ${
                        featured
                          ? "shinzo-gradient shinzo-glow text-white hover:brightness-110"
                          : "bg-white/10 hover:bg-[#7200E8] text-white border border-white/15"
                      }`}
                    >
                      {getCtaText(plan)}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </motion.div>
              </RevealBlock>
            );
          })}
        </div>

        {/* Clean Plan Comparison Matrix */}
        <RevealBlock delay={0.2} className="mt-14">
          <div className="rounded-3xl bg-white/[0.03] border border-white/10 p-6 sm:p-8 overflow-x-auto">
            <h3 className="font-display text-lg font-semibold text-white mb-4">
              Included Services Comparison
            </h3>
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-purple-200/70 font-mono text-xs uppercase">
                  <th className="py-3 pr-4">Feature</th>
                  {plans.map((p) => (
                    <th key={p.id} className="py-3 px-4">
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-purple-100/85">
                <tr>
                  <td className="py-3 pr-4 font-medium">Exterior dry cleaning</td>
                  {plans.map((p) => (
                    <td key={p.id} className="py-3 px-4 text-[#E000F5]">Included</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium">Glass & mirror care</td>
                  {plans.map((p) => (
                    <td key={p.id} className="py-3 px-4 text-[#E000F5]">Included</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium">Wheel & alloy wipe</td>
                  {plans.map((p) => (
                    <td key={p.id} className="py-3 px-4">
                      {p.vehicle_category === "bike" ? "Rim wipe" : "Full wheel care"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium">Chain area wipe & glossy tank</td>
                  {plans.map((p) => (
                    <td key={p.id} className="py-3 px-4">
                      {p.vehicle_category === "car" ? "—" : "Included"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium">Skip & reschedule flexibility</td>
                  {plans.map((p) => (
                    <td key={p.id} className="py-3 px-4 text-emerald-300">Included</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </RevealBlock>
      </div>
    </section>
  );
}
