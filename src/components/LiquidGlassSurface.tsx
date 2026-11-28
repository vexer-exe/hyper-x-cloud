"use client";

import React, { useEffect, useRef } from "react";

interface LiquidGlassSceneProps {
  children: React.ReactNode;
  className?: string;
  enableWebGL?: boolean;
}

/**
 * Progressive WebGL LiquidGlass scene wrapper using @ybouane/liquidglass.
 * Direct children with `data-liquid-glass` receive WebGL refraction shaders on capable desktops,
 * while always preserving our multi-layered CSS Apple Liquid Glass styling as the base layer.
 */
export function LiquidGlassScene({
  children,
  className = "",
  enableWebGL = false,
}: LiquidGlassSceneProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enableWebGL || !rootRef.current) return;
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.innerWidth < 768;
    if (isReduced || isMobile) return;

    let destroyed = false;
    let instance: { destroy: () => void } | null = null;

    const glassElements = rootRef.current.querySelectorAll<HTMLElement>(":scope > [data-liquid-glass]");
    if (glassElements.length === 0) return;

    import("@ybouane/liquidglass")
      .then(async ({ LiquidGlass }) => {
        if (destroyed || !rootRef.current) return;
        instance = await LiquidGlass.init({
          root: rootRef.current,
          glassElements,
          defaults: {
            blurAmount: 0.22,
            refraction: 0.55,
            chromAberration: 0.04,
            edgeHighlight: 0.14,
            fresnel: 0.9,
            cornerRadius: 22,
          },
        });
      })
      .catch(() => {
        // Fallback to CSS Liquid Glass silently
      });

    return () => {
      destroyed = true;
      instance?.destroy();
    };
  }, [enableWebGL]);

  return (
    <div ref={rootRef} className={className}>
      {children}
    </div>
  );
}

export function LiquidGlassCard({
  children,
  className = "",
  elevated = false,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  elevated?: boolean;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`${elevated ? "liquid-glass-elevated" : "liquid-glass"} ${className}`}
    >
      {children}
    </div>
  );
}
