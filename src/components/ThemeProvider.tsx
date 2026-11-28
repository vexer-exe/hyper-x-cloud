"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { ThemeSettings } from "@/types/database";

function hexToRgbTuple(hex: string): string {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return `${r}, ${g}, ${b}`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return `${r}, ${g}, ${b}`;
  }
  return "255, 16, 40";
}

export function applyThemeCssVariables(theme: ThemeSettings) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.style.setProperty("--primary-color", theme.primary_color);
  root.style.setProperty("--primary-rgb", hexToRgbTuple(theme.primary_color));
  root.style.setProperty("--secondary-color", theme.secondary_color);
  root.style.setProperty("--secondary-rgb", hexToRgbTuple(theme.secondary_color));
  root.style.setProperty("--accent-color", theme.accent_color);
  root.style.setProperty("--accent-rgb", hexToRgbTuple(theme.accent_color));
  root.style.setProperty("--background-color", theme.background_color);
  root.style.setProperty("--text-color", theme.text_color);
  root.style.setProperty("--button-color", theme.button_color);
  root.style.setProperty("--button-glow-color", theme.button_glow_color);
  root.style.setProperty("--glow-color", theme.button_glow_color);
  root.style.setProperty("--glow-rgb", hexToRgbTuple(theme.button_glow_color));
  root.style.setProperty("--glass-opacity", String(theme.glass_opacity));
  root.style.setProperty("--glass-blur", `${theme.glass_blur}px`);
  root.style.setProperty("--border-radius", `${theme.border_radius}px`);
  root.style.setProperty("--shadow-intensity", String(theme.shadow_intensity));
}

interface ThemeContextValue {
  theme: ThemeSettings;
  setTheme: (next: ThemeSettings) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({
  initialTheme,
  children,
}: {
  initialTheme: ThemeSettings;
  children: React.ReactNode;
}) {
  const [theme, setThemeState] = useState<ThemeSettings>(initialTheme);

  const setTheme = useCallback((next: ThemeSettings) => {
    setThemeState(next);
    applyThemeCssVariables(next);
  }, []);

  useEffect(() => {
    applyThemeCssVariables(theme);
  }, [theme]);

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}

export function useThemeSettings() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useThemeSettings must be used inside ThemeProvider");
  }
  return ctx;
}
