"use client";

import React from "react";
import Link from "next/link";
import { Code2, Globe, Mail, MessageSquare, Phone, Share2, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/Navbar";
import type { NavigationItem, SiteSettings } from "@/types/database";

export function Footer({
  siteSettings,
  navigationItems,
}: {
  siteSettings: SiteSettings;
  navigationItems: NavigationItem[];
}) {
  const navLinks = navigationItems.filter((n) => n.placement === "footer_nav");
  const hostingLinks = navigationItems.filter((n) => n.placement === "footer_hosting");
  const legalLinks = navigationItems.filter((n) => n.placement === "footer_legal");

  const socials = [
    { label: "X / Twitter", href: siteSettings.social_links?.twitter, icon: Share2 },
    { label: "GitHub", href: siteSettings.social_links?.github, icon: Code2 },
    { label: "Discord", href: siteSettings.social_links?.discord, icon: MessageSquare },
    { label: "LinkedIn", href: siteSettings.social_links?.linkedin, icon: Globe },
  ].filter((s) => Boolean(s.href));

  return (
    <footer id="footer" className="relative z-10 pt-12 pb-10 border-t border-white/10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="liquid-glass p-8 sm:p-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-white/10">
            <div className="md:col-span-5 space-y-4">
              <BrandLogo siteName={siteSettings.site_name} logoUrl={siteSettings.logo_url} />
              <p className="text-sm text-white/65 max-w-sm leading-relaxed">
                {siteSettings.tagline}
              </p>
              <div className="space-y-1.5 text-xs text-white/60">
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5" style={{ color: "var(--primary-color)" }} />
                  <span>{siteSettings.contact_email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5" style={{ color: "var(--primary-color)" }} />
                  <span>{siteSettings.support_phone}</span>
                </div>
              </div>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white/50">Navigation</h4>
              <ul className="space-y-2 text-sm text-white/75">
                {navLinks.map((link) => (
                  <li key={link.id}>
                    <a href={link.href} className="hover:text-white transition-colors">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white/50">Hosting</h4>
              <ul className="space-y-2 text-sm text-white/75">
                {hostingLinks.map((link) => (
                  <li key={link.id}>
                    <a href={link.href} className="hover:text-white transition-colors">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white/50">
                Connect & Admin
              </h4>
              <div className="flex flex-wrap gap-2">
                {socials.map((s) => {
                  const Icon = s.icon;
                  return (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={s.label}
                      className="w-9 h-9 rounded-xl bg-white/[0.05] hover:bg-white/15 border border-white/10 flex items-center justify-center text-white/75 hover:text-white transition-all"
                    >
                      <Icon className="w-4 h-4" />
                    </a>
                  );
                })}
              </div>
              <div className="pt-2">
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/10 border border-white/10 text-white/75 hover:text-white transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5" style={{ color: "var(--primary-color)" }} />
                  <span>Admin Console</span>
                </Link>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
            <div>{siteSettings.footer_copyright}</div>
            <div className="flex items-center gap-5">
              {legalLinks.map((link) => (
                <a key={link.id} href={link.href} className="hover:text-white transition-colors">
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
