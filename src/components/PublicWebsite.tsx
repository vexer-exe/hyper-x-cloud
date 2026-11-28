"use client";

import React, { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { FeatureStrip } from "@/components/FeatureStrip";
import { WhyChooseUs } from "@/components/WhyChooseUs";
import { ServerPricingSection } from "@/components/ServerPricingSection";
import { HomepageHostingPreview } from "@/components/HomepageHostingPreview";
import { PricingModal } from "@/components/PricingModal";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { FaqSection } from "@/components/FaqSection";
import { Footer } from "@/components/Footer";
import { useThemeSettings } from "@/components/ThemeProvider";
import type { PublicSitePayload, ServerPlan } from "@/types/database";

export function PublicWebsite({ initialData }: { initialData: PublicSitePayload }) {
  const [data, setData] = useState<PublicSitePayload>(initialData);
  const [selectedPlan, setSelectedPlan] = useState<ServerPlan | null>(null);
  const { setTheme } = useThemeSettings();

  useEffect(() => {
    setTheme(data.themeSettings);
  }, [data.themeSettings, setTheme]);

  // Live sync when admin updates settings/plans/theme in another tab or on window focus
  useEffect(() => {
    const refresh = async () => {
      try {
        const res = await fetch("/api/public", { cache: "no-store" });
        if (res.ok) {
          const next = (await res.json()) as PublicSitePayload;
          setData(next);
          setTheme(next.themeSettings);
        }
      } catch {
        // Ignore transient network errors
      }
    };

    const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("hx-site-sync") : null;
    if (channel) {
      channel.onmessage = () => {
        refresh();
      };
    }

    const onFocus = () => refresh();
    window.addEventListener("focus", onFocus);

    return () => {
      window.removeEventListener("focus", onFocus);
      channel?.close();
    };
  }, [setTheme]);

  const handleGetStarted = () => {
    const popular = data.serverPlans.find((p) => p.is_popular) || data.serverPlans[0] || null;
    if (popular) {
      setSelectedPlan(popular);
    } else {
      document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  if (data.siteSettings.maintenance_mode) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="liquid-glass-elevated max-w-lg w-full p-8 text-center space-y-4">
          <div
            className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center font-black text-xl text-white"
            style={{ backgroundColor: "var(--primary-color)" }}
          >
            X
          </div>
          <h1 className="text-2xl font-extrabold text-white">{data.siteSettings.site_name}</h1>
          <p className="text-sm text-white/70">
            Scheduled infrastructure upgrade in progress. All existing nodes remain online.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        siteSettings={data.siteSettings}
        navigationItems={data.navigationItems}
        hostingServices={data.hostingServices}
        onGetStarted={handleGetStarted}
      />

      <main className="flex-1">
        <HeroSection
          content={data.websiteContent.hero}
          plans={data.serverPlans}
          currency={data.siteSettings.currency_symbol || "₹"}
          onStartHosting={handleGetStarted}
          onSelectPlan={(plan) => setSelectedPlan(plan)}
        />

        <FeatureStrip features={data.serverFeatures} />

        <WhyChooseUs
          content={data.websiteContent.why_choose_us}
          features={data.serverFeatures}
        />

        <ServerPricingSection
          plans={data.serverPlans}
          addons={data.serverAddons}
          currency={data.siteSettings.currency_symbol || "₹"}
          content={data.websiteContent.pricing}
          onSelectPlan={(plan) => setSelectedPlan(plan)}
        />

        <HomepageHostingPreview
          services={data.hostingServices}
          currency={data.siteSettings.currency_symbol || "₹"}
        />

        <TestimonialsSection
          testimonials={data.testimonials}
          content={data.websiteContent.testimonials}
        />

        <FaqSection items={data.faqItems} content={data.websiteContent.faq} />
      </main>

      <Footer siteSettings={data.siteSettings} navigationItems={data.navigationItems} />

      <PricingModal
        plan={selectedPlan}
        addons={data.serverAddons}
        currency={data.siteSettings.currency_symbol || "₹"}
        onClose={() => setSelectedPlan(null)}
      />
    </div>
  );
}
