"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Activity, ArrowRight, CheckCircle2, Cpu, HardDrive, Server, Shield } from "lucide-react";
import type { ServerFeature, WebsiteContent } from "@/types/database";

interface WhyChooseUsProps {
  content?: WebsiteContent;
  features: ServerFeature[];
}

export function WhyChooseUs({ content, features }: WhyChooseUsProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "nodes" | "storage" | "firewall">("overview");
  const checklist = features.filter((f) => f.section === "why_choose_us");

  const badge = content?.badge || "ENGINEERED FOR VELOCITY";
  const titleLines = (content?.title || "Built for Performance.\nDesigned for You.").split("\n");
  const description =
    content?.description ||
    "Experience bare-metal speed wrapped in an Apple-grade Liquid Glass control plane. Monitor CPU thermals, NVMe throughput, and edge routing in real time.";
  const ctaText = content?.primary_cta_text || "Learn More";
  const ctaHref = content?.primary_cta_href || "#pricing";

  const uptimePercent = (content?.extra_json?.uptime_percent as string) || "99.98%";
  const activeNodes = (content?.extra_json?.active_nodes as string) || "1,420+";
  const avgLatency = (content?.extra_json?.avg_latency as string) || "11ms";

  const sidebarItems = [
    { key: "overview" as const, label: "Overview", icon: Activity },
    { key: "nodes" as const, label: "Nodes", icon: Server },
    { key: "storage" as const, label: "NVMe", icon: HardDrive },
    { key: "firewall" as const, label: "WAF", icon: Shield },
  ];

  return (
    <section id="why-us" className="py-16 sm:py-24 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left: Floating Hosting Dashboard Preview */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6"
          >
            <div className="liquid-glass-elevated p-4 sm:p-6 relative overflow-hidden">
              {/* Top Status Bar */}
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-white">
                    Cluster Status: Online
                  </span>
                </div>
                <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-white/70">
                  EPYC-9654 • {avgLatency}
                </span>
              </div>

              <div className="grid grid-cols-12 gap-4">
                {/* Navigation Sidebar */}
                <div className="col-span-4 sm:col-span-3 space-y-1.5">
                  {sidebarItems.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setActiveTab(item.key)}
                        className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                          active
                            ? "text-white bg-white/12 border border-white/20"
                            : "text-white/55 hover:text-white hover:bg-white/5"
                        }`}
                        style={
                          active
                            ? { boxShadow: "0 0 16px rgba(var(--glow-rgb), 0.25)" }
                            : undefined
                        }
                      >
                        <Icon
                          className="w-3.5 h-3.5 shrink-0"
                          style={active ? { color: "var(--primary-color)" } : undefined}
                        />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Main Telemetry Pane */}
                <div className="col-span-8 sm:col-span-9 space-y-4">
                  {/* Performance Graph */}
                  <div className="rounded-2xl bg-black/40 border border-white/10 p-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-medium text-white/60">
                        {activeTab === "overview" && "Real-Time Network & CPU Throughput"}
                        {activeTab === "nodes" && "Active Edge Nodes Load"}
                        {activeTab === "storage" && "NVMe Gen5 IOPS Performance"}
                        {activeTab === "firewall" && "DDoS Scrubbing & Mitigated Requests"}
                      </span>
                      <span
                        className="text-xs font-mono font-semibold"
                        style={{ color: "var(--primary-color)" }}
                      >
                        98.4% Optimal
                      </span>
                    </div>

                    <svg viewBox="0 0 320 90" className="w-full h-24 overflow-visible">
                      <defs>
                        <linearGradient id="hxChartGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--primary-color)" stopOpacity="0.55" />
                          <stop offset="100%" stopColor="var(--primary-color)" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M0 72 C 35 66, 55 42, 90 48 C 125 54, 145 24, 180 30 C 215 36, 240 16, 275 22 C 295 26, 308 14, 320 12 L 320 90 L 0 90 Z"
                        fill="url(#hxChartGrad)"
                      />
                      <path
                        d="M0 72 C 35 66, 55 42, 90 48 C 125 54, 145 24, 180 30 C 215 36, 240 16, 275 22 C 295 26, 308 14, 320 12"
                        fill="none"
                        stroke="var(--primary-color)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>

                  {/* Uptime & Resource Cards */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5">
                      <div className="text-[11px] text-white/50 mb-1">Verified Uptime</div>
                      <div className="text-xl font-extrabold text-white font-mono">
                        {uptimePercent}
                      </div>
                      <div className="text-[11px] text-emerald-400 mt-0.5">Zero unplanned downtime</div>
                    </div>

                    <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5">
                      <div className="text-[11px] text-white/50 mb-1">Active Edge Nodes</div>
                      <div className="text-xl font-extrabold text-white font-mono flex items-center gap-2">
                        <Cpu className="w-4 h-4" style={{ color: "var(--primary-color)" }} />
                        <span>{activeNodes}</span>
                      </div>
                      <div className="text-[11px] text-white/55 mt-0.5">32 Global Regions</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right: Copy & Checklist */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 space-y-6"
          >
            <span
              className="inline-block text-xs font-bold tracking-widest uppercase px-3.5 py-1.5 rounded-full border border-white/15 bg-white/5"
              style={{ color: "var(--primary-color)" }}
            >
              {badge}
            </span>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              {titleLines.map((line, i) => (
                <span key={i} className="block">
                  {line}
                </span>
              ))}
            </h2>

            <p className="text-base text-white/70 leading-relaxed">{description}</p>

            <ul className="space-y-3 pt-1">
              {checklist.map((item) => (
                <li key={item.id} className="flex items-start gap-3 text-sm sm:text-base text-white/85">
                  <CheckCircle2
                    className="w-5 h-5 shrink-0 mt-0.5"
                    style={{ color: "var(--primary-color)" }}
                  />
                  <span>{item.title}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <a
                href={ctaHref}
                className="inline-flex items-center gap-2 hx-btn-primary px-6 py-3 rounded-2xl text-sm font-semibold"
              >
                <span>{ctaText}</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
