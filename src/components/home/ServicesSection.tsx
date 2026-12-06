"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Car, Bike, Check } from "lucide-react";
import { RevealBlock } from "@/components/animations/MotionPrimitives";

const SERVICES = [
  {
    key: "car_care",
    title: "Car Care",
    badge: "Four-Wheeler Detailing",
    image: "/images/car-care.jpg",
    imageAlt: "Glossy black car headlight and clean fender finish",
    icon: Car,
    summary:
      "Thorough waterless care for hatchbacks, sedans, and SUVs — engineered to preserve deep showroom gloss.",
    items: [
      "Exterior dry cleaning",
      "Glass and mirror cleaning",
      "Wheel care",
      "Dust removal",
    ],
    ctaLabel: "Book Car Care",
    href: "/book?service=car_care",
  },
  {
    key: "bike_care",
    title: "Bike Care",
    badge: "Two-Wheeler Detailing",
    image: "/images/bike-care.jpg",
    imageAlt: "Clean modern sport motorcycle parked indoors",
    icon: Bike,
    summary:
      "Detailed care for daily commuters, cruisers, and superbikes — spotless paintwork and clean driveline zones.",
    items: [
      "Exterior dry cleaning",
      "Mirror cleaning",
      "Chain area wipe and care",
      "Glossy finish",
    ],
    ctaLabel: "Book Bike Care",
    href: "/book?service=bike_care",
  },
];

export function ServicesSection() {
  return (
    <section
      id="services"
      className="py-24 sm:py-32 bg-[#140724] border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealBlock className="max-w-2xl mb-14">
          <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#E000F5]">
            Our Services
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white mt-3">
            Dedicated Care for Every Drive & Ride
          </h2>
          <p className="text-purple-100/75 text-base sm:text-lg mt-4">
            Specialized tools, dedicated microfiber cloths, and tailored routines
            for both your car and motorcycle.
          </p>
        </RevealBlock>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {SERVICES.map((service, idx) => (
            <RevealBlock key={service.key} delay={idx * 0.1}>
              <div className="group rounded-3xl overflow-hidden bg-[#10051D] border border-white/12 hover:border-[#7200E8]/70 transition flex flex-col h-full">
                <div className="relative h-64 sm:h-72 overflow-hidden">
                  <Image
                    src={service.image}
                    alt={service.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 600px"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#10051D] via-[#10051D]/30 to-transparent" />
                  <div className="absolute top-5 left-5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full shinzo-glass text-xs font-semibold text-white">
                    <service.icon className="w-4 h-4 text-[#E000F5]" />
                    {service.badge}
                  </div>
                </div>

                <div className="p-7 sm:p-9 flex-1 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                      {service.title}
                    </h3>
                    <p className="text-purple-100/75 text-sm sm:text-base leading-relaxed">
                      {service.summary}
                    </p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      {service.items.map((bullet) => (
                        <li
                          key={bullet}
                          className="flex items-center gap-2.5 text-sm text-purple-100"
                        >
                          <span className="w-5 h-5 rounded-full bg-[#7200E8]/35 border border-[#E000F5]/40 flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3 text-[#E000F5]" />
                          </span>
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                    <Link
                      href="/#plans"
                      className="text-sm font-medium text-purple-200 hover:text-white underline underline-offset-4"
                    >
                      Compare subscription plans
                    </Link>
                    <Link
                      href={service.href}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-full shinzo-gradient font-semibold text-sm text-white hover:brightness-110 transition"
                    >
                      {service.ctaLabel}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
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
