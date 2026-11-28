"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import { getServiceHref, ServiceIcon } from "@/components/ServiceIcon";
import type { HostingService, NavigationItem, SiteSettings } from "@/types/database";

interface NavbarProps {
  siteSettings: SiteSettings;
  navigationItems: NavigationItem[];
  hostingServices?: HostingService[];
  onGetStarted: () => void;
}

export function BrandLogo({ siteName, logoUrl }: { siteName: string; logoUrl?: string }) {
  if (logoUrl) {
    return (
      <div className="flex items-center gap-2.5">
        <img src={logoUrl} alt={siteName} className="h-8 w-auto object-contain" />
        <span className="font-bold tracking-tight text-lg text-white">{siteName}</span>
      </div>
    );
  }

  const parts = siteName.split("X");
  return (
    <div className="flex items-center gap-2.5">
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center relative overflow-hidden border border-white/25"
        style={{
          background:
            "linear-gradient(135deg, rgba(var(--primary-rgb), 0.35), rgba(var(--secondary-rgb), 0.65))",
          boxShadow: "0 0 20px rgba(var(--glow-rgb), 0.45), inset 0 1px 0 rgba(255,255,255,0.35)",
        }}
      >
        <span className="font-extrabold text-lg text-white tracking-tighter">
          H<span style={{ color: "var(--primary-color)" }}>X</span>
        </span>
      </div>
      <span className="font-bold tracking-tight text-lg text-white">
        {parts.length === 2 ? (
          <>
            {parts[0]}
            <span
              style={{
                color: "var(--primary-color)",
                textShadow: "0 0 18px rgba(var(--glow-rgb), 0.75)",
              }}
            >
              X
            </span>
            {parts[1]}
          </>
        ) : (
          siteName
        )}
      </span>
    </div>
  );
}

