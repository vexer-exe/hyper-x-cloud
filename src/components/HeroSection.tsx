"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Globe, Headphones, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { HeroVisual } from "@/components/HeroVisual";
import { StreamingText } from "@/components/ui/streaming-text";
import type { ServerPlan, WebsiteContent } from "@/types/database";

interface HeroSectionProps {
  content?: WebsiteContent;
  plans?: ServerPlan[];
  currency?: string;
  onStartHosting: () => void;
  onSelectPlan?: (plan: ServerPlan) => void;
}

export function HeroSection({
  content,
  plans = [],
  currency = "₹",
  onStartHosting,
  onSelectPlan,
}: HeroSectionProps) {
  const badge = content?.badge || "NEXT-GEN LIQUID CLOUD INFRASTRUCTURE";
  const rawTitle = content?.title || "Hyper X Cloud\nPowering Your Ideas";
  const lines = rawTitle.split("\n");
  const description =
    content?.description ||
    "Deploy ultra-low-latency NVMe cloud servers with hardware-level DDoS protection, glass-smooth telemetry, and instant global scaling.";
  const primaryCta = content?.primary_cta_text || "Start Hosting Free";
  const secondaryCta = content?.secondary_cta_text || "Explore Features";
  const secondaryHref = content?.secondary_cta_href || "#features";

  const trustIndicators =
    (content?.extra_json?.trust_indicators as string[] | undefined) || [
      "99.9% Uptime",
      "Global Servers",
      "Top-Notch Security",
      "24/7 Support",
    ];

  const trustIcons = [Zap, Globe, ShieldCheck, Headphones];

  const renderHighlightedLine = (line: string) => {
    const idx = line.indexOf("X");
    if (idx === -1) return line;
    return (
      <>
        {line.slice(0, idx)}
        <span
          className="inline-block font-black"
          style={{
            color: "var(--primary-color)",
            textShadow: "0 0 36px rgba(var(--glow-rgb), 0.85)",
          }}
        >
          X
        </span>
        {line.slice(idx + 1)}
      </>
    );
  };

  return (
    <section
      id="hero"
      className="relative pt-24 pb-10 sm:pt-28 sm:pb-14 lg:pt-30 lg:pb-16 hx-grid-pattern"
    >
      {/* Ambient cinematic red lighting (contained inside viewport) */}
      <div
        className="pointer-events-none absolute top-0 right-0 w-[340px] sm:w-[520px] h-[340px] sm:h-[520px] rounded-full blur-[140px] opacity-25"
        style={{ background: "radial-gradient(circle, var(--primary-color), transparent 70%)" }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 xl:col-span-6 space-y-5 relative z-20"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 liquid-glass-pill text-xs font-semibold tracking-widest uppercase text-white/90">
              <Sparkles className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--primary-color)" }} />
              <StreamingText text={badge} speed={30} delay={200} />
            </div>

            <h1 className="text-4xl sm:text-5xl xl:text-6xl font-extrabold tracking-tight leading-[1.08] text-white">
              {lines.map((line, i) => (
                <span key={i} className="block">
                  {renderHighlightedLine(line)}
                </span>
              ))}
            </h1>

            <p className="text-base sm:text-lg text-white/70 max-w-xl leading-relaxed">
              <StreamingText text={description} speed={14} delay={500} />
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4 pt-1 relative z-20">
              <button
                type="button"
                onClick={onStartHosting}
                className="hx-btn-primary px-7 py-3.5 rounded-2xl font-semibold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>{primaryCta}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <a
                href={secondaryHref}
                className="liquid-glass px-7 py-3.5 rounded-2xl font-semibold text-sm sm:text-base text-white/90 hover:text-white hover:bg-white/10 transition-all text-center whitespace-nowrap"
              >
                {secondaryCta}
              </a>
            </div>

            {/* Trust Indicators */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {trustIndicators.slice(0, 4).map((label, idx) => {
                const Icon = trustIcons[idx] || CheckCircle2;
                return (
                  <div
                    key={label}
                    className="flex items-center gap-2 text-xs sm:text-sm font-medium text-white/75"
                  >
                    <Icon
                      className="w-4 h-4 shrink-0"
                      style={{ color: "var(--primary-color)" }}
                    />
                    <span>{label}</span>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Right Column: Layered Cinematic Server Scene */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 xl:col-span-6 flex flex-col items-center justify-center relative z-10"
          >
            <HeroVisual
              plans={plans}
              currency={currency}
              onSelectPlan={onSelectPlan}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
