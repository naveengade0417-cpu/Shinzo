"use client";

import React from "react";
import Image from "next/image";
import { CheckCircle2, Leaf, CalendarCheck, Home, Shield, Clock } from "lucide-react";
import { RevealBlock } from "@/components/animations/MotionPrimitives";

const BENEFITS = [
  {
    icon: Home,
    title: "Cleaning at your doorstep",
    desc: "Our trained specialists service your vehicle right in your home or apartment parking slot.",
  },
  {
    icon: CheckCircle2,
    title: "Consistent maintenance",
    desc: "Scheduled 3x-weekly visits keep dust, bird droppings, and haze from bonding to your paint.",
  },
  {
    icon: Leaf,
    title: "Eco-friendly & waterless",
    desc: "Save hundreds of litres of water every month with high-lubricity polymer mist.",
  },
  {
    icon: Shield,
    title: "Paint-safe products",
    desc: "Zero harsh detergents or dirty rag wipes — dedicated plush microfibers protect your clear coat.",
  },
  {
    icon: Clock,
    title: "No trips to a car wash",
    desc: "Skip weekend queues, fuel burn, and drop-off delays altogether.",
  },
  {
    icon: CalendarCheck,
    title: "Flexible scheduling",
    desc: "Out of town or busy? Skip or reschedule any upcoming cleaning in seconds.",
  },
];

export function WhatIsShinzoSection() {
  return (
    <section className="py-24 sm:py-32 bg-[#10051D] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-5 space-y-6">
            <RevealBlock>
              <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#E000F5]">
                What Is SHINZO?
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white mt-3 leading-[1.1]">
                Your Car Deserves More Than an Occasional Wash.
              </h2>
              <p className="text-purple-100/75 text-base sm:text-lg leading-relaxed mt-5">
                Waiting weeks for a traditional wash lets road grime, tree sap,
                and hard-water spots dull your vehicle&apos;s finish. SHINZO is a
                modern doorstep auto-care subscription built for effortless,
                affordable, consistent upkeep — without leaving your building.
              </p>
            </RevealBlock>

            <RevealBlock delay={0.12}>
              <div className="relative aspect-[4/3] rounded-3xl overflow-hidden border border-white/15 shadow-2xl">
                <Image
                  src="/images/hero-luxury.jpg"
                  alt="Dark luxury vehicle front profile in low-key lighting"
                  fill
                  sizes="(max-width: 1024px) 100vw, 480px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#10051D] via-transparent to-[#7200E8]/20" />
                <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-mono uppercase tracking-wider text-[#E000F5]">
                      Subscription Care
                    </div>
                    <div className="font-display font-semibold text-white text-lg">
                      Consistent · Affordable · Doorstep
                    </div>
                  </div>
                </div>
              </div>
            </RevealBlock>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {BENEFITS.map((item, idx) => (
              <RevealBlock key={item.title} delay={0.05 * idx}>
                <div className="h-full p-6 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-[#7200E8]/60 hover:bg-white/[0.05] transition group">
                  <div className="w-11 h-11 rounded-xl shinzo-gradient flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                    <item.icon className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-purple-100/70 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </RevealBlock>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
