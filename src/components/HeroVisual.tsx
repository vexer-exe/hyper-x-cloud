"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Cpu, HardDrive, Network, Server } from "lucide-react";
import { ServerTower } from "@/components/ServerTower";
import type { ServerPlan } from "@/types/database";

interface HeroVisualProps {
  plans: ServerPlan[];
  currency: string;
  onSelectPlan?: (plan: ServerPlan) => void;
}

type TowerId = "starter" | "pro" | "enterprise";

export function HeroVisual({ plans, currency, onSelectPlan }: HeroVisualProps) {
  const [hoveredId, setHoveredId] = useState<TowerId | null>(null);

  const starterPlan = plans[0];
  const proPlan = plans[1] || plans[0];
  const enterprisePlan = plans[2] || plans[plans.length - 1] || plans[0];

  const activePlan =
    hoveredId === "starter"
      ? starterPlan
      : hoveredId === "pro"
      ? proPlan
      : hoveredId === "enterprise"
      ? enterprisePlan
      : null;

  return (
    <div className="w-full flex flex-col items-center overflow-visible">
      {/* Dedicated Layered Hero Illustration Container (Strict Back-to-Front Z-Index) */}
      <div
        className="relative w-full max-w-[620px] aspect-[16/11] sm:aspect-[16/10.5] select-none overflow-visible"
        style={{ perspective: 1200 }}
      >
        {/* Layer 2: Ambient Red Lighting & Background Glow */}
        <div
          className="pointer-events-none absolute inset-4 rounded-full blur-[85px] opacity-40 z-[1]"
          style={{
            background:
              "radial-gradient(circle, rgba(var(--primary-rgb), 0.58) 0%, rgba(var(--secondary-rgb), 0.28) 55%, transparent 82%)",
          }}
        />

        {/* Layer 3: Cloud Image (Centered behind the 3 towers, X clearly visible) */}
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute top-[1%] left-[48%] -translate-x-1/2 w-[66%] z-[2]"
        >
          <img
            src="/images/hero/cloud.png"
            alt="Hyper X Cloud"
            className="w-full h-auto object-contain"
            style={{
              filter: "drop-shadow(0 0 28px rgba(var(--glow-rgb), 0.45))",
            }}
          />
        </motion.div>

        {/* Layer 4: Back Portion of Orbit Rings (behind the servers) */}
        <div className="pointer-events-none absolute bottom-[3%] left-1/2 -translate-x-1/2 w-[90%] z-[3] opacity-75">
          <img
            src="/images/hero/orbit-ring-base.png"
            alt=""
            className="w-full h-auto object-contain"
          />
        </div>

        {/* Layer 5: Three Separate Server Towers (Positioned higher for clear visibility) */}
        <ServerTower
          plan={starterPlan}
          fallbackName="Starter"
          imageSrc="/images/hero/server-starter.png"
          positionClass="bottom-[18%] left-[15%] w-[21%]"
          zIndexClass="z-[9]"
          floatDuration={4.4}
          isDimmed={hoveredId !== null && hoveredId !== "starter"}
          onHoverChange={(h) => setHoveredId(h ? "starter" : null)}
          onSelect={() => starterPlan && onSelectPlan?.(starterPlan)}
        />

        <ServerTower
          plan={proPlan}
          fallbackName="Pro"
          imageSrc="/images/hero/server-pro.png"
          positionClass="bottom-[14%] left-[46%] -translate-x-1/2 w-[29%]"
          zIndexClass="z-[12]"
          floatDuration={4.9}
          isPopularHighlight
          isDimmed={hoveredId !== null && hoveredId !== "pro"}
          onHoverChange={(h) => setHoveredId(h ? "pro" : null)}
          onSelect={() => proPlan && onSelectPlan?.(proPlan)}
        />

        <ServerTower
          plan={enterprisePlan}
          fallbackName="Enterprise"
          imageSrc="/images/hero/server-enterprise.png"
          positionClass="bottom-[18%] right-[13%] w-[24%]"
          zIndexClass="z-[10]"
          floatDuration={5.2}
          isDimmed={hoveredId !== null && hoveredId !== "enterprise"}
          onHoverChange={(h) => setHoveredId(h ? "enterprise" : null)}
          onSelect={() => enterprisePlan && onSelectPlan?.(enterprisePlan)}
        />

        {/* Layer 4b: Orbit Ring Large (placed behind the server towers) */}
        <div className="pointer-events-none absolute bottom-[1%] left-1/2 -translate-x-1/2 w-[84%] z-[4] opacity-75">
          <img
            src="/images/hero/orbit-ring-large.png"
            alt=""
            className="w-full h-auto object-contain"
          />
        </div>

        {/* Layer 7: Floating Glass Panels (positioned in upper air beside cloud, like reference) */}
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none hidden sm:block absolute top-[12%] left-[6%] w-[14%] z-[16] opacity-95"
        >
          <img
            src="/images/hero/glass-panel-left.png"
            alt=""
            className="w-full h-auto object-contain"
          />
        </motion.div>

        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 5.4, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none hidden sm:block absolute top-[16%] right-[4%] w-[15%] z-[16] opacity-95"
        >
          <img
            src="/images/hero/glass-panel-right.png"
            alt=""
            className="w-full h-auto object-contain"
          />
        </motion.div>

        {/* Layer 7b: Subtle Foreground Particles & Light Trails */}
        <motion.div
          animate={{ opacity: [0.55, 0.8, 0.55] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute bottom-[3%] left-1/2 -translate-x-1/2 w-[74%] z-[17]"
        >
          <img
            src="/images/hero/red-particles-and-light-trails.png"
            alt=""
            className="w-full h-auto object-contain"
          />
        </motion.div>
      </div>

      {/* Layer 8: Interactive Server Pricing UI (Compact Liquid Glass panel below cluster) */}
      <div className="w-full max-w-[600px] mt-2 min-h-[76px] relative z-[25]">
        <AnimatePresence mode="wait">
          {activePlan ? (
            <motion.div
              key={activePlan.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="liquid-glass-elevated p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Server className="w-4 h-4 shrink-0" style={{ color: "var(--primary-color)" }} />
                  <span className="text-sm font-extrabold text-white">{activePlan.name}</span>
                  <span className="text-xs text-white/55 font-mono">{activePlan.subtitle}</span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-white/75">
                  <span className="flex items-center gap-1">
                    <Cpu className="w-3.5 h-3.5" style={{ color: "var(--primary-color)" }} />
                    {activePlan.cpu_cores}
                  </span>
                  <span className="flex items-center gap-1">
                    <Network className="w-3.5 h-3.5" style={{ color: "var(--primary-color)" }} />
                    {activePlan.ram}
                  </span>
                  <span className="flex items-center gap-1">
                    <HardDrive className="w-3.5 h-3.5" style={{ color: "var(--primary-color)" }} />
                    {activePlan.ssd_storage}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                <div className="text-right">
                  <span className="text-xl font-extrabold text-white font-mono">
                    {currency}
                    {activePlan.monthly_price}
                  </span>
                  <span className="text-xs text-white/55">/mo</span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectPlan?.(activePlan)}
                  className="hx-btn-primary px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <span>Configure</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="hover-prompt"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="liquid-glass px-4 py-3 flex items-center justify-between gap-3 text-xs text-white/70"
            >
              <span>Hover or tap any server tower above to inspect live specs & pricing</span>
              <span
                className="font-mono font-semibold whitespace-nowrap"
                style={{ color: "var(--primary-color)" }}
              >
                3 Active Tiers
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
