"use client";

import React from "react";
import { Quote, Info } from "lucide-react";
import { RevealBlock } from "@/components/animations/MotionPrimitives";

const DEMO_STORIES = [
  {
    persona: "Sample Apartment Resident · Sedan Owner",
    vehicle: "Car Care Plan (Demo Scenario)",
    quote:
      "Walking down to the basement every alternate morning to find zero commute dust on the windshield and alloys makes daily drives effortless.",
  },
  {
    persona: "Sample Daily Commuter · Motorcycle & Hatchback",
    vehicle: "Combo Plan (Demo Scenario)",
    quote:
      "Having both my motorcycle and car cared for under one monthly schedule—without wasting water on the apartment floor—keeps everything neat.",
  },
  {
    persona: "Sample Weekend Driver · SUV Owner",
    vehicle: "Car Care Plan (Demo Scenario)",
    quote:
      "Being able to skip a slot when travelling and reschedule online instead of coordinating on phone calls is how auto care should work.",
  },
];

export function TestimonialsSection() {
  return (
    <section className="py-24 bg-[#10051D] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#E000F5]">
              Experience Preview
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-3">
              Designed for Everyday Vehicle Owners
            </h2>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-950/60 border border-[#7200E8]/45 text-xs text-purple-200">
            <Info className="w-4 h-4 text-[#E000F5] shrink-0" />
            <span>
              Demo Preview Content — Verified customer reviews will publish here post-launch
            </span>
          </div>
        </RevealBlock>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {DEMO_STORIES.map((item, idx) => (
            <RevealBlock key={idx} delay={idx * 0.08}>
              <div className="h-full p-7 rounded-3xl bg-white/[0.03] border border-white/10 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Quote className="w-6 h-6 text-[#E000F5]" />
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-white/10 text-purple-200">
                      Sample Demo
                    </span>
                  </div>
                  <p className="text-sm sm:text-base text-purple-100/85 leading-relaxed">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>
                <div className="pt-4 border-t border-white/10">
                  <div className="text-sm font-semibold text-white">
                    {item.persona}
                  </div>
                  <div className="text-xs font-mono text-purple-200/65 mt-0.5">
                    {item.vehicle}
                  </div>
                </div>
              </div>
            </RevealBlock>
          ))}
        </div>
      </div>
    </section>
  );
}
