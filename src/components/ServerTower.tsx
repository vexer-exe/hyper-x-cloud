"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import type { ServerPlan } from "@/types/database";

export interface ServerTowerProps {
  plan?: ServerPlan;
  fallbackName: string;
  imageSrc: string;
  positionClass: string;
  zIndexClass: string;
  floatDuration?: number;
  isPopularHighlight?: boolean;
  isDimmed?: boolean;
  onHoverChange: (hovered: boolean) => void;
  onSelect: () => void;
}

export function ServerTower({
  plan,
  fallbackName,
  imageSrc,
  positionClass,
  zIndexClass,
  floatDuration = 4.6,
  isPopularHighlight = false,
  isDimmed = false,
  onHoverChange,
  onSelect,
}: ServerTowerProps) {
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const label = plan?.name || fallbackName;
  const showPopular = Boolean(plan?.is_popular || isPopularHighlight);

  const handleMouseEnter = () => {
    setHovered(true);
    onHoverChange(true);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    setTilt({ rx: 0, ry: 0 });
    onHoverChange(false);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-y * 7).toFixed(2)),
      ry: Number((x * 9).toFixed(2)),
    });
  };

  return (
    <motion.button
      type="button"
      aria-label={`Inspect ${label} server`}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onFocus={handleMouseEnter}
      onBlur={handleMouseLeave}
      onClick={onSelect}
      animate={{
        y: hovered ? -12 : 0,
        scale: hovered ? 1.05 : 1,
        rotateX: tilt.rx,
        rotateY: tilt.ry,
      }}
      transition={{ type: "spring", stiffness: 250, damping: 20 }}
      style={{
        transformStyle: "preserve-3d",
        opacity: isDimmed ? 0.76 : 1,
      }}
      className={`absolute ${positionClass} ${zIndexClass} cursor-pointer select-none focus:outline-none flex flex-col items-center`}
    >
      <motion.div
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: floatDuration, repeat: Infinity, ease: "easeInOut" }}
        className="w-full"
      >
        <img
          src={imageSrc}
          alt={`${label} Server Tower`}
          className="w-full h-auto object-contain transition-all duration-300"
          style={{
            filter: hovered
              ? "drop-shadow(0 18px 34px rgba(var(--glow-rgb), 0.85)) brightness(1.18) contrast(1.06)"
              : showPopular
              ? "drop-shadow(0 16px 26px rgba(var(--glow-rgb), 0.48))"
              : "drop-shadow(0 16px 24px rgba(0, 0, 0, 0.85))",
          }}
        />
      </motion.div>

      <div className="mt-1 flex items-center gap-1.5 relative z-[25]">
        <span
          className={`inline-block text-[10px] sm:text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border transition-all ${
            hovered
              ? "hx-btn-primary border-white/40 text-white"
              : "bg-black/70 border-white/20 text-white/85"
          }`}
        >
          {label}
        </span>
        {showPopular && (
          <span
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider text-white border border-white/30"
            style={{
              background:
                "linear-gradient(135deg, var(--primary-color), var(--secondary-color))",
              boxShadow: "0 0 14px rgba(var(--glow-rgb), 0.65)",
            }}
          >
            <Sparkles className="w-2.5 h-2.5" />
            Popular
          </span>
        )}
      </div>
    </motion.button>
  );
}
