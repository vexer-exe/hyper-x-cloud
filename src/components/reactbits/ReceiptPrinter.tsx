"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Printer, Check, Copy, Scissors, Sparkles, RefreshCw } from "lucide-react";
import "./ReceiptPrinter.css";

export interface ReceiptPrinterProps {
  orderId?: string;
  serviceName?: string;
  planName?: string;
  amount?: string | number;
  currency?: string;
  billingCycle?: string;
  location?: string;
  specs?: { label: string; value: string }[];
  customerEmail?: string;
  timestamp?: string;
  autoPrint?: boolean;
  onTear?: () => void;
  className?: string;
}

export function ReceiptPrinter({
  orderId = "HX-" + Math.floor(100000 + Math.random() * 900000),
  serviceName = "FiveM Hosting",
  planName = "Pro Performance",
  amount = 699,
  currency = "₹",
  billingCycle = "monthly",
  location = "Mumbai, IN (AP-SOUTH)",
  specs = [
    { label: "CPU", value: "4 vCPU High-Freq" },
    { label: "RAM", value: "12 GB DDR5" },
    { label: "Disk", value: "120 GB NVMe Gen4" },
    { label: "DDoS", value: "Hardware Anti-DDoS" },
  ],
  customerEmail = "client@hyperxcloud.com",
  timestamp = new Date().toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }),
  autoPrint = true,
  onTear,
  className = "",
}: ReceiptPrinterProps) {
  const [isPrinting, setIsPrinting] = useState(autoPrint);
  const [isTorn, setIsTorn] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (autoPrint) {
      setIsPrinting(true);
      const timer = setTimeout(() => {
        setIsPrinting(false);
      }, 1600);
      return () => clearTimeout(timer);
    }
  }, [autoPrint]);

  const handlePrintAgain = () => {
    setIsTorn(false);
    setIsPrinting(true);
    setTimeout(() => {
      setIsPrinting(false);
    }, 1600);
  };

  const handleTearOff = () => {
    setIsTorn(true);
    if (onTear) onTear();
  };

  const handleCopy = () => {
    const text = `HYPER X CLOUD RECEIPT\nOrder: ${orderId}\nService: ${serviceName} (${planName})\nAmount: ${currency}${amount}/${billingCycle}\nLocation: ${location}\nStatus: CONFIRMED\nDate: ${timestamp}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`receipt-printer-wrapper ${className}`}>
      {/* Physical Thermal Printer Chassis */}
      <div className="receipt-printer-chassis">
        <div className="receipt-printer-slot">
          <div className="receipt-printer-cutter" />
        </div>

        <div className="receipt-printer-controls">
          <div className="flex items-center gap-2">
            <div className="receipt-printer-led" />
            <span className="text-[10px] font-mono tracking-wider uppercase text-white/50">
              {isPrinting ? "FEEDING..." : "PRINTER READY"}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrintAgain}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors cursor-pointer"
              title="Feed Paper Again"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isPrinting ? "animate-spin" : ""}`} />
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors cursor-pointer"
              title="Copy Receipt"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
            {!isTorn && !isPrinting && (
              <button
                type="button"
                onClick={handleTearOff}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-mono text-white/90 cursor-pointer transition-colors"
                title="Tear Off Paper"
              >
                <Scissors className="w-3 h-3" />
                <span>Tear</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Extruding Thermal Paper Receipt */}
      <AnimatePresence mode="wait">
        <motion.div
          key={isTorn ? "torn" : "sheet"}
          initial={{ y: -80, opacity: 0, scaleY: 0.2 }}
          animate={{
            y: isTorn ? 14 : 0,
            opacity: 1,
            scaleY: 1,
            rotate: isTorn ? -1.5 : 0,
          }}
          exit={{ opacity: 0, y: 30 }}
          transition={{
            duration: 0.9,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="receipt-paper rounded-b-md"
        >
          {/* Header */}
          <div className="text-center pb-3 border-b border-dashed border-zinc-400/80 space-y-1">
            <div className="font-extrabold tracking-widest text-sm text-zinc-950 uppercase font-mono">
              HYPER X CLOUD
            </div>
            <div className="text-[10px] text-zinc-500 uppercase tracking-wider">
              Next-Gen Cloud & Game Infrastructure
            </div>
            <div className="text-[9px] text-zinc-400 font-mono pt-0.5">
              NODE CLUSTER // TIER-3 AUTOMATED
            </div>
          </div>

          {/* Metadata */}
          <div className="py-2.5 border-b border-dashed border-zinc-400/80 text-[11px] space-y-1 text-zinc-700 font-mono">
            <div className="flex justify-between">
              <span className="text-zinc-500">ORDER NO:</span>
              <span className="font-bold text-zinc-900">{orderId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">DATE:</span>
              <span>{timestamp}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">LOCATION:</span>
              <span>{location}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">CYCLE:</span>
              <span className="uppercase font-semibold text-zinc-900">{billingCycle}</span>
            </div>
          </div>

          {/* Line Items */}
          <div className="py-2.5 border-b border-dashed border-zinc-400/80 space-y-1.5 font-mono">
            <div className="flex justify-between text-[11px] font-bold text-zinc-900">
              <span>{serviceName}</span>
              <span>
                {currency}
                {amount}
              </span>
            </div>
            <div className="text-[10px] text-zinc-600 pl-2">
              Plan: <span className="font-semibold text-zinc-800">{planName}</span>
            </div>
            {specs.map((s) => (
              <div key={s.label} className="text-[9.5px] text-zinc-500 pl-3 flex justify-between">
                <span>• {s.label}</span>
                <span className="text-zinc-700 font-medium">{s.value}</span>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="py-2.5 space-y-1 font-mono text-[11px]">
            <div className="flex justify-between text-zinc-600">
              <span>SUBTOTAL:</span>
              <span>
                {currency}
                {amount}
              </span>
            </div>
            <div className="flex justify-between text-zinc-500 text-[10px]">
              <span>SETUP / TAX:</span>
              <span>FREE (0.00)</span>
            </div>
            <div className="flex justify-between text-xs font-black text-zinc-950 pt-1.5 border-t border-zinc-900/30">
              <span>TOTAL DUE:</span>
              <span className="text-sm font-extrabold text-[var(--primary-color)]">
                {currency}
                {amount}
                <span className="text-[10px] font-normal text-zinc-600 ml-1">/{billingCycle}</span>
              </span>
            </div>
          </div>

          {/* Barcode & Confirmation Footer */}
          <div className="pt-3 border-t border-dashed border-zinc-400/80 text-center space-y-2">
            <div className="inline-block px-2.5 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase bg-emerald-100 text-emerald-800 border border-emerald-300">
              ✓ ORDER LOGGED // ACTIVE
            </div>

            {/* Faux Barcode */}
            <div className="flex justify-center items-center gap-[1.5px] h-9 py-1 opacity-80">
              {[4, 2, 6, 2, 5, 1, 3, 7, 2, 4, 1, 6, 3, 2, 5, 2, 7, 1, 4, 3, 6, 2, 1, 5, 4, 2].map(
                (w, i) => (
                  <div
                    key={i}
                    style={{ width: `${w}px` }}
                    className="h-full bg-zinc-900"
                  />
                )
              )}
            </div>
            <div className="text-[9px] text-zinc-400 font-mono tracking-widest uppercase">
              {orderId.replace(/[^a-zA-Z0-9]/g, "")}
            </div>

            <p className="text-[9px] text-zinc-500 font-mono leading-tight pt-1">
              Thank you for choosing Hyper X Cloud.
              <br />
              Need help? Join discord.gg/hyperx
            </p>
          </div>

          {/* Jagged Serrated Tear Bottom */}
          <div className="receipt-paper-jagged" />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default ReceiptPrinter;
