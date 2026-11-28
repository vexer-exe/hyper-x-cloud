"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, Cpu, HardDrive, Network, Sparkles, Wifi } from "lucide-react";
import type { ServerAddon, ServerPlan, WebsiteContent } from "@/types/database";

function AnimatedNumber({ value }: { value: number }) {
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    const start = displayValue;
    const end = value;
    if (start === end) return;
    const duration = 400;
    const startTime = performance.now();

    const frame = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = Math.round(start + (end - start) * ease);
      setDisplayValue(current);

      if (progress < 1) {
        requestAnimationFrame(frame);
      }
    };

    const req = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(req);
  }, [value]);

  return <span>{displayValue.toLocaleString("en-IN")}</span>;
}

interface PricingCardProps {
  plan: ServerPlan;
  currency: string;
  billingCycle: "monthly" | "yearly";
  index: number;
  onSelectPlan: (plan: ServerPlan) => void;
}

function PricingCard({
  plan,
  currency,
  billingCycle,
  index,
  onSelectPlan,
}: PricingCardProps) {
  const price = billingCycle === "yearly" ? plan.yearly_price : plan.monthly_price;
  const periodLabel = billingCycle === "yearly" ? "/year" : "/month";

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      whileHover={{ y: -6 }}
      className={`relative flex flex-col justify-between p-6 sm:p-7 ${
        plan.is_popular ? "liquid-glass-elevated" : "liquid-glass"
      }`}
    >
      {/* Top Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-white/55">
              {plan.subtitle || "Cloud Plan"}
            </span>
            <h3 className="text-2xl font-extrabold text-white tracking-tight mt-0.5">
              {plan.name}
            </h3>
          </div>

          {plan.is_popular && (
            <span
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider text-white border border-white/25 shrink-0"
              style={{
                background:
                  "linear-gradient(135deg, var(--primary-color), var(--secondary-color))",
                boxShadow: "0 0 20px rgba(var(--glow-rgb), 0.6)",
              }}
            >
              <Sparkles className="w-3 h-3" />
              Most Popular
            </span>
          )}
        </div>

        {/* Price with Rolling Counter Animation */}
        <div className="flex items-baseline gap-1.5 pt-1">
          <span className="text-4xl font-extrabold text-white font-mono flex items-center">
            <span>{currency}</span>
            <AnimatedNumber value={price} />
          </span>
          <span className="text-sm text-white/60">{periodLabel}</span>
        </div>

        <p className="text-sm text-white/65 leading-relaxed">{plan.description}</p>

        {/* Specifications */}
        <div className="grid grid-cols-2 gap-2 pt-2 text-xs text-white/85">
          <div className="flex items-center gap-2 bg-white/[0.04] rounded-xl px-3 py-2.5 border border-white/10">
            <Cpu className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--primary-color)" }} />
            <span className="truncate">{plan.cpu_cores}</span>
          </div>
          <div className="flex items-center gap-2 bg-white/[0.04] rounded-xl px-3 py-2.5 border border-white/10">
            <Network className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--primary-color)" }} />
            <span className="truncate">{plan.ram}</span>
          </div>
          <div className="flex items-center gap-2 bg-white/[0.04] rounded-xl px-3 py-2.5 border border-white/10">
            <HardDrive className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--primary-color)" }} />
            <span className="truncate">{plan.ssd_storage}</span>
          </div>
          <div className="flex items-center gap-2 bg-white/[0.04] rounded-xl px-3 py-2.5 border border-white/10">
            <Wifi className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--primary-color)" }} />
            <span className="truncate">{plan.bandwidth}</span>
          </div>
        </div>

        {/* Features List */}
        <ul className="space-y-2 pt-3 border-t border-white/10">
          {plan.custom_features.map((feature) => (
            <li key={feature} className="flex items-start gap-2.5 text-xs sm:text-sm text-white/80">
              <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* CTA Button */}
      <div className="pt-6 mt-6 border-t border-white/10">
        <button
          type="button"
          onClick={() => onSelectPlan(plan)}
          className={`w-full py-3 px-5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
            plan.is_popular
              ? "hx-btn-primary"
              : "bg-white/10 hover:bg-white/15 border border-white/20 text-white"
          }`}
        >
          <span>Get Started</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}

export function ServerPricingSection({
  plans,
  currency,
  content,
  onSelectPlan,
}: {
  plans: ServerPlan[];
  addons?: ServerAddon[];
  currency: string;
  content?: WebsiteContent;
  onSelectPlan: (plan: ServerPlan) => void;
}) {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");

  const badge = content?.badge || "MODULAR SERVER ARCHITECTURE";
  const title = content?.title || "Transparent Cloud Pricing";
  const description =
    content?.description ||
    "Choose your ideal compute tier with transparent monthly or yearly billing, then customize OS, region, and add-ons.";

  return (
    <section id="pricing" className="py-20 sm:py-28 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-4">
          <span
            className="inline-block text-xs font-bold tracking-widest uppercase px-3.5 py-1.5 rounded-full border border-white/15 bg-white/5"
            style={{ color: "var(--primary-color)" }}
          >
            {badge}
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
            {title}
          </h2>
          <p className="text-sm sm:text-base text-white/65">{description}</p>

          {/* Billing Toggle */}
          <div className="pt-3 flex justify-center">
            <div className="liquid-glass-pill p-1.5 inline-flex items-center gap-1">
              <button
                type="button"
                onClick={() => setBillingCycle("monthly")}
                className={`px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  billingCycle === "monthly"
                    ? "hx-btn-primary text-white"
                    : "text-white/65 hover:text-white"
                }`}
              >
                Monthly Billing
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle("yearly")}
                className={`px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  billingCycle === "yearly"
                    ? "hx-btn-primary text-white"
                    : "text-white/65 hover:text-white"
                }`}
              >
                <span>Yearly Billing</span>
                <motion.span
                  animate={
                    billingCycle === "yearly"
                      ? {
                          scale: [1, 1.15, 1],
                          boxShadow: [
                            "0 0 0px rgba(16, 185, 129, 0)",
                            "0 0 16px rgba(16, 185, 129, 0.8)",
                            "0 0 6px rgba(16, 185, 129, 0.4)",
                          ],
                        }
                      : { scale: 1, boxShadow: "none" }
                  }
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/25 text-emerald-300 border border-emerald-400/40 font-bold"
                >
                  Save 20%
                </motion.span>
              </button>
            </div>
          </div>
        </div>

        {/* Clean Liquid Glass Pricing Cards (No Server Images) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {plans.map((plan, idx) => (
            <PricingCard
              key={plan.id}
              plan={plan}
              currency={currency}
              billingCycle={billingCycle}
              index={idx}
              onSelectPlan={onSelectPlan}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
