import React from "react";
import type { BookingStatus } from "@/types";

const STATUS_STYLES: Record<BookingStatus, string> = {
  Pending: "bg-amber-500/20 border-amber-400/40 text-amber-200",
  Confirmed: "bg-sky-500/20 border-sky-400/40 text-sky-200",
  Assigned: "bg-purple-500/25 border-[#E000F5]/50 text-purple-100",
  "In Progress": "bg-indigo-500/25 border-indigo-400/50 text-indigo-100",
  Completed: "bg-emerald-500/20 border-emerald-400/40 text-emerald-200",
  Cancelled: "bg-rose-500/20 border-rose-400/40 text-rose-200",
  "Reschedule Requested": "bg-fuchsia-500/20 border-fuchsia-400/40 text-fuchsia-200",
};

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full border text-xs font-semibold ${
        STATUS_STYLES[status] || "bg-white/10 border-white/20 text-white"
      }`}
    >
      {status}
    </span>
  );
}
