"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, ArrowRight, User, ShieldCheck, Wrench } from "lucide-react";
import { ShinzoLogo } from "@/components/brand/ShinzoLogo";
import type { Profile } from "@/types";

const NAV_LINKS = [
  { label: "Transformation", href: "/#transformation" },
  { label: "Services", href: "/#services" },
  { label: "Plans", href: "/#plans" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "FAQ", href: "/#faq" },
  { label: "Contact", href: "/#contact" },
];

export function Navbar({ user }: { user?: Profile | null }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const portalLink =
    user?.role === "admin"
      ? { href: "/admin", label: "Admin Portal", icon: ShieldCheck }
      : user?.role === "staff"
      ? { href: "/staff", label: "Staff Jobs", icon: Wrench }
      : user
      ? { href: "/dashboard", label: "Dashboard", icon: User }
      : null;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#10051D]/85 backdrop-blur-xl border-b border-white/10 py-3"
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <ShinzoLogo size="sm" showSubtitle={true} />

        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-purple-100/80"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:text-white transition-colors relative py-1 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-[#E000F5] after:transition-all hover:after:w-full"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          {portalLink ? (
            <Link
              href={portalLink.href}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/15 bg-white/5 hover:bg-white/10 text-sm font-medium text-white transition"
            >
              <portalLink.icon className="w-4 h-4 text-[#E000F5]" />
              {portalLink.label}
            </Link>
          ) : (
            <Link
              href="/login"
              className="px-4 py-2 rounded-full text-sm font-medium text-purple-100 hover:text-white transition"
            >
              Sign In
            </Link>
          )}
          <Link
            href="/book"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full shinzo-gradient shinzo-glow text-sm font-semibold text-white hover:brightness-110 transition active:scale-[0.98]"
          >
            Book Cleaning
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-white/15 bg-white/5 text-white"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="lg:hidden absolute top-full inset-x-0 bg-[#10051D]/95 backdrop-blur-2xl border-b border-white/10 px-5 py-6 shadow-2xl"
          >
            <div className="flex flex-col gap-3">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 px-3 rounded-xl text-base font-medium text-purple-100 hover:text-white hover:bg-white/5"
                >
                  {item.label}
                </Link>
              ))}
              <div className="h-px bg-white/10 my-2" />
              {portalLink ? (
                <Link
                  href={portalLink.href}
                  onClick={() => setMobileOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl border border-white/15 bg-white/5 text-white font-semibold"
                >
                  <portalLink.icon className="w-4 h-4 text-[#E000F5]" />
                  {portalLink.label}
                </Link>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="py-3 text-center rounded-xl border border-white/15 bg-white/5 text-white font-semibold"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="py-3 text-center rounded-xl border border-purple-400/30 bg-purple-950/50 text-white font-semibold"
                  >
                    Create Account
                  </Link>
                </div>
              )}
              <Link
                href="/book"
                onClick={() => setMobileOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl shinzo-gradient shinzo-glow text-white font-semibold"
              >
                Book Your First Cleaning
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
