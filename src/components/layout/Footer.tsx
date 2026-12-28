import React from "react";
import Link from "next/link";
import { Phone, MessageCircle, Mail, MapPin } from "lucide-react";
import { ShinzoLogo } from "@/components/brand/ShinzoLogo";
import type { SiteConfig } from "@/types";

export function Footer({ config }: { config: SiteConfig }) {
  return (
    <footer className="bg-[#0B0315] border-t border-white/10 text-purple-100/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <ShinzoLogo size="md" showSubtitle />
            <p className="text-sm text-purple-200/70 leading-relaxed max-w-xs">
              Shine Wherever You Go. Consistent, waterless, paint-safe car and
              bike care delivered directly to your parking bay.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {config.service_coverage.cities.map((city) => (
                <span
                  key={city}
                  className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-purple-200"
                >
                  <MapPin className="w-3 h-3 text-[#E000F5]" />
                  {city}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-widest text-white mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/#transformation" className="hover:text-white transition">
                  Cleaning Process
                </Link>
              </li>
              <li>
                <Link href="/#services" className="hover:text-white transition">
                  Car & Bike Care
                </Link>
              </li>
              <li>
                <Link href="/#plans" className="hover:text-white transition">
                  Subscription Plans
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-white transition">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-white transition">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-widest text-white mb-4">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/book" className="hover:text-white transition">
                  Book a Service
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-white transition">
                  Create Customer Account
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition">
                  Customer Sign In
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-white transition">
                  Customer Portal
                </Link>
              </li>
              <li>
                <Link href="/staff" className="hover:text-white transition">
                  Staff Portal
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white transition">
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-widest text-white mb-4">
              Booking & Enquiry
            </h3>
            <div className="space-y-3 text-sm">
              <a
                href={`tel:${config.contact.phone}`}
                className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 hover:border-[#7200E8] transition"
              >
                <Phone className="w-4 h-4 text-[#E000F5] shrink-0" />
                <div>
                  <div className="text-xs text-purple-200/60">Call Directly</div>
                  <div className="font-mono font-semibold text-white">
                    {config.contact.phone_display}
                  </div>
                </div>
              </a>
              <a
                href={`https://wa.me/${config.contact.whatsapp}?text=${encodeURIComponent(
                  "Hi SHINZO, I would like to enquire about doorstep vehicle cleaning."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 hover:border-emerald-400/60 transition"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <div className="text-xs text-purple-200/60">WhatsApp Concierge</div>
                  <div className="font-semibold text-white">Chat on WhatsApp</div>
                </div>
              </a>
              <a
                href={`mailto:${config.contact.email}`}
                className="inline-flex items-center gap-2 text-purple-200/75 hover:text-white pt-1"
              >
                <Mail className="w-4 h-4 text-[#7200E8]" />
                {config.contact.email}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-purple-200/55">
          <p>
            © {new Date().getFullYear()} SHINZO Doorstep Auto Cleaning. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/privacypolicy" className="hover:text-white transition">
              Privacy Policy
            </Link>
            <a href={config.contact.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-white">
              Instagram
            </a>
            <a href={config.contact.x} target="_blank" rel="noopener noreferrer" className="hover:text-white">
              X
            </a>
            <a href={config.contact.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-white">
              LinkedIn
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
