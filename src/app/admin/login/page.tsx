"use client";

import React, { useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import { AuthShell } from "@/features/auth/AuthShell";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Invalid credentials");
      }
      if (json.data.user.role !== "admin") {
        await fetch("/api/auth/logout", { method: "POST" });
        throw new Error(
          "Access denied: this portal is restricted to SHINZO administrators."
        );
      }
      window.location.assign("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      badge="Restricted · Admin Console"
      title="SHINZO Admin Sign In"
      subtitle="Authorized operations personnel only. Manage plans, requests, customers, and field staff."
    >
      <form onSubmit={onSubmit} className="space-y-4">
        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-sm text-rose-200">
            {error}
          </div>
        )}
        <div>
          <label className="block text-xs font-medium text-purple-200 mb-1.5">
            Admin Email
          </label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@shinzo.in"
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white focus:outline-none focus:border-[#E000F5]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-purple-200 mb-1.5">
            Password
          </label>
          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white focus:outline-none focus:border-[#E000F5]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full shinzo-gradient shinzo-glow font-semibold text-white disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <ShieldCheck className="w-4 h-4" />
          )}
          {loading ? "Verifying..." : "Enter Admin Portal"}
        </button>
      </form>
    </AuthShell>
  );
}
