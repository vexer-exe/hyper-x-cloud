"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, CheckCircle2, Globe, Plus, X } from "lucide-react";
import { ServiceIcon } from "@/components/ServiceIcon";
import { ReceiptPrinter } from "@/components/reactbits/ReceiptPrinter";
import type { HostingService, HostingServicePlan, ServerAddon } from "@/types/database";

interface ServiceOrderModalProps {
  service: HostingService | null;
  plan: HostingServicePlan | null;
  addons: ServerAddon[];
  currency: string;
  onClose: () => void;
}

export function ServiceOrderModal({
  service,
  plan,
  addons,
  currency,
  onClose,
}: ServiceOrderModalProps) {
  const [billing, setBilling] = useState<"monthly" | "quarterly" | "yearly">("monthly");
  const [location, setLocation] = useState("");
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!service) return;
    setBilling("monthly");
    setLocation(service.server_locations[0] || "Mumbai, IN");
    setSelectedAddonIds(addons.filter((a) => a.is_required).map((a) => a.id));
    setSubmitted(false);
  }, [service, plan, addons]);

  const basePrice = useMemo(() => {
    if (!plan) return service?.starting_price || 0;
    if (billing === "quarterly") return plan.quarterly_price || plan.monthly_price * 3;
    if (billing === "yearly") return plan.yearly_price || plan.monthly_price * 10;
    return plan.monthly_price;
  }, [plan, service, billing]);

  const billingSuffix = billing === "quarterly" ? "/3 mo" : billing === "yearly" ? "/year" : "/month";

  const selectedAddons = useMemo(
    () => addons.filter((a) => selectedAddonIds.includes(a.id)),
    [addons, selectedAddonIds]
  );

  const addonsTotal = useMemo(() => {
    return selectedAddons.reduce((sum, a) => {
      if (a.billing_type === "one_time") return sum;
      if (billing === "quarterly" && a.billing_type === "monthly") return sum + a.price * 3;
      if (billing === "yearly" && a.billing_type === "monthly") return sum + a.price * 12;
      return sum + a.price;
    }, 0);
  }, [selectedAddons, billing]);

  const total = basePrice + addonsTotal;

  const toggleAddon = (addon: ServerAddon) => {
    if (addon.is_required) return;
    setSelectedAddonIds((prev) =>
      prev.includes(addon.id) ? prev.filter((id) => id !== addon.id) : [...prev, addon.id]
    );
  };

  return (
    <AnimatePresence>
      {service && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            onClick={(e) => e.stopPropagation()}
            className="liquid-glass-elevated w-full max-w-2xl p-6 sm:p-7 bg-[#0e0508]/95 space-y-5 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-white/5 border border-white/15 flex items-center justify-center">
                  <ServiceIcon iconKey={service.icon_key} iconUrl={service.icon_url} className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-white">
                    {service.name} {plan ? `— ${plan.name}` : ""}
                  </h3>
                  <p className="text-xs text-white/55">Manual Provisioning Order Request</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-white/55 mb-2">
                  Billing Cycle
                </div>
                <div className="flex flex-wrap gap-2">
                  {(["monthly", "quarterly", "yearly"] as const).map((cycle) => (
                    <button
                      key={cycle}
                      type="button"
                      onClick={() => setBilling(cycle)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold capitalize cursor-pointer border ${
                        billing === cycle
                          ? "hx-btn-primary border-transparent"
                          : "bg-white/5 border-white/10 text-white/75"
                      }`}
                    >
                      {cycle}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-white/55 mb-2">
                  <Globe className="w-3.5 h-3.5 inline mr-1" />
                  Server Location
                </label>
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full rounded-xl bg-black/60 border border-white/15 px-3 py-2.5 text-sm text-white"
                >
                  {service.server_locations.map((loc) => (
                    <option key={loc} value={loc} className="bg-[#12060a]">
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              {addons.length > 0 && (
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-white/55 mb-2">
                    Optional Add-ons
                  </div>
                  <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                    {addons.map((addon) => {
                      const active = selectedAddonIds.includes(addon.id);
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          onClick={() => toggleAddon(addon)}
                          className={`w-full text-left rounded-xl p-3 border flex items-center justify-between gap-3 cursor-pointer ${
                            active
                              ? "bg-white/[0.09] border-[var(--primary-color)]"
                              : "bg-white/[0.03] border-white/10"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`w-4 h-4 rounded flex items-center justify-center border ${
                                active ? "border-transparent text-white" : "border-white/25"
                              }`}
                              style={active ? { backgroundColor: "var(--primary-color)" } : undefined}
                            >
                              {active ? <Check className="w-3 h-3" /> : <Plus className="w-2.5 h-2.5 text-white/40" />}
                            </div>
                            <span className="text-xs font-semibold text-white">{addon.name}</span>
                          </div>
                          <span className="text-xs font-mono text-white/80">
                            +{currency}
                            {addon.price}/{addon.billing_type}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {!submitted ? (
                <div className="liquid-glass p-4 flex items-center justify-between">
                  <div>
                    <div className="text-xs text-white/55">Estimated Total</div>
                    <div className="text-2xl font-extrabold font-mono text-white">
                      {currency}
                      {total.toLocaleString("en-IN")}
                      <span className="text-xs font-normal text-white/60 ml-1">{billingSuffix}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSubmitted(true)}
                    className="hx-btn-primary px-5 py-3 rounded-xl text-xs sm:text-sm font-bold cursor-pointer"
                  >
                    Submit Order Request
                  </button>
                </div>
              ) : (
                <div className="py-2 space-y-4">
                  <div className="rounded-2xl p-3 bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 text-xs flex items-center justify-between">
                    <div className="flex items-center gap-2 font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>Order Request Logged & Invoiced</span>
                    </div>
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                      Receipt Ready
                    </span>
                  </div>

                  <ReceiptPrinter
                    serviceName={service.name}
                    planName={plan?.name || "Standard Tier"}
                    amount={total.toLocaleString("en-IN")}
                    currency={currency}
                    billingCycle={billing}
                    location={location}
                    specs={[
                      ...(plan
                        ? [
                            { label: "CPU", value: plan.cpu },
                            { label: "RAM", value: plan.ram },
                            { label: "Storage", value: plan.storage },
                            { label: "Bandwidth", value: plan.bandwidth },
                          ]
                        : []),
                      ...selectedAddons.map((a) => ({
                        label: a.name,
                        value: `${currency}${a.price} (${a.billing_type})`,
                      })),
                    ]}
                  />

                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer transition-colors"
                    >
                      Close Window
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
