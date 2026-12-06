"use client";

import React, { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowRight, Sparkles, ShieldCheck, CalendarClock } from "lucide-react";
import { ShinzoIconMark } from "@/components/brand/ShinzoLogo";

export function HeroSection({ cities }: { cities: string[] }) {
  const heroRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.2]);

  return (
    <section
      ref={heroRef}
      className="relative min-h-screen flex items-center pt-28 pb-20 overflow-hidden bg-[#10051D]"
    >
      {/* Parallax automotive backdrop */}
      <motion.div
        style={reduced ? undefined : { y: bgY }}
        className="absolute inset-0 pointer-events-none"
      >
        <Image
          src="/images/cta-car.jpg"
          alt="Luxury dark sports car under dramatic studio beams"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-50 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#10051D]/85 via-[#10051D]/45 to-[#10051D]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#10051D] via-[#30005F]/40 to-transparent" />
      </motion.div>

      {/* Ambient purple/magenta studio glows & light streaks */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-24 -left-24 w-[520px] h-[520px] rounded-full bg-[#7200E8]/28 blur-[130px]" />
        <div className="absolute bottom-0 right-0 w-[460px] h-[460px] rounded-full bg-[#E000F5]/20 blur-[140px]" />
        <div
          className="light-streak absolute top-[24%] left-0 w-[520px] h-[2px] bg-gradient-to-r from-transparent via-[#E000F5] to-transparent blur-[1px]"
          style={{ animationDelay: "0s" }}
        />
        <div
          className="light-streak absolute top-[58%] left-0 w-[420px] h-[1.5px] bg-gradient-to-r from-transparent via-[#7200E8] to-transparent blur-[1px]"
          style={{ animationDelay: "3.5s" }}
        />
      </div>

      <motion.div
        style={reduced ? undefined : { opacity: contentOpacity }}
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-8 space-y-7">
            <motion.div
              initial={reduced ? undefined : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-3 px-4 py-2 rounded-full shinzo-glass"
            >
              <ShinzoIconMark size={24} />
              <span className="text-xs sm:text-sm font-semibold tracking-[0.22em] uppercase text-purple-100">
                SHINZO · Doorstep Auto Cleaning
              </span>
            </motion.div>

            <motion.h1
              initial={reduced ? undefined : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.08 }}
              className="font-display text-4xl sm:text-6xl lg:text-[4.25rem] font-bold tracking-tight leading-[1.05]"
            >
              Your Vehicle.{" "}
              <span className="shinzo-text-gradient">Our Care.</span>
              <br />
              Right at Your Doorstep.
            </motion.h1>

            <motion.p
              initial={reduced ? undefined : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.16 }}
              className="text-lg sm:text-xl text-purple-100/80 max-w-2xl leading-relaxed"
            >
              Premium doorstep car and bike cleaning services designed around
              your schedule. Waterless, paint-safe maintenance in your own
              parking bay — <span className="text-white font-medium">Shine Wherever You Go.</span>
            </motion.p>

            <motion.div
              initial={reduced ? undefined : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.24 }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2"
            >
              <Link
                href="/#plans"
                className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full shinzo-gradient shinzo-glow font-semibold text-white text-base hover:brightness-110 transition active:scale-[0.98]"
              >
                Explore Plans
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/book"
                className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 backdrop-blur-md font-semibold text-white text-base transition"
              >
                Book Your First Cleaning
              </Link>
            </motion.div>

            <motion.div
              initial={reduced ? undefined : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.36 }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 max-w-2xl"
            >
              {[
                {
                  icon: Sparkles,
                  title: "Waterless Shine",
                  sub: "Paint-safe eco formula",
                },
                {
                  icon: CalendarClock,
                  title: "3x Weekly Visits",
                  sub: "12 cleanings every month",
                },
                {
                  icon: ShieldCheck,
                  title: "Active Communities",
                  sub: cities.join(" · "),
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/[0.04] border border-white/10"
                >
                  <item.icon className="w-5 h-5 text-[#E000F5] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-semibold text-white">
                      {item.title}
                    </div>
                    <div className="text-xs text-purple-200/70">{item.sub}</div>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Floating SHINZO Brand Showcase Card on large screens */}
          <motion.div
            initial={reduced ? undefined : { opacity: 0, scale: 0.94 }}
            animate={
              reduced
                ? { opacity: 1 }
                : {
                    opacity: 1,
                    scale: 1,
                    y: [0, -10, 0],
                  }
            }
            transition={{
              opacity: { duration: 0.8, delay: 0.25 },
              scale: { duration: 0.8, delay: 0.25 },
              y: { repeat: Infinity, duration: 5.5, ease: "easeInOut" },
            }}
            className="hidden lg:block lg:col-span-4"
          >
            <div className="p-7 rounded-3xl shinzo-glass shinzo-glow space-y-6">
              <div className="flex items-center justify-between">
                <ShinzoIconMark size={54} />
                <span className="px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider bg-[#7200E8]/35 border border-[#E000F5]/40 text-purple-100">
                  Doorstep Care
                </span>
              </div>
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-[0.22em] text-purple-200/70">
                  Signature Promise
                </p>
                <h2 className="font-display text-2xl font-bold text-white">
                  Shine Wherever You Go.
                </h2>
                <p className="text-sm text-purple-100/75 leading-relaxed">
                  Wake up to a spotless car or bike without stepping out or
                  wasting water. Consistent care, 12 times a month.
                </p>
              </div>
              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-purple-200/80">
                <span>Plans starting at</span>
                <span className="font-display text-lg font-bold text-white">
                  ₹299<span className="text-xs font-normal text-purple-200/60">/mo</span>
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
