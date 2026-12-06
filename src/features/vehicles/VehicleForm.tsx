"use client";

import React, { useState } from "react";
import { Car, Bike, Loader2, Upload } from "lucide-react";
import type { Vehicle } from "@/types";

export function VehicleForm({
  defaultType = "car",
  onCreated,
  onCancel,
}: {
  defaultType?: "car" | "bike";
  onCreated: (v: Vehicle) => void;
  onCancel?: () => void;
}) {
  const [form, setForm] = useState({
    vehicleType: defaultType,
    brand: "",
    model: "",
    registrationNumber: "",
    color: "",
    imageUrl: "",
  });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload/vehicle-image", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || "Upload failed");
      setForm((p) => ({ ...p, imageUrl: json.data.url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/vehicles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          imageUrl: form.imageUrl || null,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Unable to save vehicle");
      }
      onCreated(json.data.vehicle);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save vehicle");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs text-rose-200">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        {(["car", "bike"] as const).map((t) => {
          const active = form.vehicleType === t;
          const Icon = t === "car" ? Car : Bike;
          return (
            <button
              key={t}
              type="button"
              onClick={() => setForm((p) => ({ ...p, vehicleType: t }))}
              className={`flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-semibold transition ${
                active
                  ? "shinzo-gradient border-[#E000F5] text-white"
                  : "bg-white/5 border-white/15 text-purple-200 hover:bg-white/10"
              }`}
            >
              <Icon className="w-4 h-4" />
              {t === "car" ? "Car" : "Bike"}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-purple-200 mb-1">Brand *</label>
          <input
            required
            type="text"
            value={form.brand}
            onChange={(e) => setForm((p) => ({ ...p, brand: e.target.value }))}
            placeholder={form.vehicleType === "car" ? "Hyundai / Honda" : "Royal Enfield / Yamaha"}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-white focus:outline-none focus:border-[#E000F5]"
          />
        </div>
        <div>
          <label className="block text-xs text-purple-200 mb-1">Model *</label>
          <input
            required
            type="text"
            value={form.model}
            onChange={(e) => setForm((p) => ({ ...p, model: e.target.value }))}
            placeholder={form.vehicleType === "car" ? "Creta / City" : "Classic 350 / R15"}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-white focus:outline-none focus:border-[#E000F5]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-purple-200 mb-1">
            Registration Number *
          </label>
          <input
            required
            type="text"
            value={form.registrationNumber}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                registrationNumber: e.target.value.toUpperCase(),
              }))
            }
            placeholder="KA01AB1234"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm font-mono uppercase text-white focus:outline-none focus:border-[#E000F5]"
          />
        </div>
        <div>
          <label className="block text-xs text-purple-200 mb-1">Colour *</label>
          <input
            required
            type="text"
            value={form.color}
            onChange={(e) => setForm((p) => ({ ...p, color: e.target.value }))}
            placeholder="Midnight Black"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-white focus:outline-none focus:border-[#E000F5]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs text-purple-200 mb-1">
          Vehicle Photo (Optional)
        </label>
        <label className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/5 border border-dashed border-white/20 text-xs text-purple-200 cursor-pointer hover:border-[#E000F5]">
          <span className="inline-flex items-center gap-2">
            {uploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4 text-[#E000F5]" />
            )}
            {form.imageUrl
              ? "Image uploaded — click to replace"
              : uploading
              ? "Uploading..."
              : "Upload JPG/PNG/WEBP (max 3MB)"}
          </span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={handleFileChange}
          />
        </label>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-full border border-white/15 text-xs font-semibold text-purple-100 hover:bg-white/5"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={saving || uploading}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full shinzo-gradient text-xs sm:text-sm font-semibold text-white disabled:opacity-60"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          Save Vehicle
        </button>
      </div>
    </form>
  );
}
