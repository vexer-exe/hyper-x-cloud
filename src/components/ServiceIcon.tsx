"use client";

import React from "react";
import { AudioLines, Globe, MonitorSmartphone, Network, Server } from "lucide-react";
import type { HostingCategory } from "@/types/database";

export function getServiceHref(slug: string): string {
  return slug === "domains" ? "/domains" : `/hosting/${slug}`;
}

export const CATEGORY_LABELS: Record<HostingCategory, string> = {
  game: "Game Server Hosting",
  bot: "Bot & Application Hosting",
  web: "Web & Database Hosting",
  cloud: "Cloud & Remote Services",
};

export function ServiceIcon({
  iconKey,
  iconUrl,
  className = "w-6 h-6",
}: {
  iconKey: string;
  iconUrl?: string;
  className?: string;
}) {
  const resolvedUrl =
    iconUrl ||
    (iconKey === "samp"
      ? "/images/logos/samp.png"
      : iconKey === "fivem"
      ? "/images/logos/fivem.png"
      : iconKey === "mta"
      ? "/images/logos/mta.png"
      : iconKey === "minecraft" || iconKey === "minecraft-proxy"
      ? "/images/logos/minecraft.png"
      : iconKey === "omp"
      ? "/images/logos/omp.png"
      : iconKey === "gta4"
      ? "/images/logos/gta4.png"
      : iconKey === "discord"
      ? "/images/logos/discord.png"
      : iconKey === "mongodb"
      ? "/images/logos/mongodb.png"
      : undefined);

  if (resolvedUrl) {
    let scaleClass = "";
    if (iconKey === "minecraft" || iconKey === "minecraft-proxy") {
      scaleClass = "scale-[1.65]";
    } else if (iconKey === "omp" || iconKey === "mta" || iconKey === "samp" || iconKey === "gta4") {
      scaleClass = "scale-125";
    } else if (iconKey === "mongodb") {
      scaleClass = "scale-130";
    } else if (iconKey === "fivem") {
      scaleClass = "scale-120";
    }

    return (
      <img
        src={resolvedUrl}
        alt={iconKey}
        className={`${className} object-contain rounded transition-transform duration-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] ${scaleClass}`}
      />
    );
  }

  switch (iconKey) {
    case "minecraft-proxy":
      return <Network className={className} style={{ color: "#5EA83A" }} />;

    case "lavalink":
      return <AudioLines className={className} style={{ color: "#FF5733" }} />;

    case "web":
      return <Globe className={className} style={{ color: "#38BDF8" }} />;

    case "vps":
      return <Server className={className} style={{ color: "var(--primary-color)" }} />;

    case "rdp":
      return <MonitorSmartphone className={className} style={{ color: "#60A5FA" }} />;

    case "domains":
      return <Globe className={className} style={{ color: "#34D399" }} />;

    default:
      return <Server className={className} style={{ color: "var(--primary-color)" }} />;
  }
}
