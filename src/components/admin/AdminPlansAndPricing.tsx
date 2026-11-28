"use client";

import React, { useState } from "react";
import { Edit3, Plus, Sparkles, Trash2 } from "lucide-react";
import type { ServerAddon, ServerPlan } from "@/types/database";

export function notifySiteSync() {
  if (typeof BroadcastChannel !== "undefined") {
    const ch = new BroadcastChannel("hx-site-sync");
    ch.postMessage({ updatedAt: Date.now() });
    ch.close();
  }
}

export function AdminPlansPanel({
  plans,
  currency,
  onReload,
}: {
  plans: ServerPlan[];
  currency: string;
  onReload: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<Partial<ServerPlan> | null>(null);
  const [saving, setSaving] = useState(false);

  const startNew = () =>
    setEditing({
      name: "",
      subtitle: "Cloud Node",
      description: "",
      monthly_price: 199,
      yearly_price: 1990,
      custom_billing_label: "",
      custom_billing_price: 0,
      cpu_cores: "4 vCPU",
      ram: "8 GB DDR5",
      ssd_storage: "160 GB NVMe",
      bandwidth: "6 TB",
      operating_systems: ["Ubuntu 24.04 LTS", "Debian 12", "AlmaLinux 9"],
      server_locations: ["Mumbai, IN", "Singapore, SG", "Frankfurt, DE"],
      custom_features: ["Free SSL", "DDoS Protection", "10 Gbps Uplink"],
      is_popular: false,
      is_enabled: true,
      image_url: "",
      sort_order: plans.length + 1,
    });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    const method = editing.id ? "PUT" : "POST";
    await fetch("/api/admin/plans", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    setSaving(false);
    setEditing(null);
    await onReload();
    notifySiteSync();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/admin/plans?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await onReload();
    notifySiteSync();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-white">Server Plans</h2>
          <p className="text-xs text-white/60">Create, edit, reorder, and toggle server towers.</p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="hx-btn-primary px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Server Plan
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="liquid-glass-elevated p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">
              {editing.id ? `Edit ${editing.name}` : "Create New Server Plan"}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs text-white/60 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              required
              placeholder="Plan Name (e.g. Pro)"
              value={editing.name || ""}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
            />
            <input
              placeholder="Subtitle (e.g. HyperCore X2)"
              value={editing.subtitle || ""}
              onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
              className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
            />
            <input
              type="number"
              placeholder="Sort Order"
              value={editing.sort_order ?? 1}
              onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })}
              className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
            />
          </div>

          <textarea
            rows={2}
            placeholder="Plan Description"
            value={editing.description || ""}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-[11px] text-white/55">Monthly Price ({currency})</label>
              <input
                type="number"
                required
                value={editing.monthly_price ?? 0}
                onChange={(e) => setEditing({ ...editing, monthly_price: Number(e.target.value) })}
                className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-[11px] text-white/55">Yearly Price ({currency})</label>
              <input
                type="number"
                required
                value={editing.yearly_price ?? 0}
                onChange={(e) => setEditing({ ...editing, yearly_price: Number(e.target.value) })}
                className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-[11px] text-white/55">Custom Billing Label</label>
              <input
                placeholder="Quarterly"
                value={editing.custom_billing_label || ""}
                onChange={(e) => setEditing({ ...editing, custom_billing_label: e.target.value })}
                className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-[11px] text-white/55">Custom Billing Price</label>
              <input
                type="number"
                value={editing.custom_billing_price ?? 0}
                onChange={(e) =>
                  setEditing({ ...editing, custom_billing_price: Number(e.target.value) })
                }
                className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <input
              placeholder="CPU Cores"
              value={editing.cpu_cores || ""}
              onChange={(e) => setEditing({ ...editing, cpu_cores: e.target.value })}
              className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
            />
            <input
              placeholder="RAM"
              value={editing.ram || ""}
              onChange={(e) => setEditing({ ...editing, ram: e.target.value })}
              className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
            />
            <input
              placeholder="SSD Storage"
              value={editing.ssd_storage || ""}
              onChange={(e) => setEditing({ ...editing, ssd_storage: e.target.value })}
              className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
            />
            <input
              placeholder="Bandwidth"
              value={editing.bandwidth || ""}
              onChange={(e) => setEditing({ ...editing, bandwidth: e.target.value })}
              className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-[11px] text-white/55">Operating Systems (comma-separated)</label>
              <input
                value={(editing.operating_systems || []).join(", ")}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    operating_systems: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-[11px] text-white/55">Locations (comma-separated)</label>
              <input
                value={(editing.server_locations || []).join(", ")}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    server_locations: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-[11px] text-white/55">Features (comma-separated)</label>
              <input
                value={(editing.custom_features || []).join(", ")}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    custom_features: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
            <input
              placeholder="Optional Server Image URL"
              value={editing.image_url || ""}
              onChange={(e) => setEditing({ ...editing, image_url: e.target.value })}
              className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white"
            />
            <label className="flex items-center gap-2 text-xs text-white/80 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.is_popular)}
                onChange={(e) => setEditing({ ...editing, is_popular: e.target.checked })}
              />
              Mark as Most Popular
            </label>
            <label className="flex items-center gap-2 text-xs text-white/80 cursor-pointer">
              <input
                type="checkbox"
                checked={editing.is_enabled !== false}
                onChange={(e) => setEditing({ ...editing, is_enabled: e.target.checked })}
              />
              Plan Enabled
            </label>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              disabled={saving}
              className="hx-btn-primary px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
            >
              {saving ? "Saving..." : "Save Server Plan"}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {plans.map((plan) => (
          <div key={plan.id} className="liquid-glass p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono text-white/50">#{plan.sort_order}</span>
                <div className="flex items-center gap-1.5">
                  {plan.is_popular && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-white flex items-center gap-1">
                      <Sparkles className="w-3 h-3" style={{ color: "var(--primary-color)" }} />
                      Popular
                    </span>
                  )}
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full ${
                      plan.is_enabled
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-red-500/20 text-red-300"
                    }`}
                  >
                    {plan.is_enabled ? "Active" : "Disabled"}
                  </span>
                </div>
              </div>
              <h3 className="text-lg font-bold text-white">{plan.name}</h3>
              <div className="text-2xl font-extrabold font-mono text-white">
                {currency}
                {plan.monthly_price}
                <span className="text-xs font-normal text-white/55">/mo</span>
              </div>
              <div className="text-xs text-white/60">
                {plan.cpu_cores} • {plan.ram} • {plan.ssd_storage}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setEditing(plan)}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-white flex items-center gap-1 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(plan.id)}
                className="px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/30 text-xs text-red-200 flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminAddonsPanel({
  addons,
  currency,
  onReload,
}: {
  addons: ServerAddon[];
  currency: string;
  onReload: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<Partial<ServerAddon> | null>(null);

  const startNew = () =>
    setEditing({
      name: "",
      description: "",
      price: 100,
      billing_type: "monthly",
      category: "compute",
      is_required: false,
      is_enabled: true,
      sort_order: addons.length + 1,
    });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    await fetch("/api/admin/addons", {
      method: editing.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    setEditing(null);
    await onReload();
    notifySiteSync();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/admin/addons?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await onReload();
    notifySiteSync();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-white">Extra Pricing & Add-ons</h2>
          <p className="text-xs text-white/60">
            Configure modular RAM, SSD, CPU, backup, IP, and support add-ons.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="hx-btn-primary px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Extra Pricing
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="liquid-glass-elevated p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              required
              placeholder="Add-on Name"
              value={editing.name || ""}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
            />
            <input
              type="number"
              required
              placeholder="Price"
              value={editing.price ?? 0}
              onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
              className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
            />
            <select
              value={editing.billing_type || "monthly"}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  billing_type: e.target.value as "monthly" | "yearly" | "one_time",
                })
              }
              className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
            >
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
              <option value="one_time">One-Time</option>
            </select>
          </div>
          <input
            placeholder="Description"
            value={editing.description || ""}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
          />
          <div className="flex flex-wrap items-center gap-5 text-xs text-white/80">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.is_required)}
                onChange={(e) => setEditing({ ...editing, is_required: e.target.checked })}
              />
              Required
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={editing.is_enabled !== false}
                onChange={(e) => setEditing({ ...editing, is_enabled: e.target.checked })}
              />
              Enabled
            </label>
            <button type="submit" className="ml-auto hx-btn-primary px-4 py-2 rounded-xl font-bold cursor-pointer">
              Save Add-on
            </button>
          </div>
        </form>
      )}

      <div className="space-y-2.5">
        {addons.map((addon) => (
          <div
            key={addon.id}
            className="liquid-glass p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-white">{addon.name}</span>
                {addon.is_required && (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-white/10 text-white/75">
                    Required
                  </span>
                )}
                {!addon.is_enabled && (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-red-500/20 text-red-300">
                    Disabled
                  </span>
                )}
              </div>
              <p className="text-xs text-white/55">{addon.description}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-mono font-bold text-white">
                {currency}
                {addon.price}/{addon.billing_type}
              </span>
              <button
                type="button"
                onClick={() => setEditing(addon)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(addon.id)}
                className="p-2 rounded-lg bg-red-500/15 hover:bg-red-500/30 text-red-200 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
