import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import { VehicleCleaningStory } from "@/components/animations/VehicleCleaningStory";
import { WhatIsShinzoSection } from "@/components/home/WhatIsShinzoSection";
import { ServicesSection } from "@/components/home/ServicesSection";
import { PricingSection } from "@/components/home/PricingSection";
import { WhyShinzoSection } from "@/components/home/WhyShinzoSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { FlexibleOffersSection } from "@/components/home/FlexibleOffersSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { FaqSection } from "@/components/home/FaqSection";
import { FinalCtaAndContactSection } from "@/components/home/FinalCtaAndContactSection";
import { getSessionUser } from "@/lib/auth/session";
import {
  getOffers,
  getSiteConfig,
  getSubscriptionPlans,
} from "@/services/catalog.service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [user, plans, offers, config] = await Promise.all([
    getSessionUser(),
    getSubscriptionPlans(false),
    getOffers(false),
    getSiteConfig(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#10051D]">
      <Navbar user={user} />
      <main className="flex-1">
        <HeroSection cities={config.service_coverage.cities} />
        <VehicleCleaningStory />
        <WhatIsShinzoSection />
        <ServicesSection />
        <PricingSection
          plans={plans}
          comboSavingsAmount={config.combo_discount.amount}
        />
        <WhyShinzoSection />
        <HowItWorksSection />
        <FlexibleOffersSection offers={offers} />
        <TestimonialsSection />
        <FaqSection />
        <FinalCtaAndContactSection config={config} />
      </main>
      <Footer config={config} />
    </div>
  );
}
