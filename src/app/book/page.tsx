import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BookingWizard } from "@/features/booking/BookingWizard";
import { getSessionUser } from "@/lib/auth/session";
import {
  getOffers,
  getSiteConfig,
  getSubscriptionPlans,
} from "@/services/catalog.service";
import {
  getCustomerAddresses,
  getCustomerVehicles,
} from "@/services/customer.service";

export const dynamic = "force-dynamic";

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string; service?: string }>;
}) {
  const params = await searchParams;
  const [user, plans, offers, config] = await Promise.all([
    getSessionUser(),
    getSubscriptionPlans(false),
    getOffers(false),
    getSiteConfig(),
  ]);

  const [vehicles, addresses] = user
    ? await Promise.all([
        getCustomerVehicles(user.id),
        getCustomerAddresses(user.id),
      ])
    : [[], []];

  return (
    <div className="min-h-screen flex flex-col bg-[#10051D]">
      <Navbar user={user} />
      <main className="flex-1 pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto mb-10 text-center space-y-2">
          <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#E000F5]">
            Doorstep Booking
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-white">
            Schedule Your SHINZO Service
          </h1>
        </div>
        <BookingWizard
          user={user}
          plans={plans}
          offers={offers}
          initialVehicles={vehicles}
          initialAddresses={addresses}
          defaultCity={config.service_coverage.cities[0] || "Bengaluru"}
          initialPlanSlug={params.plan}
          initialServiceType={params.service}
          paymentGatewayEnabled={config.payment_config.gateway_enabled}
        />
      </main>
      <Footer config={config} />
    </div>
  );
}
