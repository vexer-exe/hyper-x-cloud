"use client";

import React, { useState } from "react";
import { Edit3, Layers, Plus, Sparkles, Trash2 } from "lucide-react";
import { notifySiteSync } from "@/components/admin/AdminPlansAndPricing";
import { ServiceIcon } from "@/components/ServiceIcon";
import type { HostingCategory, HostingService, HostingServicePlan } from "@/types/database";

const ICON_OPTIONS = [
  "samp",
  "fivem",
  "mta",
  "minecraft",
  "omp",
  "gta4",
  "minecraft-proxy",
  "discord",
  "lavalink",
  "web",
  "mongodb",
  "vps",
  "rdp",
  "domains",
];

export function AdminServicesPanel({
  services,
  plans,
  currency,
  onReload,
}: {
  services: HostingService[];
  plans: HostingServicePlan[];
  currency: string;
  onReload: () => Promise<void>;
}) {
  const [editingService, setEditingService] = useState<Partial<HostingService> | null>(null);
  const [activeServiceId, setActiveServiceId] = useState<string | null>(null);
  const [editingPlan, setEditingPlan] = useState<Partial<HostingServicePlan> | null>(null);
  const [customSpecsText, setCustomSpecsText] = useState("{}");

  const startNewService = () =>
    setEditingService({
      name: "",
      slug: "",
      category: "game",
      short_description: "",
      description: "",
      icon_key: "vps",
      icon_url: "",
      starting_price: 99,
      pricing_status: "active",
      features: ["NVMe Storage", "DDoS Protection", "Instant Setup"],
      server_locations: ["Mumbai, IN", "Singapore, SG", "Frankfurt, DE"],
      is_featured: false,
      is_popular: false,
      is_enabled: true,
      sort_order: services.length + 1,
    });

  const saveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    await fetch("/api/admin/services", {
      method: editingService.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingService),
    });
    setEditingService(null);
    await onReload();
    notifySiteSync();
  };

  const deleteService = async (id: string) => {
    await fetch(`/api/admin/services?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (activeServiceId === id) setActiveServiceId(null);
    await onReload();
    notifySiteSync();
  };

  const startNewPlan = (serviceId: string) => {
    setCustomSpecsText('{"Slots": "100 Players"}');
    setEditingPlan({
      service_id: serviceId,
      name: "",
      monthly_price: 99,
      quarterly_price: 279,
      yearly_price: 990,
      cpu: "2 vCPU",
      ram: "4 GB DDR5",
      storage: "40 GB NVMe",
      bandwidth: "Unmetered",
      custom_specs: { Slots: "100 Players" },
      status: "active",
      is_popular: false,
      sort_order: plans.filter((p) => p.service_id === serviceId).length + 1,
    });
  };

  const startEditPlan = (plan: HostingServicePlan) => {
    setCustomSpecsText(JSON.stringify(plan.custom_specs || {}));
    setEditingPlan(plan);
  };

  const savePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;
    let parsedSpecs: Record<string, string> = {};
    try {
      parsedSpecs = JSON.parse(customSpecsText || "{}");
    } catch {
      parsedSpecs = {};
    }
    await fetch("/api/admin/service-plans", {
      method: editingPlan.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...editingPlan, custom_specs: parsedSpecs }),
    });
    setEditingPlan(null);
    await onReload();
    notifySiteSync();
  };

  const deletePlan = async (id: string) => {
    await fetch(`/api/admin/service-plans?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await onReload();
    notifySiteSync();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-white">Hosting Services & Plans</h2>
          <p className="text-xs text-white/60">
            Manage all 14+ game, bot, database, cloud services and their flexible multi-tier plans.
          </p>
        </div>
        <button
          type="button"
          onClick={startNewService}
          className="hx-btn-primary px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Hosting Service
        </button>
      </div>

      {editingService && (
        <form onSubmit={saveService} className="liquid-glass-elevated p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">
              {editingService.id ? `Edit ${editingService.name}` : "Add New Hosting Service"}
            </h3>
            <button
              type="button"
              onClick={() => setEditingService(null)}
              className="text-xs text-white/60 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              required
              placeholder="Service Name"
              value={editingService.name || ""}
              onChange={(e) => setEditingService({ ...editingService, name: e.target.value })}
              className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white"
            />
            <input
              placeholder="URL Slug (e.g. minecraft)"
              value={editingService.slug || ""}
              onChange={(e) => setEditingService({ ...editingService, slug: e.target.value })}
              className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white"
            />
            <select
              value={editingService.category || "game"}
              onChange={(e) =>
                setEditingService({ ...editingService, category: e.target.value as HostingCategory })
              }
              className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white"
            >
              <option value="game">Game Server Hosting</option>
              <option value="bot">Bot & App Hosting</option>
              <option value="web">Web & Database Hosting</option>
              <option value="cloud">Cloud & Remote Services</option>
            </select>
            <select
              value={editingService.icon_key || "vps"}
              onChange={(e) => setEditingService({ ...editingService, icon_key: e.target.value })}
              className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white"
            >
              {ICON_OPTIONS.map((ic) => (
                <option key={ic} value={ic}>
                  Icon: {ic}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="number"
              placeholder="Starting Price"
              value={editingService.starting_price ?? 0}
              onChange={(e) =>
                setEditingService({ ...editingService, starting_price: Number(e.target.value) })
              }
              className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white"
            />
            <select
              value={editingService.pricing_status || "active"}
              onChange={(e) =>
                setEditingService({
                  ...editingService,
                  pricing_status: e.target.value as "active" | "contact" | "coming_soon",
                })
              }
              className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white"
            >
              <option value="active">Active Pricing</option>
              <option value="contact">Contact for Pricing</option>
              <option value="coming_soon">Coming Soon</option>
            </select>
            <input
              placeholder="Custom Icon Image URL (optional)"
              value={editingService.icon_url || ""}
              onChange={(e) => setEditingService({ ...editingService, icon_url: e.target.value })}
              className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white"
            />
          </div>

          <input
            placeholder="Short Description"
            value={editingService.short_description || ""}
            onChange={(e) =>
              setEditingService({ ...editingService, short_description: e.target.value })
            }
            className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white"
          />

          <textarea
            rows={2}
            placeholder="Full Service Description"
            value={editingService.description || ""}
            onChange={(e) => setEditingService({ ...editingService, description: e.target.value })}
            className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              placeholder="Features (comma-separated)"
              value={(editingService.features || []).join(", ")}
              onChange={(e) =>
                setEditingService({
                  ...editingService,
                  features: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                })
              }
              className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white"
            />
            <input
              placeholder="Locations (comma-separated)"
              value={(editingService.server_locations || []).join(", ")}
              onChange={(e) =>
                setEditingService({
                  ...editingService,
                  server_locations: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                })
              }
              className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-white/80">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editingService.is_featured)}
                onChange={(e) =>
                  setEditingService({ ...editingService, is_featured: e.target.checked })
                }
              />
              Featured
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editingService.is_popular)}
                onChange={(e) =>
                  setEditingService({ ...editingService, is_popular: e.target.checked })
                }
              />
              Popular
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={editingService.is_enabled !== false}
                onChange={(e) =>
                  setEditingService({ ...editingService, is_enabled: e.target.checked })
                }
              />
              Enabled
            </label>
            <button type="submit" className="ml-auto hx-btn-primary px-4 py-2 rounded-xl font-bold cursor-pointer">
              Save Service
            </button>
          </div>
        </form>
      )}

      {/* Services List */}
      <div className="space-y-3">
        {services.map((svc) => {
          const servicePlans = plans.filter((p) => p.service_id === svc.id);
          const isExpanded = activeServiceId === svc.id;
          return (
            <div key={svc.id} className="liquid-glass p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/15 flex items-center justify-center">
                    <ServiceIcon iconKey={svc.icon_key} iconUrl={svc.icon_url} className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{svc.name}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-white/10 text-white/70 font-mono">
                        /{svc.slug}
                      </span>
                      {svc.is_popular && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-white flex items-center gap-1">
                          <Sparkles className="w-2.5 h-2.5" style={{ color: "var(--primary-color)" }} />
                          Popular
                        </span>
                      )}
                      {!svc.is_enabled && (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-red-500/20 text-red-200">
                          Disabled
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-white/55">
                      {currency}
                      {svc.starting_price}/mo • {servicePlans.length} plans
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveServiceId(isExpanded ? null : svc.id)}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white flex items-center gap-1 cursor-pointer"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    Plans ({servicePlans.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingService(svc)}
                    className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteService(svc.id)}
                    className="p-2 rounded-lg bg-red-500/15 hover:bg-red-500/30 text-red-200 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div className="pt-3 border-t border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-white/60">
                      Plans for {svc.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => startNewPlan(svc.id)}
                      className="hx-btn-primary px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Plan
                    </button>
                  </div>

                  {editingPlan && editingPlan.service_id === svc.id && (
                    <form onSubmit={savePlan} className="rounded-xl bg-black/40 border border-white/15 p-4 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                        <input
                          required
                          placeholder="Plan Name (e.g. Starter)"
                          value={editingPlan.name || ""}
                          onChange={(e) => setEditingPlan({ ...editingPlan, name: e.target.value })}
                          className="rounded-lg bg-black/60 border border-white/15 px-3 py-1.5 text-xs text-white"
                        />
                        <input
                          type="number"
                          placeholder="Monthly Price"
                          value={editingPlan.monthly_price ?? 0}
                          onChange={(e) =>
                            setEditingPlan({ ...editingPlan, monthly_price: Number(e.target.value) })
                          }
                          className="rounded-lg bg-black/60 border border-white/15 px-3 py-1.5 text-xs text-white"
                        />
                        <input
                          type="number"
                          placeholder="Quarterly Price"
                          value={editingPlan.quarterly_price ?? 0}
                          onChange={(e) =>
                            setEditingPlan({
                              ...editingPlan,
                              quarterly_price: Number(e.target.value),
                            })
                          }
                          className="rounded-lg bg-black/60 border border-white/15 px-3 py-1.5 text-xs text-white"
                        />
                        <input
                          type="number"
                          placeholder="Yearly Price"
                          value={editingPlan.yearly_price ?? 0}
                          onChange={(e) =>
                            setEditingPlan({ ...editingPlan, yearly_price: Number(e.target.value) })
                          }
                          className="rounded-lg bg-black/60 border border-white/15 px-3 py-1.5 text-xs text-white"
                        />
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <input
                          placeholder="CPU"
                          value={editingPlan.cpu || ""}
                          onChange={(e) => setEditingPlan({ ...editingPlan, cpu: e.target.value })}
                          className="rounded-lg bg-black/60 border border-white/15 px-3 py-1.5 text-xs text-white"
                        />
                        <input
                          placeholder="RAM"
                          value={editingPlan.ram || ""}
                          onChange={(e) => setEditingPlan({ ...editingPlan, ram: e.target.value })}
                          className="rounded-lg bg-black/60 border border-white/15 px-3 py-1.5 text-xs text-white"
                        />
                        <input
                          placeholder="Storage"
                          value={editingPlan.storage || ""}
                          onChange={(e) =>
                            setEditingPlan({ ...editingPlan, storage: e.target.value })
                          }
                          className="rounded-lg bg-black/60 border border-white/15 px-3 py-1.5 text-xs text-white"
                        />
                        <input
                          placeholder="Bandwidth"
                          value={editingPlan.bandwidth || ""}
                          onChange={(e) =>
                            setEditingPlan({ ...editingPlan, bandwidth: e.target.value })
                          }
                          className="rounded-lg bg-black/60 border border-white/15 px-3 py-1.5 text-xs text-white"
                        />
                      </div>

                      <input
                        placeholder='Custom Specs JSON (e.g. {"Slots": "500"})'
                        value={customSpecsText}
                        onChange={(e) => setCustomSpecsText(e.target.value)}
                        className="w-full rounded-lg bg-black/60 border border-white/15 px-3 py-1.5 text-xs font-mono text-white"
                      />

                      <div className="flex flex-wrap items-center gap-4 text-xs text-white/80">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(editingPlan.is_popular)}
                            onChange={(e) =>
                              setEditingPlan({ ...editingPlan, is_popular: e.target.checked })
                            }
                          />
                          Popular Plan
                        </label>
                        <select
                          value={editingPlan.status || "active"}
                          onChange={(e) =>
                            setEditingPlan({
                              ...editingPlan,
                              status: e.target.value as "active" | "coming_soon" | "disabled",
                            })
                          }
                          className="rounded-lg bg-black/60 border border-white/15 px-2.5 py-1 text-xs text-white"
                        >
                          <option value="active">Active</option>
                          <option value="coming_soon">Coming Soon</option>
                          <option value="disabled">Disabled</option>
                        </select>
                        <div className="ml-auto flex gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingPlan(null)}
                            className="px-3 py-1.5 text-xs text-white/60"
                          >
                            Cancel
                          </button>
                          <button type="submit" className="hx-btn-primary px-4 py-1.5 rounded-lg font-bold cursor-pointer">
                            Save Plan
                          </button>
                        </div>
                      </div>
                    </form>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {servicePlans.map((p) => (
                      <div
                        key={p.id}
                        className="rounded-xl bg-white/[0.04] border border-white/10 p-3 flex items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <div className="font-bold text-white">{p.name}</div>
                          <div className="text-white/55 font-mono">
                            {currency}
                            {p.monthly_price}/mo • {p.cpu} • {p.ram}
                          </div>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => startEditPlan(p)}
                            className="p-1.5 rounded bg-white/10 text-white cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deletePlan(p.id)}
                            className="p-1.5 rounded bg-red-500/15 text-red-200 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
