"use client";

import React from "react";
import { motion } from "framer-motion";
import { Quote, Star } from "lucide-react";
import type { Testimonial, WebsiteContent } from "@/types/database";

export function TestimonialsSection({
  testimonials,
  content,
}: {
  testimonials: Testimonial[];
  content?: WebsiteContent;
}) {
  const badge = content?.badge || "TRUSTED WORLDWIDE";
  const title = content?.title || "Loved by Engineering Teams";
  const description =
    content?.description ||
    "Thousands of developers, agencies, and high-growth startups run their mission-critical workloads on Hyper X Cloud.";

  return (
    <section id="testimonials" className="py-16 sm:py-24 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: idx * 0.08, duration: 0.45 }}
              whileHover={{ y: -4 }}
              className="liquid-glass p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, starIdx) => (
                      <Star
                        key={starIdx}
                        className="w-4 h-4"
                        style={{
                          color: starIdx < item.rating ? "var(--primary-color)" : "rgba(255,255,255,0.2)",
                          fill: starIdx < item.rating ? "var(--primary-color)" : "transparent",
                        }}
                      />
                    ))}
                  </div>
                  <Quote className="w-5 h-5 text-white/20" />
                </div>

                <p className="text-sm text-white/80 leading-relaxed">&ldquo;{item.review_text}&rdquo;</p>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-white/10">
                <img
                  src={
                    item.customer_image ||
                    `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(item.customer_name)}`
                  }
                  alt={item.customer_name}
                  className="w-10 h-10 rounded-full object-cover border border-white/20 bg-white/10"
                />
                <div>
                  <div className="text-sm font-bold text-white">{item.customer_name}</div>
                  <div className="text-xs text-white/55">{item.customer_role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
