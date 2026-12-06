"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "framer-motion";
import { Sparkles, Droplets, Wind, ShieldCheck } from "lucide-react";

const STAGES = [
  {
    id: 1,
    range: [0, 0.14],
    label: "01 · Arrival",
    title: "Daily Road Dust & Grime",
    desc: "City commutes leave fine particulate dust, exhaust film, and haze dulling your paintwork.",
  },
  {
    id: 2,
    range: [0.14, 0.3],
    label: "02 · Waterless Mist",
    title: "Polymer Mist Encapsulation",
    desc: "Eco-friendly lubricants lift and suspend abrasive dirt particles safely off the clear coat.",
  },
  {
    id: 3,
    range: [0.3, 0.46],
    label: "03 · Precision Prep",
    title: "Paint-Safe Activation",
    desc: "Active polymers cushion every speck of grime before a single fiber touches your vehicle.",
  },
  {
    id: 4,
    range: [0.46, 0.68],
    label: "04 · Microfiber Wipe",
    title: "Plush Microfiber Glide",
    desc: "Clean, high-GSM microfiber sweeps across body panels in one-way linear strokes.",
  },
  {
    id: 5,
    range: [0.68, 0.82],
    label: "05 · Residue Lift",
    title: "Zero Streaks, Zero Scratches",
    desc: "Encapsulated dust and mist vanish cleanly without runoff or wasted litres of water.",
  },
  {
    id: 6,
    range: [0.82, 0.92],
    label: "06 · Gloss Buff",
    title: "Showroom Depth & Reflection",
    desc: "Secondary buffing awakens deep obsidian clarity across paint, glass, and alloys.",
  },
  {
    id: 7,
    range: [0.92, 1.01],
    label: "07 · SHINZO Finish",
    title: "Sparkling, Doorstep-Ready Shine",
    desc: "Your vehicle gleams in its parking bay — protected, spotless, and ready to drive.",
  },
];

