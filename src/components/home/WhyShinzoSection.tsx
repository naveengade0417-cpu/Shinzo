"use client";

import React from "react";
import { motion } from "framer-motion";
import { Droplets, Leaf, ShieldCheck, Zap, MapPinned } from "lucide-react";
import { RevealBlock } from "@/components/animations/MotionPrimitives";

const PILLARS = [
  {
    icon: Droplets,
    title: "Waterless Cleaning",
    desc: "High-lubricity eco solutions clean thoroughly without hoses, puddles, or wasted water in your parking area.",
  },
  {
    icon: Leaf,
    title: "Eco-Friendly & Safe",
    desc: "Biodegradable, non-toxic formulations safe for residential basements, pets, and urban water conservation.",
  },
  {
    icon: ShieldCheck,
    title: "Paint-Safe Products",
    desc: "Encapsulating polymers and fresh high-GSM microfiber prevent swirl marks, micro-scratches, and dulling.",
  },
  {
    icon: Zap,
    title: "Quick & Convenient",
    desc: "Book once, manage slots online, and let SHINZO maintain showroom polish while you focus on your day.",
  },
  {
    icon: MapPinned,
    title: "At Your Doorstep",
    desc: "Right inside your apartment or home parking bay — zero driving to queues or waiting rooms.",
  },
];

export function WhyShinzoSection() {
  return (
    <section className="py-24 sm:py-32 bg-[#FAF7FF] text-[#10051D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealBlock className="max-w-2xl mb-14">
          <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#7200E8] font-semibold">
            Why SHINZO?
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#10051D] mt-3">
            Built Around Modern Urban Vehicle Care
          </h2>
          <p className="text-[#30005F]/75 text-base sm:text-lg mt-4">
            Every detail — from product chemistry to cloth hygiene — is designed
            to protect your vehicle&apos;s finish and your time.
          </p>
        </RevealBlock>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
          {PILLARS.map((item, idx) => (
            <RevealBlock key={item.title} delay={idx * 0.07}>
              <motion.div
                whileHover={{ y: -5 }}
                className="h-full p-6 rounded-3xl bg-white border border-[#7200E8]/12 shadow-[0_12px_32px_rgba(48,0,95,0.06)] hover:shadow-[0_18px_42px_rgba(114,0,232,0.14)] transition flex flex-col justify-between"
              >
                <div>
                  <motion.div
                    whileHover={{ rotate: 6, scale: 1.06 }}
                    className="w-12 h-12 rounded-2xl shinzo-gradient flex items-center justify-center mb-5 shadow-md"
                  >
                    <item.icon className="w-6 h-6 text-white" />
                  </motion.div>
                  <h3 className="font-display text-lg font-bold text-[#10051D] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#30005F]/75 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
                <div className="mt-6 pt-3 border-t border-[#7200E8]/10 text-[11px] font-mono uppercase tracking-widest text-[#7200E8]">
                  0{idx + 1} · Pillar
                </div>
              </motion.div>
            </RevealBlock>
          ))}
        </div>
      </div>
    </section>
  );
}
