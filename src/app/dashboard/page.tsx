import React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getSiteConfig, getSubscriptionPlans } from "@/services/catalog.service";
import {
  getCustomerAddresses,
  getCustomerNotifications,
  getCustomerSubscriptions,
  getCustomerVehicles,
} from "@/services/customer.service";
import {
  getUserServiceHistory,
  getUserServiceRequests,
} from "@/services/booking.service";
import { CustomerDashboardClient } from "@/features/auth/CustomerDashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?redirect=/dashboard");
  }

  const [
    vehicles,
    addresses,
    requests,
    subscriptions,
    history,
    notifications,
    plans,
    config,
  ] = await Promise.all([
    getCustomerVehicles(user.id),
    getCustomerAddresses(user.id),
    getUserServiceRequests(user.id),
    getCustomerSubscriptions(user.id),
    getUserServiceHistory(user.id),
    getCustomerNotifications(user.id),
    getSubscriptionPlans(false),
    getSiteConfig(),
  ]);

  return (
    <CustomerDashboardClient
      initialUser={user}
      initialVehicles={vehicles}
      initialAddresses={addresses}
      initialRequests={requests}
      initialSubscriptions={subscriptions}
      initialHistory={history}
      initialNotifications={notifications}
      plans={plans}
      config={config}
    />
  );
}
