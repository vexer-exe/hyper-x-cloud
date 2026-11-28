"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Cpu, Globe, HardDrive, Network, Sparkles, Wifi } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FaqSection } from "@/components/FaqSection";
import { CATEGORY_LABELS, ServiceIcon } from "@/components/ServiceIcon";
import { ServiceOrderModal } from "@/components/ServiceOrderModal";
import type { HostingService, HostingServicePlan, PublicSitePayload } from "@/types/database";

export function ServiceDetailClient({
  data,
  service,
  plans,
}: {
  data: PublicSitePayload;
  service: HostingService;
  plans: HostingServicePlan[];
}) {
  const [billing, setBilling] = useState<"monthly" | "quarterly" | "yearly">("monthly");
  const [selectedPlan, setSelectedPlan] = useState<HostingServicePlan | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const currency = data.siteSettings.currency_symbol || "₹";

  const getPlanPrice = (p: HostingServicePlan) => {
    if (billing === "quarterly") return p.quarterly_price || p.monthly_price * 3;
    if (billing === "yearly") return p.yearly_price || p.monthly_price * 10;
    return p.monthly_price;
  };
  const suffix = billing === "quarterly" ? "/3 mo" : billing === "yearly" ? "/year" : "/month";

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        siteSettings={data.siteSettings}
        navigationItems={data.navigationItems}
        hostingServices={data.hostingServices}
        onGetStarted={() => {
          setSelectedPlan(plans.find((p) => p.is_popular) || plans[0] || null);
          setModalOpen(true);
        }}
      />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {/* Breadcrumb & Hero */}
          <div className="space-y-6">
            <Link
              href="/hosting"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/60 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to All Hosting Services
            </Link>

            <div className="liquid-glass-elevated p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="space-y-4 max-w-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/5 border border-white/15 flex items-center justify-center p-2.5 overflow-hidden shrink-0">
                    <ServiceIcon iconKey={service.icon_key} iconUrl={service.icon_url} className="w-12 h-12 sm:w-15 sm:h-15" />
                  </div>
                  <div>
                    <span
                      className="text-[11px] font-bold uppercase tracking-widest"
                      style={{ color: "var(--primary-color)" }}
                    >
                      {CATEGORY_LABELS[service.category]}
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
                      {service.name}
                    </h1>
                  </div>
                </div>
                <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                  {service.description || service.short_description}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {service.server_locations.map((loc) => (
                    <span
                      key={loc}
                      className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/80"
                    >
                      <Globe className="w-3 h-3" style={{ color: "var(--primary-color)" }} />
                      {loc}
                    </span>
                  ))}
                </div>
              </div>

              <div className="liquid-glass p-5 min-w-[240px] space-y-3">
                <div className="text-xs text-white/55">Starting From</div>
                {service.pricing_status === "coming_soon" ? (
                  <div className="text-2xl font-extrabold text-amber-300">Coming Soon</div>
                ) : service.pricing_status === "contact" || service.starting_price <= 0 ? (
                  <div className="text-xl font-extrabold text-white">Contact for Pricing</div>
                ) : (
                  <div className="text-3xl font-extrabold font-mono text-white">
                    {currency}
                    {service.starting_price}
                    <span className="text-xs font-normal text-white/55">/mo</span>
                  </div>
                )}
                <a
                  href="#service-plans"
                  className="w-full hx-btn-primary py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <span>Compare Plans</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Plans Section */}
          <div id="service-plans" className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                  {service.name} Plans
                </h2>
                <p className="text-xs sm:text-sm text-white/60">
                  Select a billing period and configure add-ons on checkout.
                </p>
              </div>

              <div className="liquid-glass-pill p-1 inline-flex items-center gap-1 self-start">
                {(["monthly", "quarterly", "yearly"] as const).map((cycle) => (
                  <button
                    key={cycle}
                    type="button"
                    onClick={() => setBilling(cycle)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize cursor-pointer ${
                      billing === cycle ? "hx-btn-primary text-white" : "text-white/65 hover:text-white"
                    }`}
                  >
                    {cycle}
                  </button>
                ))}
              </div>
            </div>

            {plans.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {plans.map((plan) => (
                  <div
                    key={plan.id}
                    className={`p-6 flex flex-col justify-between gap-5 ${
                      plan.is_popular ? "liquid-glass-elevated" : "liquid-glass"
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-xl font-extrabold text-white">{plan.name}</h3>
                        {plan.is_popular && (
                          <span
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider text-white border border-white/25"
                            style={{
                              background:
                                "linear-gradient(135deg, var(--primary-color), var(--secondary-color))",
                            }}
                          >
                            <Sparkles className="w-2.5 h-2.5" /> Popular
                          </span>
                        )}
                      </div>

                      <div className="text-3xl font-extrabold font-mono text-white">
                        {currency}
                        {getPlanPrice(plan).toLocaleString("en-IN")}
                        <span className="text-xs font-normal text-white/55 ml-1">{suffix}</span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs text-white/85">
                        <div className="bg-white/[0.04] rounded-xl p-2.5 border border-white/10 flex items-center gap-2">
                          <Cpu className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--primary-color)" }} />
                          <span className="truncate">{plan.cpu}</span>
                        </div>
                        <div className="bg-white/[0.04] rounded-xl p-2.5 border border-white/10 flex items-center gap-2">
                          <Network className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--primary-color)" }} />
                          <span className="truncate">{plan.ram}</span>
                        </div>
                        <div className="bg-white/[0.04] rounded-xl p-2.5 border border-white/10 flex items-center gap-2">
                          <HardDrive className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--primary-color)" }} />
                          <span className="truncate">{plan.storage}</span>
                        </div>
                        <div className="bg-white/[0.04] rounded-xl p-2.5 border border-white/10 flex items-center gap-2">
                          <Wifi className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--primary-color)" }} />
                          <span className="truncate">{plan.bandwidth}</span>
                        </div>
                      </div>

                      {Object.keys(plan.custom_specs || {}).length > 0 && (
                        <div className="space-y-1.5 pt-2 border-t border-white/10 text-xs">
                          {Object.entries(plan.custom_specs).map(([k, v]) => (
                            <div key={k} className="flex justify-between text-white/75">
                              <span className="text-white/50">{k}</span>
                              <span className="font-semibold text-white">{v}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={plan.status === "coming_soon"}
                      onClick={() => {
                        setSelectedPlan(plan);
                        setModalOpen(true);
                      }}
                      className="w-full hx-btn-primary py-3 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50"
                    >
                      {plan.status === "coming_soon" ? "Coming Soon" : "Order Now"}
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="liquid-glass p-8 text-center text-sm text-white/65">
                Custom enterprise plans available. Click Get Started to submit a configuration request.
              </div>
            )}
          </div>

          {/* Features & Add-ons */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="liquid-glass p-6 space-y-4">
              <h3 className="text-lg font-extrabold text-white">Included Service Features</h3>
              <ul className="space-y-2.5">
                {service.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-sm text-white/80">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="liquid-glass p-6 space-y-4">
              <h3 className="text-lg font-extrabold text-white">Available Optional Add-ons</h3>
              <div className="space-y-2.5">
                {data.serverAddons.slice(0, 5).map((addon) => (
                  <div
                    key={addon.id}
                    className="flex items-center justify-between text-xs sm:text-sm bg-white/[0.03] border border-white/10 rounded-xl px-3.5 py-2.5"
                  >
                    <span className="text-white/85 font-medium">{addon.name}</span>
                    <span className="font-mono font-bold text-white">
                      +{currency}
                      {addon.price}/{addon.billing_type}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* FAQ */}
          <FaqSection items={data.faqItems} content={data.websiteContent.faq} />
        </div>
      </main>

      <Footer siteSettings={data.siteSettings} navigationItems={data.navigationItems} />

      <ServiceOrderModal
        service={modalOpen ? service : null}
        plan={selectedPlan}
        addons={data.serverAddons}
        currency={currency}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