export function VehicleCleaningStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (prefersReduced) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: triggerRef.current,
        start: "top top",
        end: "+=2200",
        scrub: 0.8,
        pin: true,
        anticipatePin: 1,
        onUpdate: (self) => {
          setProgress(self.progress);
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  const p = prefersReduced && progress === 0 ? 0.92 : progress;

  // Derive continuous visual parameters from scroll progress [0..1]
  const carEntry = Math.min(1, p / 0.14); // 0 -> 1
  const carTranslateX = (1 - carEntry) * -90;

  const dropletOpacity =
    p < 0.12
      ? 0
      : p < 0.3
      ? (p - 0.12) / 0.18
      : p > 0.85
      ? Math.max(0, 1 - (p - 0.85) / 0.15)
      : 1;

  // Wipe sweep travels from -5% to 108% between progress 0.42 and 0.84
  const wipeNorm = Math.max(0, Math.min(1, (p - 0.42) / 0.42));
  const wipePercent = wipeNorm * 108;
  const clipLeft = Math.min(100, Math.max(0, wipePercent));
  const clothActive = p >= 0.4 && p <= 0.86;
  const clothBobY = Math.sin(wipeNorm * Math.PI * 10) * 14;

  const sparkleIntensity = Math.max(0, Math.min(1, (p - 0.78) / 0.2));

  const activeStage =
    STAGES.find((s) => p >= s.range[0] && p < s.range[1]) ||
    STAGES[STAGES.length - 1];

  return (
    <section
      id="transformation"
      ref={sectionRef}
      className="relative bg-[#10051D] text-white border-y border-white/10"
    >
      <div
        ref={triggerRef}
        className="min-h-screen flex flex-col justify-center py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
      >
        {/* Top narrative header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.25em] text-[#E000F5] mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Scroll-Driven Cleaning Story
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
              From Road Dust to Mirror Finish
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-purple-200">
              {activeStage.label}
            </span>
            <span className="text-xs font-mono text-purple-300/70">
              {Math.round(p * 100)}%
            </span>
          </div>
        </div>

        {/* Main Studio Transformation Stage */}
        <div className="relative w-full aspect-[16/9] max-h-[520px] rounded-3xl overflow-hidden border border-white/15 bg-[#090212] shadow-[0_24px_80px_rgba(114,0,232,0.28)]">
          {/* Subtle studio floor & purple rim glow */}
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-300"
            style={{
              background: `radial-gradient(ellipse at 50% 62%, rgba(114,0,232,${
                0.15 + sparkleIntensity * 0.28
              }) 0%, rgba(16,5,29,0.95) 75%)`,
            }}
          />

          {/* Vehicle container with entry glide */}
          <div
            className="relative w-full h-full"
            style={{
              transform: `translate3d(${carTranslateX}px, 0, 0)`,
              transition: prefersReduced ? "transform 0.3s ease" : undefined,
            }}
          >
            {/* CLEAN CAR BASE LAYER (revealed as wipe progresses) */}
            <div className="absolute inset-0">
              <Image
                src="/images/car-side-clean.jpg"
                alt="Clean glossy vehicle after SHINZO waterless detailing"
                fill
                sizes="(max-width: 1280px) 100vw, 1200px"
                className="object-contain object-center"
                style={{
                  filter: `brightness(${1 + sparkleIntensity * 0.14}) contrast(${
                    1.05 + sparkleIntensity * 0.08
                  })`,
                }}
              />
              {/* Subtle purple gloss sheen on clean side */}
              <div
                className="absolute inset-0 mix-blend-screen pointer-events-none"
                style={{
                  background:
                    "linear-gradient(115deg, rgba(114,0,232,0.16) 0%, rgba(224,0,245,0.12) 48%, transparent 75%)",
                  opacity: 0.4 + sparkleIntensity * 0.6,
                }}
              />
            </div>

            {/* DIRTY CAR OVERLAY LAYER (clipped away from left as cloth wipes across) */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                clipPath: `inset(0 0 0 ${clipLeft}%)`,
              }}
            >
              <Image
                src="/images/car-side-clean.jpg"
                alt="Vehicle with road dust before SHINZO cleaning"
                fill
                sizes="(max-width: 1280px) 100vw, 1200px"
                className="object-contain object-center"
                style={{
                  filter: "sepia(0.45) brightness(0.66) saturate(0.75) contrast(0.92)",
                }}
              />
              {/* Layered road dust & grime texture */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "radial-gradient(circle at 28% 68%, rgba(120,92,62,0.45) 0%, transparent 32%), radial-gradient(circle at 64% 66%, rgba(110,85,58,0.48) 0%, transparent 35%), linear-gradient(180deg, rgba(48,36,24,0.12) 30%, rgba(92,70,48,0.52) 78%, rgba(30,22,16,0.35) 100%)",
                }}
              />

              {/* Dust particles */}
              <svg
                className="absolute inset-0 w-full h-full opacity-75"
                viewBox="0 0 1000 560"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {[
                  [220, 340, 2.5],
                  [275, 365, 3],
                  [340, 310, 2],
                  [410, 375, 3.2],
                  [480, 330, 2.2],
                  [530, 368, 2.8],
                  [610, 345, 2.4],
                  [680, 372, 3.1],
                  [745, 332, 2.3],
                  [790, 360, 2.7],
                  [310, 275, 1.8],
                  [565, 265, 2],
                  [640, 285, 1.9],
                ].map(([cx, cy, r], i) => (
                  <circle
                    key={i}
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill="#D4B483"
                    opacity={0.7}
                  />
                ))}
              </svg>

              {/* Waterless eco-mist & droplets layer */}
              <div
                className="absolute inset-0 transition-opacity duration-200"
                style={{ opacity: dropletOpacity }}
              >
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(ellipse at 50% 52%, rgba(224,0,245,0.16) 0%, rgba(114,0,232,0.12) 45%, transparent 72%)",
                  }}
                />
                <svg
                  className="absolute inset-0 w-full h-full"
                  viewBox="0 0 1000 560"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  {[
                    [260, 290, 4],
                    [305, 320, 5],
                    [360, 260, 3.5],
                    [425, 310, 4.5],
                    [470, 250, 3],
                    [515, 295, 5.2],
                    [585, 265, 4],
                    [635, 315, 4.8],
                    [705, 285, 3.8],
                    [760, 325, 4.5],
                    [445, 345, 3.5],
                    [555, 340, 4.2],
                  ].map(([cx, cy, r], i) => (
                    <g key={i}>
                      <circle
                        cx={cx}
                        cy={cy}
                        r={r}
                        fill="rgba(233, 213, 255, 0.55)"
                        stroke="rgba(255,255,255,0.8)"
                        strokeWidth="1"
                      />
                      <circle
                        cx={cx - r * 0.3}
                        cy={cy - r * 0.3}
                        r={r * 0.28}
                        fill="#FFFFFF"
                      />
                    </g>
                  ))}
                </svg>
              </div>
            </div>

            {/* SHINZO ACTIVE SCAN / WIPE BEAM + MICROFIBER CLOTH */}
            {clothActive && (
              <div
                className="absolute top-0 bottom-0 z-20 pointer-events-none"
                style={{
                  left: `${clipLeft}%`,
                  transform: "translateX(-50%)",
                }}
              >
                {/* Vertical laser polish line */}
                <div className="w-[3px] h-full bg-gradient-to-b from-transparent via-[#E000F5] to-transparent shadow-[0_0_24px_#E000F5]" />
                {/* Plush purple microfiber cloth illustration */}
                <div
                  className="absolute top-1/2 left-1/2 -translate-x-1/2"
                  style={{
                    transform: `translate(-50%, calc(-50% + ${clothBobY}px))`,
                  }}
                >
                  <div className="w-24 h-28 sm:w-28 sm:h-32 rounded-2xl shinzo-gradient shinzo-glow border border-white/40 flex flex-col items-center justify-center p-2 rotate-[-8deg] shadow-2xl">
                    <div className="w-full h-full rounded-xl border border-dashed border-white/35 flex flex-col items-center justify-center gap-1 bg-white/10">
                      <Wind className="w-6 h-6 text-white" />
                      <span className="text-[9px] font-mono uppercase tracking-widest text-white/95 text-center">
                        Microfiber
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* FINAL SPARKLING POLISH HIGHLIGHTS */}
            {sparkleIntensity > 0.05 && (
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none z-30"
                viewBox="0 0 1000 560"
                preserveAspectRatio="none"
                style={{ opacity: sparkleIntensity }}
                aria-hidden="true"
              >
                {[
                  [355, 222, 16],
                  [510, 212, 22],
                  [695, 260, 15],
                  [265, 365, 14],
                  [748, 368, 16],
                ].map(([x, y, s], idx) => (
                  <g
                    key={idx}
                    transform={`translate(${x}, ${y}) scale(${
                      0.75 + sparkleIntensity * 0.35
                    })`}
                  >
                    <path
                      d={`M0 ${-s} Q0 0 ${s} 0 Q0 0 0 ${s} Q0 0 ${-s} 0 Q0 0 0 ${-s}Z`}
                      fill="#FFFFFF"
                    />
                    <circle cx="0" cy="0" r={s * 0.22} fill="#E000F5" />
                  </g>
                ))}
              </svg>
            )}
          </div>

          {/* Stage overlays inside viewport */}
          <div className="absolute bottom-4 left-4 right-4 z-30 flex flex-wrap items-center justify-between gap-3">
            <div className="px-4 py-2.5 rounded-2xl shinzo-glass max-w-md">
              <div className="text-xs font-semibold text-[#E000F5] uppercase tracking-wider">
                {activeStage.title}
              </div>
              <p className="text-xs sm:text-sm text-purple-100/85 mt-0.5">
                {activeStage.desc}
              </p>
            </div>

            {sparkleIntensity > 0.6 && (
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full shinzo-gradient shinzo-glow text-xs font-semibold tracking-wider uppercase">
                <ShieldCheck className="w-4 h-4" />
                SHINZO Mirror Finish
              </div>
            )}
          </div>
        </div>

        {/* Interactive phase scrub bar (also useful for keyboard / mobile / reduced motion) */}
        <div className="mt-6 space-y-3">
          <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full shinzo-gradient transition-all duration-100"
              style={{ width: `${Math.max(4, p * 100)}%` }}
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            {STAGES.map((stage) => {
              const isActive = stage.id === activeStage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() =>
                    setProgress(
                      Math.min(0.98, (stage.range[0] + stage.range[1]) / 2)
                    )
                  }
                  className={`text-left px-3 py-2 rounded-xl border text-xs transition ${
                    isActive
                      ? "border-[#E000F5] bg-[#7200E8]/30 text-white font-semibold"
                      : "border-white/10 bg-white/[0.03] text-purple-200/70 hover:bg-white/[0.07]"
                  }`}
                >
                  <div className="font-mono text-[10px] opacity-80">
                    0{stage.id}
                  </div>
                  <div className="truncate">{stage.label.split("· ")[1]}</div>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-purple-200/55 flex items-center gap-2">
            <Droplets className="w-3.5 h-3.5 text-[#E000F5]" />
            Keep scrolling to drive the transformation, or tap any stage above to inspect each cleaning step.
          </p>
        </div>
      </div>
    </section>
  );
}
