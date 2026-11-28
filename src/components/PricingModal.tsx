"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  Cpu,
  Globe,
  HardDrive,
  Layers,
  Network,
  Plus,
  Server,
  Sparkles,
  Wifi,
  X,
} from "lucide-react";
import { ReceiptPrinter } from "@/components/reactbits/ReceiptPrinter";
import type { ServerAddon, ServerPlan } from "@/types/database";

interface PricingModalProps {
  plan: ServerPlan | null;
  addons: ServerAddon[];
  currency: string;
  onClose: () => void;
}

export function PricingModal({ plan, addons, currency, onClose }: PricingModalProps) {
  const [billing, setBilling] = useState<"monthly" | "yearly" | "custom">("monthly");
  const [selectedOs, setSelectedOs] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [deployed, setDeployed] = useState(false);

  useEffect(() => {
    if (!plan) return;
    setBilling("monthly");
    setSelectedOs(plan.operating_systems[0] || "Ubuntu 24.04 LTS");
    setSelectedLocation(plan.server_locations[0] || "Mumbai, IN");
    setSelectedAddonIds(addons.filter((a) => a.is_required).map((a) => a.id));
    setDeployed(false);
  }, [plan, addons]);

  const basePrice = useMemo(() => {
    if (!plan) return 0;
    if (billing === "yearly") return plan.yearly_price;
    if (billing === "custom" && plan.custom_billing_price > 0) return plan.custom_billing_price;
    return plan.monthly_price;
  }, [plan, billing]);

  const billingSuffix = useMemo(() => {
    if (!plan) return "/month";
    if (billing === "yearly") return "/year";
    if (billing === "custom" && plan.custom_billing_label) return `/${plan.custom_billing_label.toLowerCase()}`;
    return "/month";
  }, [plan, billing]);

  const selectedAddons = useMemo(
    () => addons.filter((a) => selectedAddonIds.includes(a.id)),
    [addons, selectedAddonIds]
  );

  const addonsRecurringTotal = useMemo(() => {
    return selectedAddons.reduce((sum, addon) => {
      if (addon.billing_type === "one_time") return sum;
      if (billing === "yearly" && addon.billing_type === "monthly") {
        return sum + addon.price * 12;
      }
      if (billing === "monthly" && addon.billing_type === "yearly") {
        return sum + Math.round(addon.price / 12);
      }
      return sum + addon.price;
    }, 0);
  }, [selectedAddons, billing]);

  const oneTimeTotal = useMemo(() => {
    return selectedAddons
      .filter((a) => a.billing_type === "one_time")
      .reduce((sum, a) => sum + a.price, 0);
  }, [selectedAddons]);

  const grandTotal = basePrice + addonsRecurringTotal;

  const toggleAddon = (addon: ServerAddon) => {
    if (addon.is_required) return;
    setSelectedAddonIds((prev) =>
      prev.includes(addon.id) ? prev.filter((id) => id !== addon.id) : [...prev, addon.id]
    );
  };

  return (
    <AnimatePresence>
      {plan && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="liquid-glass-elevated w-full max-w-4xl max-h-[92vh] overflow-y-auto p-5 sm:p-8 bg-[#0e0508]/95"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/10">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Server className="w-4 h-4" style={{ color: "var(--primary-color)" }} />
                  <span className="text-xs font-mono uppercase tracking-widest text-white/60">
                    {plan.subtitle || "Server Configuration"}
                  </span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                  {plan.name} Tower Configurator
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-white/70 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 pt-6">
              {/* Left: Specs, OS, Location, Add-ons */}
              <div className="lg:col-span-7 space-y-6">
                {/* Hardware Specs */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-white/55 mb-3">
                    Included Hardware Specifications
                  </h4>
                  <div className="grid grid-cols-2 gap-3 text-xs sm:text-sm">
                    <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3 flex items-center gap-2.5">
                      <Cpu className="w-4 h-4 shrink-0" style={{ color: "var(--primary-color)" }} />
                      <div>
                        <div className="text-[11px] text-white/45">Compute</div>
                        <div className="font-semibold text-white">{plan.cpu_cores}</div>
                      </div>
                    </div>
                    <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3 flex items-center gap-2.5">
                      <Network className="w-4 h-4 shrink-0" style={{ color: "var(--primary-color)" }} />
                      <div>
                        <div className="text-[11px] text-white/45">Memory</div>
                        <div className="font-semibold text-white">{plan.ram}</div>
                      </div>
                    </div>
                    <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3 flex items-center gap-2.5">
                      <HardDrive className="w-4 h-4 shrink-0" style={{ color: "var(--primary-color)" }} />
                      <div>
                        <div className="text-[11px] text-white/45">Storage</div>
                        <div className="font-semibold text-white">{plan.ssd_storage}</div>
                      </div>
                    </div>
                    <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3 flex items-center gap-2.5">
                      <Wifi className="w-4 h-4 shrink-0" style={{ color: "var(--primary-color)" }} />
                      <div>
                        <div className="text-[11px] text-white/45">Network</div>
                        <div className="font-semibold text-white">{plan.bandwidth}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Billing Cycle */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-white/55 mb-2.5">
                    Billing Cycle
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setBilling("monthly")}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        billing === "monthly"
                          ? "hx-btn-primary border-transparent"
                          : "bg-white/5 border-white/10 text-white/75 hover:bg-white/10"
                      }`}
                    >
                      Monthly ({currency}
                      {plan.monthly_price}/mo)
                    </button>
                    <button
                      type="button"
                      onClick={() => setBilling("yearly")}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        billing === "yearly"
                          ? "hx-btn-primary border-transparent"
                          : "bg-white/5 border-white/10 text-white/75 hover:bg-white/10"
                      }`}
                    >
                      Yearly ({currency}
                      {plan.yearly_price}/yr)
                    </button>
                    {plan.custom_billing_label && plan.custom_billing_price > 0 && (
                      <button
                        type="button"
                        onClick={() => setBilling("custom")}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                          billing === "custom"
                            ? "hx-btn-primary border-transparent"
                            : "bg-white/5 border-white/10 text-white/75 hover:bg-white/10"
                        }`}
                      >
                        {plan.custom_billing_label} ({currency}
                        {plan.custom_billing_price})
                      </button>
                    )}
                  </div>
                </div>

                {/* OS & Location */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-white/55 mb-2">
                      <Layers className="w-3.5 h-3.5 inline mr-1" />
                      Operating System
                    </label>
                    <select
                      value={selectedOs}
                      onChange={(e) => setSelectedOs(e.target.value)}
                      className="w-full rounded-xl bg-black/60 border border-white/15 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[var(--primary-color)]"
                    >
                      {plan.operating_systems.map((os) => (
                        <option key={os} value={os} className="bg-[#12060a]">
                          {os}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-white/55 mb-2">
                      <Globe className="w-3.5 h-3.5 inline mr-1" />
                      Data Center Location
                    </label>
                    <select
                      value={selectedLocation}
                      onChange={(e) => setSelectedLocation(e.target.value)}
                      className="w-full rounded-xl bg-black/60 border border-white/15 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[var(--primary-color)]"
                    >
                      {plan.server_locations.map((loc) => (
                        <option key={loc} value={loc} className="bg-[#12060a]">
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Extra Pricing Add-ons */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-white/55 mb-3">
                    Optional Resource Add-ons
                  </h4>
                  <div className="space-y-2.5">
                    {addons.map((addon) => {
                      const active = selectedAddonIds.includes(addon.id);
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          onClick={() => toggleAddon(addon)}
                          className={`w-full text-left rounded-xl p-3.5 border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                            active
                              ? "bg-white/[0.09] border-[var(--primary-color)]"
                              : "bg-white/[0.03] border-white/10 hover:bg-white/[0.06]"
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className={`w-5 h-5 rounded-md flex items-center justify-center mt-0.5 border ${
                                active
                                  ? "border-transparent text-white"
                                  : "border-white/25 bg-black/30"
                              }`}
                              style={active ? { backgroundColor: "var(--primary-color)" } : undefined}
                            >
                              {active ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3 h-3 text-white/40" />}
                            </div>
                            <div>
                              <div className="text-sm font-semibold text-white flex items-center gap-2">
                                <span>{addon.name}</span>
                                {addon.is_required && (
                                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-white/70">
                                    Required
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-white/55">{addon.description}</p>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-sm font-bold text-white font-mono">
                              +{currency}
                              {addon.price}
                            </span>
                            <span className="block text-[10px] text-white/50">
                              /{addon.billing_type}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right: Live Price Summary */}
              <div className="lg:col-span-5">
                <div className="liquid-glass p-5 sm:p-6 bg-white/[0.04] sticky top-4 space-y-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-white/55">
                      Order Summary
                    </span>
                    <Sparkles className="w-4 h-4" style={{ color: "var(--primary-color)" }} />
                  </div>

                  <div className="space-y-2.5 text-sm border-b border-white/10 pb-4">
                    <div className="flex justify-between text-white/85">
                      <span>{plan.name} Base Plan</span>
                      <span className="font-mono font-semibold">
                        {currency}
                        {basePrice.toLocaleString("en-IN")}
                        {billingSuffix}
                      </span>
                    </div>

                    {selectedAddons.map((addon) => (
                      <div key={addon.id} className="flex justify-between text-xs text-white/65">
                        <span>+ {addon.name}</span>
                        <span className="font-mono">
                          {currency}
                          {billing === "yearly" && addon.billing_type === "monthly"
                            ? addon.price * 12
                            : addon.price}
                          /{addon.billing_type === "one_time" ? "once" : billing === "yearly" ? "yr" : "mo"}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div>
                    <div className="text-xs text-white/55 mb-1">Calculated Total</div>
                    <div className="flex items-baseline gap-1.5">
                      <span
                        className="text-4xl font-extrabold font-mono"
                        style={{ color: "var(--text-color)" }}
                      >
                        {currency}
                        {grandTotal.toLocaleString("en-IN")}
                      </span>
                      <span className="text-sm text-white/60">{billingSuffix}</span>
                    </div>
                    {oneTimeTotal > 0 && (
                      <div className="text-xs text-white/55 mt-1">
                        + {currency}
                        {oneTimeTotal} one-time setup fee
                      </div>
                    )}
                  </div>

                  <div className="text-xs text-white/60 space-y-1.5 bg-black/30 rounded-xl p-3 border border-white/10">
                    <div>
                      <span className="text-white/40">OS:</span> {selectedOs}
                    </div>
                    <div>
                      <span className="text-white/40">Region:</span> {selectedLocation}
                    </div>
                  </div>

                  {deployed ? (
                    <div className="space-y-4 pt-1">
                      <div className="rounded-2xl p-3 bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 text-xs flex items-center justify-between">
                        <div className="flex items-center gap-2 font-bold">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>Node Deployment Scheduled</span>
                        </div>
                        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                          Receipt Ready
                        </span>
                      </div>

                      <ReceiptPrinter
                        serviceName="Cloud VPS / Dedicated"
                        planName={plan.name}
                        amount={grandTotal.toLocaleString("en-IN")}
                        currency={currency}
                        billingCycle={billing}
                        location={selectedLocation}
                        specs={[
                          { label: "vCPU", value: plan.cpu_cores },
                          { label: "Memory", value: plan.ram },
                          { label: "Storage", value: plan.ssd_storage },
                          { label: "OS", value: selectedOs },
                          { label: "Bandwidth", value: plan.bandwidth },
                        ]}
                      />
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDeployed(true)}
                      className="w-full hx-btn-primary py-3.5 rounded-2xl text-sm font-bold cursor-pointer"
                    >
                      Get Started — Deploy Now
                    </button>
                  )}

                  <ul className="space-y-1.5 pt-1">
                    {plan.custom_features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-xs text-white/65">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
