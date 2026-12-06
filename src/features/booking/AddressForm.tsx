"use client";

import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import type { CustomerAddress } from "@/types";

export function AddressForm({
  defaultCity = "Bengaluru",
  onCreated,
  onCancel,
}: {
  defaultCity?: string;
  onCreated: (addr: CustomerAddress) => void;
  onCancel?: () => void;
}) {
  const [form, setForm] = useState({
    label: "Home",
    fullAddress: "",
    apartmentBuilding: "",
    areaLocality: "",
    city: defaultCity,
    pinCode: "",
    landmark: "",
    instructions: "",
    isDefault: true,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Unable to save address");
      }
      onCreated(json.data.address);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save address");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      {error && (
        <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs text-rose-200">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-purple-200 mb-1">
            Address Label *
          </label>
          <input
            required
            type="text"
            value={form.label}
            onChange={(e) => setForm((p) => ({ ...p, label: e.target.value }))}
            placeholder="Home / Office"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-white focus:outline-none focus:border-[#E000F5]"
          />
        </div>
        <div>
          <label className="block text-xs text-purple-200 mb-1">
            Apartment / Building
          </label>
          <input
            type="text"
            value={form.apartmentBuilding}
            onChange={(e) =>
              setForm((p) => ({ ...p, apartmentBuilding: e.target.value }))
            }
            placeholder="Tower B, Basement Slot P2-41"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-white focus:outline-none focus:border-[#E000F5]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs text-purple-200 mb-1">
          Full Street Address *
        </label>
        <input
          required
          type="text"
          value={form.fullAddress}
          onChange={(e) =>
            setForm((p) => ({ ...p, fullAddress: e.target.value }))
          }
          placeholder="142, 4th Cross, Prestige Residency"
          className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-white focus:outline-none focus:border-[#E000F5]"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs text-purple-200 mb-1">
            Area / Locality *
          </label>
          <input
            required
            type="text"
            value={form.areaLocality}
            onChange={(e) =>
              setForm((p) => ({ ...p, areaLocality: e.target.value }))
            }
            placeholder="Indiranagar"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-white focus:outline-none focus:border-[#E000F5]"
          />
        </div>
        <div>
          <label className="block text-xs text-purple-200 mb-1">City *</label>
          <input
            required
            type="text"
            value={form.city}
            onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
            placeholder="Bengaluru"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-white focus:outline-none focus:border-[#E000F5]"
          />
        </div>
        <div>
          <label className="block text-xs text-purple-200 mb-1">
            PIN Code (6 digits) *
          </label>
          <input
            required
            type="text"
            pattern="[0-9]{6}"
            value={form.pinCode}
            onChange={(e) =>
              setForm((p) => ({ ...p, pinCode: e.target.value }))
            }
            placeholder="560038"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm font-mono text-white focus:outline-none focus:border-[#E000F5]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-purple-200 mb-1">Landmark</label>
          <input
            type="text"
            value={form.landmark}
            onChange={(e) =>
              setForm((p) => ({ ...p, landmark: e.target.value }))
            }
            placeholder="Near Metro Pillar 64"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-white focus:outline-none focus:border-[#E000F5]"
          />
        </div>
        <div>
          <label className="block text-xs text-purple-200 mb-1">
            Parking / Gate Instructions
          </label>
          <input
            type="text"
            value={form.instructions}
            onChange={(e) =>
              setForm((p) => ({ ...p, instructions: e.target.value }))
            }
            placeholder="Entry via North Gate; call on arrival"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-white focus:outline-none focus:border-[#E000F5]"
          />
        </div>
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
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full shinzo-gradient text-xs sm:text-sm font-semibold text-white disabled:opacity-60"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          Save Address
        </button>
      </div>
    </form>
  );
}
