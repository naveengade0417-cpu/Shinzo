"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Minus } from "lucide-react";
import { RevealBlock } from "@/components/animations/MotionPrimitives";

const FAQS = [
  {
    q: "What is SHINZO?",
    a: "SHINZO is a subscription-based doorstep car and bike cleaning service. Instead of driving to a wash centre every few weeks, our trained specialists visit your residential or office parking bay on a regular schedule.",
  },
  {
    q: "How does doorstep cleaning work?",
    a: "Once you register, add your vehicle and parking address, and schedule a slot, our assigned SHINZO specialist arrives in your selected time window with eco-friendly waterless solutions and fresh microfiber cloths.",
  },
  {
    q: "How many times will you clean my vehicle?",
    a: "Our standard monthly plans include 3 cleanings per week — totalling 12 scheduled doorstep cleanings per month, keeping dust and road film from settling onto your paint.",
  },
  {
    q: "Can I subscribe for both a car and a bike?",
    a: "Yes! Our Combo Plan bundles Car Care and Bike Care under one monthly subscription and automatically saves ₹49/month compared to subscribing individually.",
  },
  {
    q: "Can I skip or reschedule a cleaning?",
    a: "Yes. From your Customer Dashboard, you can request to skip an upcoming visit or reschedule to another date and time slot whenever your plans change.",
  },
  {
    q: "Which cleaning products are used?",
    a: "We use high-lubricity, biodegradable waterless detailing sprays engineered to encapsulate dust safely, paired with clean, high-GSM microfiber towels to protect clear coats and glass.",
  },
  {
    q: "How do I request a service?",
    a: "Click 'Book Your First Cleaning', sign in or create an account, select your plan, choose your saved vehicle and address, pick a preferred date and time slot, and submit. You receive a unique booking ID immediately.",
  },
  {
    q: "How can I cancel my subscription?",
    a: "You can cancel pending requests directly from your dashboard or request subscription cancellation anytime through your dashboard or by calling our support line.",
  },
  {
    q: "How can I contact SHINZO?",
    a: "You can reach us directly at 91823 61042, message us on WhatsApp, or submit the enquiry form below and our team will respond promptly.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="py-24 sm:py-32 bg-[#FAF7FF] text-[#10051D]"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealBlock className="text-center mb-12">
          <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#7200E8] font-semibold">
            FAQ
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#10051D] mt-3">
            Frequently Asked Questions
          </h2>
        </RevealBlock>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl bg-white border border-[#7200E8]/15 overflow-hidden shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left font-display font-semibold text-base sm:text-lg text-[#10051D] hover:bg-purple-50/50 transition"
                >
                  <span>{item.q}</span>
                  <span className="w-8 h-8 rounded-full bg-[#7200E8]/10 text-[#7200E8] flex items-center justify-center shrink-0">
                    {isOpen ? (
                      <Minus className="w-4 h-4" />
                    ) : (
                      <Plus className="w-4 h-4" />
                    )}
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-5 text-sm sm:text-base text-[#30005F]/80 leading-relaxed border-t border-purple-100 pt-3">
                        {item.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
