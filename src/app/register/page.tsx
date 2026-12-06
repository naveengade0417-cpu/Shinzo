"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2, ArrowRight, CheckCircle2 } from "lucide-react";
import { AuthShell } from "@/features/auth/AuthShell";

function RegisterFormInner() {
  const params = useSearchParams();
  const redirect = params.get("redirect") || "/dashboard";

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verifyNotice, setVerifyNotice] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Registration failed");
      }
      if (json.data.needsEmailVerification) {
        setVerifyNotice(true);
      } else {
        window.location.assign(redirect);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to register");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Create SHINZO Account"
      subtitle="Register in seconds to add your vehicles and schedule doorstep care."
    >
      {verifyNotice ? (
        <div className="p-5 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 space-y-3 text-sm text-emerald-100">
          <div className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-5 h-5 text-emerald-300" />
            Check your inbox to verify your email
          </div>
          <p className="text-emerald-100/80">
            Once confirmed, sign in to access your SHINZO customer portal.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full shinzo-gradient text-white font-semibold"
          >
            Go to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-sm text-rose-200">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-purple-200 mb-1.5">
              Full Name *
            </label>
            <input
              required
              type="text"
              value={form.fullName}
              onChange={(e) =>
                setForm((p) => ({ ...p, fullName: e.target.value }))
              }
              placeholder="Aarav Sharma"
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-purple-200/40 focus:outline-none focus:border-[#E000F5]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-purple-200 mb-1.5">
              Email Address *
            </label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) =>
                setForm((p) => ({ ...p, email: e.target.value }))
              }
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-purple-200/40 focus:outline-none focus:border-[#E000F5]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-purple-200 mb-1.5">
              Mobile Number *
            </label>
            <input
              required
              type="tel"
              value={form.phone}
              onChange={(e) =>
                setForm((p) => ({ ...p, phone: e.target.value }))
              }
              placeholder="9876543210"
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-purple-200/40 focus:outline-none focus:border-[#E000F5]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-purple-200 mb-1.5">
              Password (min 8 chars) *
            </label>
            <input
              required
              minLength={8}
              type="password"
              value={form.password}
              onChange={(e) =>
                setForm((p) => ({ ...p, password: e.target.value }))
              }
              placeholder="Create a strong password"
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-purple-200/40 focus:outline-none focus:border-[#E000F5]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full shinzo-gradient shinzo-glow font-semibold text-white hover:brightness-110 transition disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ArrowRight className="w-4 h-4" />
            )}
            {loading ? "Creating account..." : "Create Account"}
          </button>

          <p className="text-center text-sm text-purple-200/75 pt-2">
            Already registered?{" "}
            <Link
              href={`/login${redirect !== "/dashboard" ? `?redirect=${encodeURIComponent(redirect)}` : ""}`}
              className="text-[#E000F5] font-semibold hover:underline"
            >
              Sign in
            </Link>
          </p>
        </form>
      )}
    </AuthShell>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterFormInner />
    </Suspense>
  );
}
