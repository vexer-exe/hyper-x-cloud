"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Cpu,
  Database,
  Globe,
  HardDrive,
  Headphones,
  Lock,
  Server,
  ShieldCheck,
  Sliders,
  Zap,
} from "lucide-react";
import type { ServerFeature } from "@/types/database";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  Zap,
  ShieldCheck,
  Sliders,
  Globe,
  Headphones,
  Cpu,
  HardDrive,
  Database,
  Lock,
  Server,
  CheckCircle2,
};

export function FeatureIcon({
  name,
  className = "w-5 h-5",
  style,
}: {
  name: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const Icon = ICON_MAP[name] || Zap;
  return <Icon className={className} style={style} />;
}

export function FeatureStrip({ features }: { features: ServerFeature[] }) {
  const stripItems = features.filter((f) => f.section === "strip");

  return (
    <section id="features" className="py-8 sm:py-12 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="liquid-glass-elevated p-4 sm:p-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {stripItems.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.06, duration: 0.4 }}
                whileHover={{ y: -4 }}
                className="group rounded-2xl p-4 bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 hover:border-white/25 transition-all"
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center mb-3.5 transition-transform duration-300 group-hover:scale-110"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(var(--primary-rgb), 0.26), rgba(var(--secondary-rgb), 0.35))",
                    boxShadow: "0 0 20px rgba(var(--glow-rgb), 0.28)",
                    border: "1px solid rgba(var(--primary-rgb), 0.4)",
                  }}
                >
                  <FeatureIcon
                    name={item.icon}
                    className="w-5 h-5"
                    style={{ color: "var(--primary-color)" }}
                  />
                </div>
                <h3 className="text-sm font-bold text-white mb-1.5">{item.title}</h3>
                <p className="text-xs text-white/60 leading-relaxed">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
