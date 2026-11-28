"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Cpu, Globe, HardDrive, Network, Server, Zap } from "lucide-react";
import type { ServerPlan } from "@/types/database";

interface HeroServerClusterProps {
  plans: ServerPlan[];
  currency: string;
  onSelectPlan?: (plan: ServerPlan) => void;
}

type TowerKey = "left" | "center" | "right";

export function HeroServerCluster({ plans, currency, onSelectPlan }: HeroServerClusterProps) {
  const [hovered, setHovered] = useState<TowerKey | null>(null);

  const leftPlan = plans[0];
  const centerPlan = plans[1] || plans[0];
  const rightPlan = plans[2] || plans[plans.length - 1] || plans[0];

  const activePlan =
    hovered === "left"
      ? leftPlan
      : hovered === "center"
      ? centerPlan
      : hovered === "right"
      ? rightPlan
      : null;

  const towerStyle = (key: TowerKey) => {
    const isThis = hovered === key;
    const isDimmed = hovered !== null && !isThis;
    return {
      filter: isThis
        ? "drop-shadow(0 18px 34px rgba(var(--glow-rgb), 0.7)) brightness(1.12)"
        : "drop-shadow(0 18px 28px rgba(0, 0, 0, 0.85))",
      opacity: isDimmed ? 0.72 : 1,
    };
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Transparent Multi-Layer Server Cluster Stage */}
      <div className="relative w-full max-w-[680px] aspect-[4/3] sm:aspect-[16/11] flex items-center justify-center select-none">
        {/* Ambient radial glow behind the cluster (no box/card background) */}
        <div
          className="pointer-events-none absolute inset-0 m-auto w-[80%] h-[75%] rounded-full blur-[90px] opacity-35"
          style={{
            background:
              "radial-gradient(circle, rgba(var(--primary-rgb), 0.55) 0%, rgba(var(--secondary-rgb), 0.25) 55%, transparent 80%)",
          }}
        />

        {/* Subtle glowing floor ring grounding the 3 towers */}
        <div
          className="pointer-events-none absolute bottom-[6%] left-1/2 -translate-x-1/2 w-[82%] h-[12%] rounded-full border border-white/20"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(var(--primary-rgb), 0.28) 0%, transparent 72%)",
            boxShadow: "0 0 36px rgba(var(--glow-rgb), 0.4)",
          }}
        />

        {/* Top X Cloud Layer */}
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute top-[2%] left-1/2 -translate-x-1/2 w-[68%] z-20"
        >
          <img
            src="/images/hero-cloud.png"
            alt="Hyper X Cloud Emblem"
            className="w-full h-auto object-contain"
            style={{
              filter: "drop-shadow(0 0 28px rgba(var(--glow-rgb), 0.55))",
            }}
          />
        </motion.div>

        {/* Left Server Tower (Starter) */}
        <motion.button
          type="button"
          aria-label={leftPlan ? `Inspect ${leftPlan.name} server` : "Inspect left server"}
          onMouseEnter={() => setHovered("left")}
          onMouseLeave={() => setHovered(null)}
          onFocus={() => setHovered("left")}
          onBlur={() => setHovered(null)}
          onClick={() => leftPlan && onSelectPlan?.(leftPlan)}
          animate={{
            y: hovered === "left" ? -14 : 0,
            scale: hovered === "left" ? 1.05 : 1,
          }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="absolute bottom-[10%] left-[14%] w-[21%] z-10 cursor-pointer focus:outline-none"
          style={towerStyle("left")}
        >
          <img
            src="/images/hero-server-left.png"
            alt={leftPlan?.name || "Starter Server Tower"}
            className="w-full h-auto object-contain"
          />
          {leftPlan && (
            <span
              className={`mt-1 inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border transition-all ${
                hovered === "left"
                  ? "bg-white/20 border-white/40 text-white"
                  : "bg-black/50 border-white/15 text-white/70"
              }`}
            >
              {leftPlan.name}
            </span>
          )}
        </motion.button>

        {/* Center Server Tower (Pro - Hero Centerpiece) */}
        <motion.button
          type="button"
          aria-label={centerPlan ? `Inspect ${centerPlan.name} server` : "Inspect center server"}
          onMouseEnter={() => setHovered("center")}
          onMouseLeave={() => setHovered(null)}
          onFocus={() => setHovered("center")}
          onBlur={() => setHovered(null)}
          onClick={() => centerPlan && onSelectPlan?.(centerPlan)}
          animate={{
            y: hovered === "center" ? -14 : 0,
            scale: hovered === "center" ? 1.05 : 1,
          }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="absolute bottom-[8%] left-1/2 -translate-x-1/2 w-[31%] z-30 cursor-pointer focus:outline-none"
          style={towerStyle("center")}
        >
          <img
            src="/images/hero-server-center.png"
            alt={centerPlan?.name || "Pro Server Tower"}
            className="w-full h-auto object-contain"
          />
          {centerPlan && (
            <span
              className={`mt-1 inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border transition-all ${
                hovered === "center"
                  ? "hx-btn-primary border-white/40 text-white"
                  : "bg-black/60 border-white/20 text-white/85"
              }`}
            >
              {centerPlan.name}
            </span>
          )}
        </motion.button>

        {/* Right Server Tower (Enterprise) */}
        <motion.button
          type="button"
          aria-label={rightPlan ? `Inspect ${rightPlan.name} server` : "Inspect right server"}
          onMouseEnter={() => setHovered("right")}
          onMouseLeave={() => setHovered(null)}
          onFocus={() => setHovered("right")}
          onBlur={() => setHovered(null)}
          onClick={() => rightPlan && onSelectPlan?.(rightPlan)}
          animate={{
            y: hovered === "right" ? -14 : 0,
            scale: hovered === "right" ? 1.05 : 1,
          }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="absolute bottom-[10%] right-[14%] w-[24%] z-10 cursor-pointer focus:outline-none"
          style={towerStyle("right")}
        >
          <img
            src="/images/hero-server-right.png"
            alt={rightPlan?.name || "Enterprise Server Tower"}
            className="w-full h-auto object-contain"
          />
          {rightPlan && (
            <span
              className={`mt-1 inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border transition-all ${
                hovered === "right"
                  ? "bg-white/20 border-white/40 text-white"
                  : "bg-black/50 border-white/15 text-white/70"
              }`}
            >
              {rightPlan.name}
            </span>
          )}
        </motion.button>
      </div>

      {/* Dedicated Non-Overlapping Hover Details / Telemetry Slot Below Cluster */}
      <div className="w-full max-w-[660px] mt-3 min-h-[84px] relative z-20">
        <AnimatePresence mode="wait">
          {activePlan ? (
            <motion.div
              key={activePlan.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="liquid-glass-elevated p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Server className="w-4 h-4 shrink-0" style={{ color: "var(--primary-color)" }} />
                  <span className="text-sm font-extrabold text-white">{activePlan.name}</span>
                  <span className="text-xs text-white/55 font-mono">
                    {activePlan.subtitle}
                  </span>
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
              key="default-telemetry"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 xl:gap-3"
            >
              <div className="liquid-glass px-3 xl:px-4 py-3 flex items-center gap-2.5 xl:gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399] shrink-0" />
                <div className="min-w-0">
                  <div className="text-[10px] xl:text-[11px] text-white/55 font-medium whitespace-nowrap">
                    Cluster Uptime
                  </div>
                  <div className="text-xs xl:text-sm font-bold text-white font-mono whitespace-nowrap">
                    99.98% SLA
                  </div>
                </div>
              </div>

              <div className="liquid-glass px-3 xl:px-4 py-3 flex items-center gap-2.5 xl:gap-3">
                <Zap className="w-4 h-4 shrink-0" style={{ color: "var(--primary-color)" }} />
                <div className="min-w-0">
                  <div className="text-[10px] xl:text-[11px] text-white/55 font-medium whitespace-nowrap">
                    NVMe Speed
                  </div>
                  <div className="text-xs xl:text-sm font-bold text-white font-mono whitespace-nowrap">
                    12.4 GB/s
                  </div>
                </div>
              </div>

              <div className="liquid-glass px-3 xl:px-4 py-3 flex items-center gap-2.5 xl:gap-3">
                <Globe className="w-4 h-4 shrink-0" style={{ color: "var(--primary-color)" }} />
                <div className="min-w-0">
                  <div className="text-[10px] xl:text-[11px] text-white/55 font-medium whitespace-nowrap">
                    Global Edge
                  </div>
                  <div className="text-xs xl:text-sm font-bold text-white font-mono whitespace-nowrap">
                    11ms Latency
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
