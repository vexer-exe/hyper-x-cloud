"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  DollarSign,
  ExternalLink,
  FileText,
  Globe,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Navigation,
  Palette,
  RotateCcw,
  Save,
  Server,
  Settings,
  Users,
  X,
} from "lucide-react";
import { useThemeSettings } from "@/components/ThemeProvider";
import { AdminLogin } from "@/components/admin/AdminLogin";
import {
  AdminAddonsPanel,
  AdminPlansPanel,
  notifySiteSync,
} from "@/components/admin/AdminPlansAndPricing";
import { AdminServicesPanel } from "@/components/admin/AdminServicesPanel";
import {
  AdminFaqPanel,
  AdminFeaturesPanel,
  AdminMediaPanel,
  AdminNavigationPanel,
  AdminTestimonialsPanel,
  AdminUsersPanel,
} from "@/components/admin/AdminCollections";
import type {
  AdminUserPublic,
  DashboardOverview,
  FaqItem,
  HostingService,
  HostingServicePlan,
  MediaItem,
  NavigationItem,
  ServerAddon,
  ServerFeature,
  ServerPlan,
  SiteSettings,
  Testimonial,
  ThemeSettings,
  WebsiteContent,
} from "@/types/database";

type AdminTab =
  | "dashboard"
  | "theme"
  | "content"
  | "services"
  | "plans"
  | "addons"
  | "features"
  | "testimonials"
  | "faq"
  | "navigation"
  | "media"
  | "seo"
  | "users"
  | "settings";

const SIDEBAR_ITEMS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "theme", label: "Theme Settings", icon: Palette },
  { id: "content", label: "Website Content", icon: FileText },
  { id: "services", label: "Hosting Services", icon: Server },
  { id: "plans", label: "Server Plans", icon: Server },
  { id: "addons", label: "Extra Pricing", icon: DollarSign },
  { id: "features", label: "Features", icon: Layers },
  { id: "testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { id: "faq", label: "FAQ", icon: HelpCircle },
  { id: "navigation", label: "Navigation", icon: Navigation },
  { id: "media", label: "Media Library", icon: ImageIcon },
  { id: "seo", label: "SEO Settings", icon: Globe },
  { id: "users", label: "User Management", icon: Users },
  { id: "settings", label: "General Settings", icon: Settings },
];

