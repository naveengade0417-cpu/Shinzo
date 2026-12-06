import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import {
  getOffers,
  getSiteConfig,
  getSubscriptionPlans,
} from "@/services/catalog.service";
import {
  getAdminAuditLogs,
  getAdminCustomers,
  getAdminEnquiries,
  getAdminOverview,
  getStaffList,
} from "@/services/admin.service";
import { getAllServiceRequestsAdmin } from "@/services/booking.service";
import { AdminDashboardClient } from "@/features/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/admin/login");
  }
  if (user.role !== "admin") {
    return (
      <div className="min-h-screen bg-[#10051D] text-white flex items-center justify-center p-6">
        <div className="max-w-md rounded-3xl shinzo-glass p-8 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold">Access Restricted</h1>
          <p className="text-sm text-purple-200/75">
            Your account ({user.email}) does not have administrator permissions.
          </p>
          <Link
            href="/dashboard"
            className="inline-block px-6 py-2.5 rounded-full shinzo-gradient text-sm font-semibold"
          >
            Return to Customer Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const [
    overview,
    requests,
    customers,
    plans,
    offers,
    staff,
    enquiries,
    config,
    auditLogs,
  ] = await Promise.all([
    getAdminOverview(),
    getAllServiceRequestsAdmin(),
    getAdminCustomers(),
    getSubscriptionPlans(true),
    getOffers(true),
    getStaffList(),
    getAdminEnquiries(),
    getSiteConfig(),
    getAdminAuditLogs(),
  ]);

  return (
    <AdminDashboardClient
      adminUser={user}
      initialOverview={overview}
      initialRequests={requests}
      initialCustomers={customers}
      initialPlans={plans}
      initialOffers={offers}
      initialStaff={staff}
      initialEnquiries={enquiries}
      initialConfig={config}
      initialAuditLogs={auditLogs}
    />
  );
}