export function Navbar({
  siteSettings,
  navigationItems,
  hostingServices = [],
  onGetStarted,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const headerLinks = navigationItems.filter((n) => n.placement === "header");

  const megaGroups = [
    {
      title: "Game Hosting",
      items: hostingServices.filter((s) => s.category === "game"),
    },
    {
      title: "Bot Hosting",
      items: hostingServices.filter((s) => s.category === "bot"),
    },
    {
      title: "Cloud Services",
      items: hostingServices.filter((s) => s.category === "cloud" && s.slug !== "domains"),
    },
    {
      title: "Other Services",
      items: hostingServices.filter((s) => s.category === "web" || s.slug === "domains"),
    },
  ].filter((g) => g.items.length > 0);

  const normalizeHref = (href: string) => (href.startsWith("#") ? `/${href}` : href);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled ? "py-3" : "py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav
          className={`flex items-center justify-between px-5 py-3 rounded-2xl transition-all duration-300 ${
            scrolled ? "liquid-glass-elevated shadow-2xl" : "liquid-glass"
          }`}
        >
          <Link href="/" className="shrink-0 focus:outline-none">
            <BrandLogo siteName={siteSettings.site_name} logoUrl={siteSettings.logo_url} />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-7">
            {headerLinks.map((item) => {
              const isHosting = item.label.toLowerCase() === "hosting";
              if (isHosting) {
                return (
                  <div
                    key={item.id}
                    className="relative"
                    onMouseEnter={() => setDropdownOpen(true)}
                    onMouseLeave={() => setDropdownOpen(false)}
                  >
                    <button
                      type="button"
                      onClick={() => setDropdownOpen((v) => !v)}
                      className="flex items-center gap-1 text-sm font-medium text-white/80 hover:text-white transition-colors py-1 cursor-pointer"
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          dropdownOpen ? "rotate-180 text-[var(--primary-color)]" : ""
                        }`}
                      />
                    </button>

                    <AnimatePresence>
                      {dropdownOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.98 }}
                          transition={{ duration: 0.18 }}
                          className="fixed left-1/2 -translate-x-1/2 top-[76px] w-[min(94vw,960px)] z-50"
                        >
                          <div className="liquid-glass-elevated p-5 sm:p-6 bg-[#0d0407]/95 space-y-4">
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                              {megaGroups.map((group) => (
                                <div key={group.title} className="space-y-2.5">
                                  <div
                                    className="text-[11px] font-bold uppercase tracking-wider px-2"
                                    style={{ color: "var(--primary-color)" }}
                                  >
                                    {group.title}
                                  </div>
                                  <div className="space-y-1">
                                    {group.items.map((svc) => (
                                      <Link
                                        key={svc.id}
                                        href={getServiceHref(svc.slug)}
                                        onClick={() => setDropdownOpen(false)}
                                        className="flex items-start gap-2.5 p-2 rounded-xl hover:bg-white/10 transition-colors group"
                                      >
                                        <div className="w-7 h-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                                          <ServiceIcon
                                            iconKey={svc.icon_key}
                                            iconUrl={svc.icon_url}
                                            className="w-4 h-4"
                                          />
                                        </div>
                                        <div className="min-w-0">
                                          <div className="text-xs font-bold text-white group-hover:text-[var(--primary-color)] transition-colors truncate">
                                            {svc.name}
                                          </div>
                                          <div className="text-[10px] text-white/50 line-clamp-1">
                                            {svc.short_description}
                                          </div>
                                        </div>
                                      </Link>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                              <span className="text-xs text-white/55">
                                Explore all 14 game, bot, database & cloud services
                              </span>
                              <Link
                                href="/hosting"
                                onClick={() => setDropdownOpen(false)}
                                className="hx-btn-primary px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
                              >
                                <span>View All Hosting Services</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }
              return (
                <Link
                  key={item.id}
                  href={normalizeHref(item.href)}
                  className="text-sm font-medium text-white/80 hover:text-white transition-colors relative group py-1"
                >
                  {item.label}
                  <span
                    className="absolute bottom-0 left-0 w-0 h-0.5 rounded-full transition-all duration-300 group-hover:w-full"
                    style={{ backgroundColor: "var(--primary-color)" }}
                  />
                </Link>
              );
            })}
          </div>

          <div className="hidden lg:flex items-center gap-3">
            <button
              type="button"
              onClick={onGetStarted}
              className="hx-btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
            >
              Get Started
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            aria-label="Toggle Menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-xl text-white/85 hover:bg-white/10 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </nav>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22 }}
              className="lg:hidden mt-2 liquid-glass-elevated p-4 bg-black/90 space-y-3 max-h-[80vh] overflow-y-auto"
            >
              <div className="space-y-1">
                {headerLinks.map((item) => (
                  <Link
                    key={item.id}
                    href={item.label.toLowerCase() === "hosting" ? "/hosting" : normalizeHref(item.href)}
                    onClick={() => setMobileOpen(false)}
                    className="block px-4 py-2 rounded-xl text-sm font-medium text-white/85 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              {megaGroups.length > 0 && (
                <div className="pt-2 border-t border-white/10 space-y-3">
                  {megaGroups.map((group) => (
                    <div key={group.title} className="space-y-1">
                      <div
                        className="px-4 text-[10px] font-bold uppercase tracking-wider"
                        style={{ color: "var(--primary-color)" }}
                      >
                        {group.title}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                        {group.items.map((svc) => (
                          <Link
                            key={svc.id}
                            href={getServiceHref(svc.slug)}
                            onClick={() => setMobileOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 rounded-xl text-xs font-semibold text-white/80 hover:text-white hover:bg-white/10"
                          >
                            <ServiceIcon iconKey={svc.icon_key} iconUrl={svc.icon_url} className="w-4 h-4" />
                            <span>{svc.name}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onGetStarted();
                }}
                className="w-full hx-btn-primary mt-2 px-5 py-3 rounded-xl text-sm font-semibold"
              >
                Get Started
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