export function AdminDashboardClient({ initialAuthenticated }: { initialAuthenticated: boolean }) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState("");

  const { setTheme } = useThemeSettings();

  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [themeDraft, setThemeDraft] = useState<ThemeSettings | null>(null);
  const [siteDraft, setSiteDraft] = useState<SiteSettings | null>(null);
  const [contentMap, setContentMap] = useState<Record<string, WebsiteContent>>({});
  const [plans, setPlans] = useState<ServerPlan[]>([]);
  const [services, setServices] = useState<HostingService[]>([]);
  const [servicePlans, setServicePlans] = useState<HostingServicePlan[]>([]);
  const [addons, setAddons] = useState<ServerAddon[]>([]);
  const [features, setFeatures] = useState<ServerFeature[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [faqItems, setFaqItems] = useState<FaqItem[]>([]);
  const [navItems, setNavItems] = useState<NavigationItem[]>([]);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [users, setUsers] = useState<AdminUserPublic[]>([]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  };

  const loadAllData = useCallback(async () => {
    const [
      ovRes,
      thRes,
      stRes,
      ctRes,
      plRes,
      adRes,
      ftRes,
      tsRes,
      fqRes,
      nvRes,
      mdRes,
      usRes,
      svRes,
      spRes,
    ] = await Promise.all([
      fetch("/api/admin/overview", { cache: "no-store" }),
      fetch("/api/admin/theme", { cache: "no-store" }),
      fetch("/api/admin/settings", { cache: "no-store" }),
      fetch("/api/admin/content", { cache: "no-store" }),
      fetch("/api/admin/plans", { cache: "no-store" }),
      fetch("/api/admin/addons", { cache: "no-store" }),
      fetch("/api/admin/features", { cache: "no-store" }),
      fetch("/api/admin/testimonials", { cache: "no-store" }),
      fetch("/api/admin/faq", { cache: "no-store" }),
      fetch("/api/admin/navigation", { cache: "no-store" }),
      fetch("/api/admin/media", { cache: "no-store" }),
      fetch("/api/admin/users", { cache: "no-store" }),
      fetch("/api/admin/services", { cache: "no-store" }),
      fetch("/api/admin/service-plans", { cache: "no-store" }),
    ]);

    if (ovRes.status === 401) {
      setAuthenticated(false);
      return;
    }

    setOverview(await ovRes.json());
    const th = (await thRes.json()) as ThemeSettings;
    setThemeDraft(th);
    setTheme(th);
    setSiteDraft(await stRes.json());
    setContentMap(await ctRes.json());
    setPlans(await plRes.json());
    setAddons(await adRes.json());
    setFeatures(await ftRes.json());
    setTestimonials(await tsRes.json());
    setFaqItems(await fqRes.json());
    setNavItems(await nvRes.json());
    setMedia(await mdRes.json());
    setUsers(await usRes.json());
    setServices(await svRes.json());
    setServicePlans(await spRes.json());
  }, [setTheme]);

  useEffect(() => {
    if (authenticated) {
      loadAllData();
    }
  }, [authenticated, loadAllData]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthenticated(false);
  };

  if (!authenticated) {
    return (
      <AdminLogin
        onSuccess={() => {
          setAuthenticated(true);
        }}
      />
    );
  }

  const saveTheme = async () => {
    if (!themeDraft) return;
    const res = await fetch("/api/admin/theme", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(themeDraft),
    });
    if (res.ok) {
      const saved = (await res.json()) as ThemeSettings;
      setThemeDraft(saved);
      setTheme(saved);
      notifySiteSync();
      showToast("Theme saved & applied globally");
    }
  };

  const resetTheme = async () => {
    const res = await fetch("/api/admin/theme", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reset" }),
    });
    if (res.ok) {
      const saved = (await res.json()) as ThemeSettings;
      setThemeDraft(saved);
      setTheme(saved);
      notifySiteSync();
      showToast("Theme reset to default");
    }
  };

  const saveSiteSettings = async (msg = "Settings saved") => {
    if (!siteDraft) return;
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(siteDraft),
    });
    if (res.ok) {
      setSiteDraft(await res.json());
      notifySiteSync();
      showToast(msg);
      await loadAllData();
    }
  };

  const saveContentSection = async (sectionKey: string) => {
    const item = contentMap[sectionKey];
    if (!item) return;
    const res = await fetch("/api/admin/content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    });
    if (res.ok) {
      notifySiteSync();
      showToast(`Saved ${sectionKey} content`);
    }
  };

  const currency = siteDraft?.currency_symbol || "₹";

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-68 shrink-0 p-4 transition-transform duration-300 lg:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="liquid-glass-elevated h-full flex flex-col justify-between p-4 bg-black/80 overflow-y-auto">
          <div className="space-y-5">
            <div className="flex items-center justify-between px-2">
              <div>
                <div className="font-extrabold text-base text-white">
                  Hyper <span style={{ color: "var(--primary-color)" }}>X</span> Cloud
                </div>
                <div className="text-[11px] text-white/50">Admin Control Plane</div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="lg:hidden p-1.5 rounded-lg text-white/60 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <nav className="space-y-1">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? "hx-btn-primary text-white"
                        : "text-white/65 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="pt-4 border-t border-white/10 space-y-2">
            <Link
              href="/"
              target="_blank"
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-white/80 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View Live Website
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-xs text-red-200 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Topbar */}
        <div className="liquid-glass px-5 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-white/10 text-white"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="text-sm font-bold text-white capitalize">
              {SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label}
            </span>
          </div>

          {toast && (
            <div className="px-3.5 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-xs font-semibold text-emerald-200">
              {toast}
            </div>
          )}
        </div>

        {/* 1. DASHBOARD OVERVIEW */}
        {activeTab === "dashboard" && overview && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="liquid-glass p-5">
                <div className="text-xs text-white/55">Total Server Plans</div>
                <div className="text-3xl font-extrabold text-white font-mono mt-1">
                  {overview.totalPlans}
                </div>
              </div>
              <div className="liquid-glass p-5">
                <div className="text-xs text-white/55">Active Plans</div>
                <div className="text-3xl font-extrabold text-white font-mono mt-1">
                  {overview.activePlans}
                </div>
              </div>
              <div className="liquid-glass p-5">
                <div className="text-xs text-white/55">Total Customers</div>
                <div className="text-3xl font-extrabold text-white font-mono mt-1">
                  {overview.totalCustomers.toLocaleString("en-IN")}
                </div>
              </div>
              <div className="liquid-glass p-5">
                <div className="text-xs text-white/55">Website Status</div>
                <div className="text-xl font-extrabold text-emerald-400 capitalize mt-2 flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  {overview.websiteStatus}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 liquid-glass p-5 space-y-3">
                <h3 className="text-sm font-bold text-white">Pricing Overview</h3>
                <div className="space-y-2">
                  {overview.pricingOverview.map((p) => (
                    <div
                      key={p.name}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm"
                    >
                      <span className="font-semibold text-white">
                        {p.name}{" "}
                        {p.is_popular && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 ml-1">
                            Popular
                          </span>
                        )}
                      </span>
                      <span className="font-mono text-white/80">
                        {currency}
                        {p.monthly_price}/mo • {currency}
                        {p.yearly_price}/yr
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6 liquid-glass p-5 space-y-3">
                <h3 className="text-sm font-bold text-white">Recent Activity</h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {overview.recentActivity.map((log) => (
                    <div
                      key={log.id}
                      className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/[0.03] text-xs"
                    >
                      <div>
                        <span className="font-semibold text-white">{log.action}</span>{" "}
                        <span className="text-white/60">({log.target})</span>
                      </div>
                      <span className="text-white/40 font-mono">{log.actor_email}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. THEME SETTINGS */}
        {activeTab === "theme" && themeDraft && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 liquid-glass p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-white">Liquid Glass Theme Customizer</h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={resetTheme}
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset
                  </button>
                  <button
                    type="button"
                    onClick={saveTheme}
                    className="hx-btn-primary px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" /> Save Theme
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(
                  [
                    ["primary_color", "Primary Color"],
                    ["secondary_color", "Secondary Color"],
                    ["accent_color", "Accent Color"],
                    ["background_color", "Background Color"],
                    ["text_color", "Text Color"],
                    ["button_color", "Button Color"],
                    ["button_glow_color", "Button Glow Color"],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key} className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                    <label className="block text-xs font-semibold text-white/75 mb-2">{label}</label>
                    <div className="flex items-center gap-2.5">
                      <input
                        type="color"
                        value={themeDraft[key]}
                        onChange={(e) => {
                          const next = { ...themeDraft, [key]: e.target.value };
                          setThemeDraft(next);
                          setTheme(next);
                        }}
                        className="w-10 h-9 rounded-lg cursor-pointer bg-transparent border-0"
                      />
                      <input
                        type="text"
                        value={themeDraft[key]}
                        onChange={(e) => {
                          const next = { ...themeDraft, [key]: e.target.value };
                          setThemeDraft(next);
                          if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) setTheme(next);
                        }}
                        className="flex-1 rounded-lg bg-black/50 border border-white/15 px-3 py-1.5 text-xs font-mono text-white"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="flex justify-between text-xs text-white/75 mb-1">
                    <span>Glass Opacity</span>
                    <span className="font-mono">{themeDraft.glass_opacity}</span>
                  </label>
                  <input
                    type="range"
                    min={0.04}
                    max={0.35}
                    step={0.01}
                    value={themeDraft.glass_opacity}
                    onChange={(e) => {
                      const next = { ...themeDraft, glass_opacity: Number(e.target.value) };
                      setThemeDraft(next);
                      setTheme(next);
                    }}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="flex justify-between text-xs text-white/75 mb-1">
                    <span>Glass Blur Intensity</span>
                    <span className="font-mono">{themeDraft.glass_blur}px</span>
                  </label>
                  <input
                    type="range"
                    min={6}
                    max={40}
                    step={1}
                    value={themeDraft.glass_blur}
                    onChange={(e) => {
                      const next = { ...themeDraft, glass_blur: Number(e.target.value) };
                      setThemeDraft(next);
                      setTheme(next);
                    }}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="flex justify-between text-xs text-white/75 mb-1">
                    <span>Border Radius</span>
                    <span className="font-mono">{themeDraft.border_radius}px</span>
                  </label>
                  <input
                    type="range"
                    min={8}
                    max={36}
                    step={1}
                    value={themeDraft.border_radius}
                    onChange={(e) => {
                      const next = { ...themeDraft, border_radius: Number(e.target.value) };
                      setThemeDraft(next);
                      setTheme(next);
                    }}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="flex justify-between text-xs text-white/75 mb-1">
                    <span>Shadow Intensity</span>
                    <span className="font-mono">{themeDraft.shadow_intensity}</span>
                  </label>
                  <input
                    type="range"
                    min={0.1}
                    max={1}
                    step={0.05}
                    value={themeDraft.shadow_intensity}
                    onChange={(e) => {
                      const next = { ...themeDraft, shadow_intensity: Number(e.target.value) };
                      setThemeDraft(next);
                      setTheme(next);
                    }}
                    className="w-full"
                  />
                </div>
              </div>
            </div>

            {/* Live Preview */}
            <div className="lg:col-span-5 space-y-4">
              <div className="liquid-glass-elevated p-6 space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-white/55">
                  Live Liquid Glass Preview
                </div>
                <h3 className="text-2xl font-extrabold text-white">
                  Hyper <span style={{ color: "var(--primary-color)" }}>X</span> Cloud
                </h3>
                <p className="text-sm text-white/70">
                  Every button, server glow, border reflection, and glass panel updates immediately.
                </p>
                <div className="flex gap-3">
                  <button type="button" className="hx-btn-primary px-5 py-2.5 rounded-xl text-xs font-bold">
                    Primary Glow Button
                  </button>
                  <div className="liquid-glass px-4 py-2.5 text-xs font-semibold text-white">
                    Glass Surface
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. WEBSITE CONTENT */}
        {activeTab === "content" && (
          <div className="space-y-5">
            <h2 className="text-xl font-extrabold text-white">Website Content</h2>
            {Object.values(contentMap).map((sec) => (
              <div key={sec.section_key} className="liquid-glass p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                    Section: {sec.section_key}
                  </h3>
                  <button
                    type="button"
                    onClick={() => saveContentSection(sec.section_key)}
                    className="hx-btn-primary px-4 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Save Section
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    placeholder="Badge"
                    value={sec.badge}
                    onChange={(e) =>
                      setContentMap({
                        ...contentMap,
                        [sec.section_key]: { ...sec, badge: e.target.value },
                      })
                    }
                    className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                  <input
                    placeholder="Title"
                    value={sec.title}
                    onChange={(e) =>
                      setContentMap({
                        ...contentMap,
                        [sec.section_key]: { ...sec, title: e.target.value },
                      })
                    }
                    className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Description"
                  value={sec.description}
                  onChange={(e) =>
                    setContentMap({
                      ...contentMap,
                      [sec.section_key]: { ...sec, description: e.target.value },
                    })
                  }
                  className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    placeholder="Primary CTA Text"
                    value={sec.primary_cta_text}
                    onChange={(e) =>
                      setContentMap({
                        ...contentMap,
                        [sec.section_key]: { ...sec, primary_cta_text: e.target.value },
                      })
                    }
                    className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                  <input
                    placeholder="Secondary CTA Text"
                    value={sec.secondary_cta_text}
                    onChange={(e) =>
                      setContentMap({
                        ...contentMap,
                        [sec.section_key]: { ...sec, secondary_cta_text: e.target.value },
                      })
                    }
                    className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "services" && (
          <AdminServicesPanel
            services={services}
            plans={servicePlans}
            currency={currency}
            onReload={loadAllData}
          />
        )}
        {activeTab === "plans" && (
          <AdminPlansPanel plans={plans} currency={currency} onReload={loadAllData} />
        )}
        {activeTab === "addons" && (
          <AdminAddonsPanel addons={addons} currency={currency} onReload={loadAllData} />
        )}
        {activeTab === "features" && (
          <AdminFeaturesPanel features={features} onReload={loadAllData} />
        )}
        {activeTab === "testimonials" && (
          <AdminTestimonialsPanel testimonials={testimonials} onReload={loadAllData} />
        )}
        {activeTab === "faq" && <AdminFaqPanel items={faqItems} onReload={loadAllData} />}
        {activeTab === "navigation" && (
          <AdminNavigationPanel items={navItems} onReload={loadAllData} />
        )}
        {activeTab === "media" && <AdminMediaPanel media={media} onReload={loadAllData} />}

        {/* 11. SEO SETTINGS */}
        {activeTab === "seo" && siteDraft && (
          <div className="liquid-glass p-6 space-y-4 max-w-3xl">
            <h2 className="text-xl font-extrabold text-white">SEO Settings</h2>
            <div>
              <label className="block text-xs text-white/60 mb-1">Meta Title</label>
              <input
                value={siteDraft.seo_title}
                onChange={(e) => setSiteDraft({ ...siteDraft, seo_title: e.target.value })}
                className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-white/60 mb-1">Meta Description</label>
              <textarea
                rows={3}
                value={siteDraft.seo_description}
                onChange={(e) => setSiteDraft({ ...siteDraft, seo_description: e.target.value })}
                className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-white/60 mb-1">Keywords</label>
              <input
                value={siteDraft.seo_keywords}
                onChange={(e) => setSiteDraft({ ...siteDraft, seo_keywords: e.target.value })}
                className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-white/60 mb-1">OG Image URL</label>
              <input
                value={siteDraft.og_image}
                onChange={(e) => setSiteDraft({ ...siteDraft, og_image: e.target.value })}
                className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2.5 text-sm text-white"
              />
            </div>
            <button
              type="button"
              onClick={() => saveSiteSettings("SEO settings saved")}
              className="hx-btn-primary px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
            >
              Save SEO Settings
            </button>
          </div>
        )}

        {activeTab === "users" && <AdminUsersPanel users={users} onReload={loadAllData} />}

        {/* 13. GENERAL SETTINGS */}
        {activeTab === "settings" && siteDraft && (
          <div className="liquid-glass p-6 space-y-4 max-w-3xl">
            <h2 className="text-xl font-extrabold text-white">General & Footer Settings</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-white/60 mb-1">Site Name</label>
                <input
                  value={siteDraft.site_name}
                  onChange={(e) => setSiteDraft({ ...siteDraft, site_name: e.target.value })}
                  className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-white/60 mb-1">Currency Symbol</label>
                <input
                  value={siteDraft.currency_symbol}
                  onChange={(e) => setSiteDraft({ ...siteDraft, currency_symbol: e.target.value })}
                  className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-white/60 mb-1">Contact Email</label>
                <input
                  value={siteDraft.contact_email}
                  onChange={(e) => setSiteDraft({ ...siteDraft, contact_email: e.target.value })}
                  className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-white/60 mb-1">Support Phone</label>
                <input
                  value={siteDraft.support_phone}
                  onChange={(e) => setSiteDraft({ ...siteDraft, support_phone: e.target.value })}
                  className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-white/60 mb-1">Tagline</label>
              <input
                value={siteDraft.tagline}
                onChange={(e) => setSiteDraft({ ...siteDraft, tagline: e.target.value })}
                className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-white/60 mb-1">Footer Copyright</label>
              <input
                value={siteDraft.footer_copyright}
                onChange={(e) => setSiteDraft({ ...siteDraft, footer_copyright: e.target.value })}
                className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-white/80 cursor-pointer">
              <input
                type="checkbox"
                checked={siteDraft.maintenance_mode}
                onChange={(e) => setSiteDraft({ ...siteDraft, maintenance_mode: e.target.checked })}
              />
              Enable Maintenance Mode
            </label>
            <button
              type="button"
              onClick={() => saveSiteSettings("General settings saved")}
              className="hx-btn-primary px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
            >
              Save General Settings
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
