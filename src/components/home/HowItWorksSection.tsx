"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { UserPlus, Layers, CarFront, CalendarCheck2 } from "lucide-react";
import { RevealBlock } from "@/components/animations/MotionPrimitives";

const STEPS = [
  {
    step: "01",
    icon: UserPlus,
    title: "Create your SHINZO account",
    desc: "Sign up with your name, email, and mobile number in under 60 seconds.",
  },
  {
    step: "02",
    icon: Layers,
    title: "Choose your car or bike subscription",
    desc: "Pick Car Care, Bike Care, or the Combo Plan for bundled savings.",
  },
  {
    step: "03",
    icon: CarFront,
    title: "Add your vehicle & service address",
    desc: "Save your vehicle details, apartment bay, landmark, and gate instructions.",
  },
  {
    step: "04",
    icon: CalendarCheck2,
    title: "Schedule & enjoy doorstep care",
    desc: "Select a preferred date and time slot, and track your service status live.",
  },
];

export function HowItWorksSection() {
  const reduced = useReducedMotion();

  return (
    <section
      id="how-it-works"
      className="py-24 sm:py-32 bg-[#10051D] border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealBlock className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#E000F5]">
            How It Works
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white mt-3">
            Four Simple Steps to Effortless Shine
          </h2>
        </RevealBlock>

        {/* Desktop horizontal timeline */}
        <div className="relative">
          <div className="hidden lg:block absolute top-11 left-[10%] right-[10%] h-[2px] bg-white/10 overflow-hidden">
            <motion.div
              initial={reduced ? { scaleX: 1 } : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              className="w-full h-full origin-left shinzo-gradient"
            />
          </div>

          {/* Mobile vertical connector */}
          <div className="lg:hidden absolute top-6 bottom-6 left-6 w-[2px] bg-gradient-to-b from-[#7200E8] via-[#E000F5] to-transparent" />

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 relative z-10">
            {STEPS.map((item, idx) => (
              <RevealBlock key={item.step} delay={idx * 0.1}>
                <div className="flex lg:flex-col items-start lg:items-center lg:text-center gap-5 lg:gap-4 pl-2 lg:pl-0">
                  <div className="relative shrink-0">
                    <div className="w-12 h-12 lg:w-20 lg:h-20 rounded-2xl lg:rounded-3xl bg-[#1C0A33] border border-[#E000F5]/40 flex items-center justify-center shinzo-glow">
                      <item.icon className="w-5 h-5 lg:w-8 lg:h-8 text-white" />
                    </div>
                    <span className="absolute -top-2 -right-2 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold shinzo-gradient text-white">
                      {item.step}
                    </span>
                  </div>

                  <div className="pt-1 lg:pt-2 space-y-2">
                    <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="text-sm text-purple-100/70 leading-relaxed max-w-xs">
                      {item.desc}
                    </p>
                  </div>
                </div>
              </RevealBlock>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
