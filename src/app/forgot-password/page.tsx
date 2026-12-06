"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Loader2, MailCheck } from "lucide-react";
import { AuthShell } from "@/features/auth/AuthShell";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    message: string;
    localResetUrl?: string;
  } | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Unable to initiate reset");
      }
      setResult(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Reset Your Password"
      subtitle="Enter your registered email address to receive a password reset link."
    >
      {result ? (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 text-sm text-emerald-100 space-y-2">
            <div className="flex items-center gap-2 font-semibold">
              <MailCheck className="w-5 h-5 text-emerald-300" />
              Reset Instructions Ready
            </div>
            <p className="text-emerald-100/85">{result.message}</p>
            {result.localResetUrl && (
              <Link
                href={result.localResetUrl}
                className="inline-block mt-2 px-4 py-2 rounded-full shinzo-gradient text-white font-semibold text-xs"
              >
                Open Reset Password Page →
              </Link>
            )}
          </div>
          <Link
            href="/login"
            className="block text-center text-sm text-[#E000F5] hover:underline"
          >
            Return to Sign In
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
              Registered Email *
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-purple-200/40 focus:outline-none focus:border-[#E000F5]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full shinzo-gradient font-semibold text-white disabled:opacity-60"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Send Reset Link
          </button>
          <p className="text-center text-sm text-purple-200/75">
            <Link href="/login" className="text-[#E000F5] hover:underline">
              Back to Sign In
            </Link>
          </p>
        </form>
      )}
    </AuthShell>
  );
}
