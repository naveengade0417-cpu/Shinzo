import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ShinzoLogo } from "@/components/brand/ShinzoLogo";

export function AuthShell({
  title,
  subtitle,
  children,
  badge = "Customer Portal",
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  badge?: string;
}) {
  return (
    <div className="min-h-screen bg-[#10051D] text-white flex flex-col justify-between relative overflow-hidden">
      <div className="absolute -top-32 -right-32 w-[480px] h-[480px] rounded-full bg-[#7200E8]/25 blur-[140px] pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-[420px] h-[420px] rounded-full bg-[#E000F5]/18 blur-[140px] pointer-events-none" />

      <div className="relative z-10 p-5 sm:p-8 flex items-center justify-between max-w-6xl mx-auto w-full">
        <ShinzoLogo size="sm" showSubtitle />
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-purple-200/80 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Website
        </Link>
      </div>

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md rounded-3xl shinzo-glass p-7 sm:p-9 shadow-2xl space-y-6">
          <div className="space-y-2">
            <span className="inline-block px-3 py-1 rounded-full text-[11px] font-mono uppercase tracking-widest bg-[#7200E8]/35 border border-[#E000F5]/40 text-purple-100">
              {badge}
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              {title}
            </h1>
            <p className="text-sm text-purple-100/75">{subtitle}</p>
          </div>
          {children}
        </div>
      </main>

      <footer className="relative z-10 py-5 text-center text-xs text-purple-200/50">
        SHINZO Doorstep Auto Cleaning · Shine Wherever You Go.
      </footer>
    </div>
  );
}
