"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  MapPin,
  Car,
  LogOut,
  CheckCircle2,
  PlayCircle,
  Phone,
} from "lucide-react";
import { ShinzoLogo } from "@/components/brand/ShinzoLogo";
import { BookingStatusBadge } from "@/components/ui/BookingStatusBadge";
import type { Profile, ServiceRequest, StaffMember } from "@/types";

export function StaffDashboardClient({
  user,
  staff,
  initialJobs,
}: {
  user: Profile;
  staff: StaffMember | null;
  initialJobs: ServiceRequest[];
}) {
  const router = useRouter();
  const [jobs, setJobs] = useState(initialJobs);
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);

  async function updateJobStatus(
    requestId: string,
    status: "In Progress" | "Completed"
  ) {
    const res = await fetch("/api/staff/jobs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requestId,
        status,
        notes: notesById[requestId] || undefined,
      }),
    });
    const json = await res.json();
    if (res.ok && json.ok) {
      setJobs((prev) =>
        prev.map((j) => (j.id === requestId ? { ...j, status } : j))
      );
      setMessage(`Job updated to ${status}.`);
    } else {
      setMessage(json.error || "Unable to update job");
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#10051D] text-white flex flex-col">
      <header className="border-b border-white/10 bg-[#140724]/95 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShinzoLogo size="sm" showSubtitle href="/staff" />
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-[#7200E8]/40 border border-[#E000F5]/40">
              Field Staff
            </span>
          </div>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/15 bg-white/5 text-xs font-semibold"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto w-full px-4 sm:px-6 py-8 space-y-6 flex-1">
        <div className="p-6 rounded-3xl shinzo-glass">
          <h1 className="font-display text-2xl font-bold">
            Daily Service Schedule — {staff?.full_name || user.full_name}
          </h1>
          <p className="text-xs sm:text-sm text-purple-200/75 mt-1">
            {staff
              ? `Assigned Zone: ${staff.service_area} · Specialty: ${staff.vehicle_specialty}`
              : "Staff profile linked to your account will display assigned jobs here."}
          </p>
        </div>

        {message && (
          <div className="p-3.5 rounded-2xl bg-[#7200E8]/30 border border-[#E000F5]/45 text-sm">
            {message}
          </div>
        )}

        {jobs.length === 0 ? (
          <div className="p-10 rounded-3xl shinzo-glass text-center text-sm text-purple-200/75">
            No jobs assigned to you right now.
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.map((job) => (
              <div
                key={job.id}
                className="p-5 sm:p-6 rounded-3xl shinzo-glass space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-sm font-bold text-[#E000F5]">
                    {job.booking_code}
                  </span>
                  <BookingStatusBadge status={job.status} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 font-semibold text-white">
                      <Car className="w-4 h-4 text-[#E000F5]" />
                      {job.vehicle?.brand} {job.vehicle?.model} (
                      {job.vehicle?.registration_number}) · {job.vehicle?.color}
                    </div>
                    <div className="text-xs text-purple-200/75 inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#E000F5]" />
                      {job.preferred_date} · {job.time_slot}
                    </div>
                  </div>
                  <div className="space-y-1 text-xs text-purple-100/85">
                    <div className="inline-flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#E000F5] shrink-0 mt-0.5" />
                      <span>
                        {job.address?.apartment_building
                          ? `${job.address.apartment_building}, `
                          : ""}
                        {job.address?.full_address}, {job.address?.area_locality}
                      </span>
                    </div>
                    {job.customer?.phone && (
                      <div className="inline-flex items-center gap-1.5 text-purple-200">
                        <Phone className="w-3.5 h-3.5 text-[#E000F5]" />
                        {job.customer.full_name} · {job.customer.phone}
                      </div>
                    )}
                  </div>
                </div>

                {(job.special_instructions || job.address?.instructions) && (
                  <div className="p-3 rounded-xl bg-white/5 text-xs text-purple-100/80">
                    Notes:{" "}
                    {job.special_instructions || job.address?.instructions}
                  </div>
                )}

                {!["Completed", "Cancelled"].includes(job.status) && (
                  <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-white/10">
                    <input
                      type="text"
                      value={notesById[job.id] || ""}
                      onChange={(e) =>
                        setNotesById((p) => ({
                          ...p,
                          [job.id]: e.target.value,
                        }))
                      }
                      placeholder="Add completion / bay notes..."
                      className="flex-1 px-3.5 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
                    />
                    <div className="flex gap-2">
                      {job.status !== "In Progress" && (
                        <button
                          type="button"
                          onClick={() => updateJobStatus(job.id, "In Progress")}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-indigo-500/25 border border-indigo-400/50 text-xs font-semibold"
                        >
                          <PlayCircle className="w-4 h-4" />
                          Start Job
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => updateJobStatus(job.id, "Completed")}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full shinzo-gradient text-xs font-semibold"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Mark Completed
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
