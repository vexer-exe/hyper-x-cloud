"use client";

import React, { useMemo, useState } from "react";
import { Search, Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HostingServiceCard } from "@/components/HostingServiceCard";
import { ServiceOrderModal } from "@/components/ServiceOrderModal";
import { CATEGORY_LABELS } from "@/components/ServiceIcon";
import type { HostingCategory, HostingService, PublicSitePayload } from "@/types/database";

export function HostingCatalogClient({ data }: { data: PublicSitePayload }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"all" | HostingCategory>("all");
  const [orderService, setOrderService] = useState<HostingService | null>(null);

  const currency = data.siteSettings.currency_symbol || "₹";

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.hostingServices.filter((svc) => {
      if (category !== "all" && svc.category !== category) return false;
      if (!q) return true;
      return (
        svc.name.toLowerCase().includes(q) ||
        svc.short_description.toLowerCase().includes(q) ||
        svc.slug.toLowerCase().includes(q) ||
        svc.category.toLowerCase().includes(q)
      );
    });
  }, [data.hostingServices, search, category]);

  const featuredServices = useMemo(
    () => data.hostingServices.filter((s) => s.is_featured || s.is_popular).slice(0, 4),
    [data.hostingServices]
  );

  const categories: { key: "all" | HostingCategory; label: string }[] = [
    { key: "all", label: "All Services" },
    { key: "game", label: CATEGORY_LABELS.game },
    { key: "bot", label: CATEGORY_LABELS.bot },
    { key: "web", label: CATEGORY_LABELS.web },
    { key: "cloud", label: CATEGORY_LABELS.cloud },
  ];

  const orderPlan = useMemo(() => {
    if (!orderService) return null;
    const plans = data.hostingPlans.filter((p) => p.service_id === orderService.id);
    return plans.find((p) => p.is_popular) || plans[0] || null;
  }, [orderService, data.hostingPlans]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        siteSettings={data.siteSettings}
        navigationItems={data.navigationItems}
        hostingServices={data.hostingServices}
        onGetStarted={() => {
          document.getElementById("catalog-grid")?.scrollIntoView({ behavior: "smooth" });
        }}
      />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <span
              className="inline-flex items-center gap-1.5 text-xs font-bold tracking-widest uppercase px-3.5 py-1.5 rounded-full border border-white/15 bg-white/5"
              style={{ color: "var(--primary-color)" }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Complete Hosting Catalog
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
              Game, Bot, Database & Cloud Hosting
            </h1>
            <p className="text-sm sm:text-base text-white/65">
              High-frequency NVMe infrastructure with game-specific DDoS mitigation, instant
              deployment panels, and transparent pricing across all 14 services.
            </p>
          </div>

          {/* Search & Category Filter Bar */}
          <div className="liquid-glass-elevated p-4 sm:p-5 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-white/45 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search hosting services (e.g. Minecraft, FiveM, Discord Bot, VPS, RDP, Domains)..."
                className="w-full rounded-xl bg-black/50 border border-white/15 pl-11 pr-4 py-3 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[var(--primary-color)]"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setCategory(cat.key)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    category === cat.key
                      ? "hx-btn-primary text-white"
                      : "bg-white/5 hover:bg-white/10 border border-white/10 text-white/75"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Featured Spotlight (only when no search/filter active) */}
          {!search && category === "all" && featuredServices.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold text-white">Featured & Popular Services</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {featuredServices.map((svc, idx) => (
                  <HostingServiceCard
                    key={svc.id}
                    service={svc}
                    currency={currency}
                    index={idx}
                    onOrderNow={(s) => setOrderService(s)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Full Catalog Grid */}
          <div id="catalog-grid" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-white">
                {category === "all" ? "All Hosting Services" : CATEGORY_LABELS[category]}
              </h2>
              <span className="text-xs font-mono text-white/55">{filtered.length} services</span>
            </div>

            {filtered.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map((svc, idx) => (
                  <HostingServiceCard
                    key={svc.id}
                    service={svc}
                    currency={currency}
                    index={idx}
                    onOrderNow={(s) => setOrderService(s)}
                  />
                ))}
              </div>
            ) : (
              <div className="liquid-glass p-10 text-center text-sm text-white/60">
                No hosting services matched &ldquo;{search}&rdquo;. Try searching Minecraft, FiveM,
                Discord Bot, VPS, or Domains.
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer siteSettings={data.siteSettings} navigationItems={data.navigationItems} />

      <ServiceOrderModal
        service={orderService}
        plan={orderPlan}
        addons={data.serverAddons}
        currency={currency}
        onClose={() => setOrderService(null)}
      />
    </div>
  );
}
