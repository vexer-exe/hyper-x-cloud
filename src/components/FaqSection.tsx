"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import type { FaqItem, WebsiteContent } from "@/types/database";

export function FaqSection({
  items,
  content,
}: {
  items: FaqItem[];
  content?: WebsiteContent;
}) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  const badge = content?.badge || "KNOWLEDGE BASE";
  const title = content?.title || "Frequently Asked Questions";
  const description =
    content?.description ||
    "Clear answers on provisioning speed, live resource scaling, DDoS protection, and our uptime SLA.";

  return (
    <section id="faq" className="py-16 sm:py-24 relative z-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 space-y-3">
          <span
            className="inline-block text-xs font-bold tracking-widest uppercase px-3.5 py-1.5 rounded-full border border-white/15 bg-white/5"
            style={{ color: "var(--primary-color)" }}
          >
            {badge}
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            {title}
          </h2>
          <p className="text-sm sm:text-base text-white/65">{description}</p>
        </div>

        <div className="space-y-3.5">
          {items.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id} className="liquid-glass overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-bold text-white">{item.question}</span>
                  <ChevronDown
                    className={`w-5 h-5 shrink-0 transition-transform duration-300 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    style={{ color: isOpen ? "var(--primary-color)" : "rgba(255,255,255,0.55)" }}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-5 text-sm text-white/70 leading-relaxed border-t border-white/10 pt-4">
                        {item.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
