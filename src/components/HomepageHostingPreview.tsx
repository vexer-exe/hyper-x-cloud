"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { HostingServiceCard } from "@/components/HostingServiceCard";
import { CATEGORY_LABELS } from "@/components/ServiceIcon";
import type { HostingCategory, HostingService } from "@/types/database";

export function HomepageHostingPreview({
  services,
  currency,
}: {
  services: HostingService[];
  currency: string;
}) {
  const [category, setCategory] = useState<"all" | HostingCategory>("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((s) => {
      if (category !== "all" && s.category !== category) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.short_description.toLowerCase().includes(q) ||
        s.slug.toLowerCase().includes(q)
      );
    });
  }, [services, category, search]);

  const categories: { key: "all" | HostingCategory; label: string }[] = [
    { key: "all", label: `All (${services.length})` },
    { key: "game", label: CATEGORY_LABELS.game },
    { key: "bot", label: CATEGORY_LABELS.bot },
    { key: "web", label: CATEGORY_LABELS.web },
    { key: "cloud", label: CATEGORY_LABELS.cloud },
  ];

  return (
    <section id="services" className="py-16 sm:py-24 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span
              className="inline-block text-xs font-bold tracking-widest uppercase px-3.5 py-1.5 rounded-full border border-white/15 bg-white/5"
              style={{ color: "var(--primary-color)" }}
            >
              COMPLETE HOSTING ECOSYSTEM
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Game, Bot, Database & Cloud Services
            </h2>
            <p className="text-sm sm:text-base text-white/65">
              Deploy SA-MP, FiveM, alt:V, MTA, Minecraft, open.mp, Discord bots, Lavalink, MongoDB, VPS,
              RDP, and Domains from one unified platform.
            </p>
          </div>

          <Link
            href="/hosting"
            className="hx-btn-primary px-5 py-3 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 self-start lg:self-auto"
          >
            <span>Open Full Hosting Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Filter & Search Bar */}
        <div className="liquid-glass p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => setCategory(cat.key)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  category === cat.key
                    ? "hx-btn-primary text-white"
                    : "bg-white/5 hover:bg-white/10 border border-white/10 text-white/75"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-white/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search services..."
              className="w-full rounded-xl bg-black/50 border border-white/15 pl-10 pr-3 py-2 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[var(--primary-color)]"
            />
          </div>
        </div>

        {/* Service Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((svc, idx) => (
            <HostingServiceCard
              key={svc.id}
              service={svc}
              currency={currency}
              index={idx}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
