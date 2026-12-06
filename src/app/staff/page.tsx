import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getStaffAssignedJobs } from "@/services/booking.service";
import { StaffDashboardClient } from "@/features/staff/StaffDashboardClient";

export const dynamic = "force-dynamic";

export default async function StaffPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?redirect=/staff");
  }
  if (user.role !== "staff" && user.role !== "admin") {
    return (
      <div className="min-h-screen bg-[#10051D] text-white flex items-center justify-center p-6">
        <div className="max-w-md rounded-3xl shinzo-glass p-8 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold">Staff Access Only</h1>
          <p className="text-sm text-purple-200/75">
            This portal is limited to SHINZO cleaning staff.
          </p>
          <Link
            href="/dashboard"
            className="inline-block px-6 py-2.5 rounded-full shinzo-gradient text-sm font-semibold"
          >
            Go to Customer Portal
          </Link>
        </div>
      </div>
    );
  }

  const { staff, jobs } = await getStaffAssignedJobs(user.id);

  return (
    <StaffDashboardClient user={user} staff={staff} initialJobs={jobs} />
  );
}
