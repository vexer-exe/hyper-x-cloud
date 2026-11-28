"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { getServiceHref, ServiceIcon } from "@/components/ServiceIcon";
import type { HostingService } from "@/types/database";

interface HostingServiceCardProps {
  service: HostingService;
  currency: string;
  index?: number;
  onOrderNow?: (service: HostingService) => void;
}

export function HostingServiceCard({
  service,
  currency,
  index = 0,
  onOrderNow,
}: HostingServiceCardProps) {
  const href = getServiceHref(service.slug);

  const renderPrice = () => {
    if (service.pricing_status === "coming_soon") {
      return <span className="text-sm font-bold text-amber-300">Coming Soon</span>;
    }
    if (service.pricing_status === "contact" || service.starting_price <= 0) {
      return <span className="text-sm font-bold text-white/85">Contact for Pricing</span>;
    }
    return (
      <div className="flex items-baseline gap-1">
        <span className="text-xs text-white/55">From</span>
        <span className="text-xl font-extrabold font-mono text-white">
          {currency}
          {service.starting_price}
        </span>
        <span className="text-xs text-white/55">/mo</span>
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.04, 0.24) }}
      whileHover={{ y: -4 }}
      className="liquid-glass p-6 flex flex-col justify-between gap-5"
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div
            className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl flex items-center justify-center border border-white/20 shrink-0 p-2 overflow-hidden relative shadow-lg"
            style={{
              background:
                "linear-gradient(145deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.05) 55%, rgba(var(--primary-rgb), 0.22) 100%)",
              boxShadow:
                "0 10px 25px -5px rgba(0,0,0,0.7), 0 0 24px rgba(var(--glow-rgb), 0.28), inset 0 1px 0 rgba(255,255,255,0.35)",
            }}
          >
            <ServiceIcon iconKey={service.icon_key} iconUrl={service.icon_url} className="w-12 h-12 sm:w-14 sm:h-14" />
          </div>

          <div className="flex flex-wrap justify-end gap-1.5">
            {service.is_popular && (
              <span
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider text-white border border-white/25"
                style={{
                  background:
                    "linear-gradient(135deg, var(--primary-color), var(--secondary-color))",
                }}
              >
                <Sparkles className="w-2.5 h-2.5" />
                Popular
              </span>
            )}
            {service.is_featured && !service.is_popular && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/10 border border-white/15 text-white/80">
                Featured
              </span>
            )}
            {service.pricing_status === "coming_soon" && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 border border-amber-400/30 text-amber-200">
                Coming Soon
              </span>
            )}
          </div>
        </div>

        <div>
          <h3 className="text-lg font-extrabold text-white tracking-tight">{service.name}</h3>
          <p className="text-xs sm:text-sm text-white/65 mt-1.5 leading-relaxed">
            {service.short_description}
          </p>
        </div>

        <div className="pt-1">{renderPrice()}</div>

        <ul className="space-y-1.5 pt-3 border-t border-white/10">
          {service.features.slice(0, 5).map((feat) => (
            <li key={feat} className="flex items-center gap-2 text-xs text-white/75">
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center gap-2.5 pt-2">
        <Link
          href={href}
          className="flex-1 hx-btn-primary py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
        >
          <span>View Plans</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
        {onOrderNow && service.pricing_status !== "coming_soon" && (
          <button
            type="button"
            onClick={() => onOrderNow(service)}
            className="py-2.5 px-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white cursor-pointer transition-colors"
          >
            Order
          </button>
        )}
      </div>
    </motion.div>
  );
}
