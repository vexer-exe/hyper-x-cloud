import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { hashPassword } from "@/lib/auth";
import { HOSTING_SERVICES_SEED } from "@/lib/hosting-seed";
import type {
  ActivityLog,
  AdminUserPublic,
  DashboardOverview,
  FaqItem,
  HostingService,
  HostingServicePlan,
  MediaItem,
  NavigationItem,
  PublicSitePayload,
  ServerAddon,
  ServerFeature,
  ServerPlan,
  SiteSettings,
  Testimonial,
  ThemeSettings,
  WebsiteContent,
} from "@/types/database";

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_PATH = path.join(DATA_DIR, "hyperxcloud.db");

declare global {
  var __hyperxDb: DatabaseSync | undefined;
}

export const DEFAULT_THEME: Omit<ThemeSettings, "updated_at"> = {
  id: "default",
  primary_color: "#FF1028",
  secondary_color: "#8B0015",
  accent_color: "#FF4D62",
  background_color: "#090204",
  text_color: "#F8FAFC",
  button_color: "#FF1028",
  button_glow_color: "#FF1028",
  glass_opacity: 0.12,
  glass_blur: 22,
  border_radius: 22,
  shadow_intensity: 0.55,
};

function getDb(): DatabaseSync {
  if (globalThis.__hyperxDb) {
    return globalThis.__hyperxDb;
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  initSchema(db);
  seedIfEmpty(db);
  globalThis.__hyperxDb = db;
  return db;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS site_settings (
      id TEXT PRIMARY KEY,
      site_name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      logo_url TEXT DEFAULT '',
      currency_symbol TEXT NOT NULL DEFAULT '₹',
      contact_email TEXT NOT NULL,
      support_phone TEXT NOT NULL,
      website_status TEXT NOT NULL DEFAULT 'operational',
      maintenance_mode INTEGER NOT NULL DEFAULT 0,
      seo_title TEXT NOT NULL,
      seo_description TEXT NOT NULL,
      seo_keywords TEXT NOT NULL,
      og_image TEXT DEFAULT '',
      footer_copyright TEXT NOT NULL,
      social_links TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS theme_settings (
      id TEXT PRIMARY KEY,
      primary_color TEXT NOT NULL,
      secondary_color TEXT NOT NULL,
      accent_color TEXT NOT NULL,
      background_color TEXT NOT NULL,
      text_color TEXT NOT NULL,
      button_color TEXT NOT NULL,
      button_glow_color TEXT NOT NULL,
      glass_opacity REAL NOT NULL,
      glass_blur INTEGER NOT NULL,
      border_radius INTEGER NOT NULL,
      shadow_intensity REAL NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS server_plans (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      subtitle TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      monthly_price REAL NOT NULL DEFAULT 0,
      yearly_price REAL NOT NULL DEFAULT 0,
      custom_billing_label TEXT DEFAULT '',
      custom_billing_price REAL DEFAULT 0,
      cpu_cores TEXT NOT NULL,
      ram TEXT NOT NULL,
      ssd_storage TEXT NOT NULL,
      bandwidth TEXT NOT NULL,
      operating_systems TEXT NOT NULL,
      server_locations TEXT NOT NULL,
      custom_features TEXT NOT NULL,
      is_popular INTEGER NOT NULL DEFAULT 0,
      is_enabled INTEGER NOT NULL DEFAULT 1,
      image_url TEXT DEFAULT '',
      tier_accent TEXT DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS server_features (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      icon TEXT NOT NULL DEFAULT 'Zap',
      section TEXT NOT NULL DEFAULT 'strip',
      is_enabled INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS server_addons (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      price REAL NOT NULL DEFAULT 0,
      billing_type TEXT NOT NULL DEFAULT 'monthly',
      category TEXT NOT NULL DEFAULT 'compute',
      is_required INTEGER NOT NULL DEFAULT 0,
      is_enabled INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      customer_role TEXT NOT NULL DEFAULT '',
      customer_image TEXT DEFAULT '',
      review_text TEXT NOT NULL,
      rating INTEGER NOT NULL DEFAULT 5,
      is_enabled INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS faq_items (
      id TEXT PRIMARY KEY,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      is_visible INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS navigation_items (
      id TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      href TEXT NOT NULL,
      placement TEXT NOT NULL DEFAULT 'header',
      is_enabled INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS website_content (
      section_key TEXT PRIMARY KEY,
      badge TEXT DEFAULT '',
      title TEXT DEFAULT '',
      subtitle TEXT DEFAULT '',
      description TEXT DEFAULT '',
      primary_cta_text TEXT DEFAULT '',
      primary_cta_href TEXT DEFAULT '',
      secondary_cta_text TEXT DEFAULT '',
      secondary_cta_href TEXT DEFAULT '',
      extra_json TEXT NOT NULL DEFAULT '{}',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      password_hash TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      last_login TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      id TEXT PRIMARY KEY,
      actor_email TEXT NOT NULL,
      action TEXT NOT NULL,
      target TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS media_items (
      id TEXT PRIMARY KEY,
      filename TEXT NOT NULL,
      url TEXT NOT NULL,
      size INTEGER NOT NULL DEFAULT 0,
      mime_type TEXT NOT NULL DEFAULT 'image/png',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS hosting_services (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'game',
      short_description TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      icon_key TEXT NOT NULL DEFAULT 'vps',
      icon_url TEXT DEFAULT '',
      starting_price REAL NOT NULL DEFAULT 0,
      pricing_status TEXT NOT NULL DEFAULT 'active',
      features TEXT NOT NULL DEFAULT '[]',
      server_locations TEXT NOT NULL DEFAULT '[]',
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_popular INTEGER NOT NULL DEFAULT 0,
      is_enabled INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS hosting_plans (
      id TEXT PRIMARY KEY,
      service_id TEXT NOT NULL REFERENCES hosting_services(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      monthly_price REAL NOT NULL DEFAULT 0,
      quarterly_price REAL NOT NULL DEFAULT 0,
      yearly_price REAL NOT NULL DEFAULT 0,
      cpu TEXT NOT NULL DEFAULT '',
      ram TEXT NOT NULL DEFAULT '',
      storage TEXT NOT NULL DEFAULT '',
      bandwidth TEXT NOT NULL DEFAULT '',
      custom_specs TEXT NOT NULL DEFAULT '{}',
      status TEXT NOT NULL DEFAULT 'active',
      is_popular INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0
    );
  `);
}

function seedIfEmpty(db: DatabaseSync) {
  const now = new Date().toISOString();

  const existingSite = db.prepare("SELECT id FROM site_settings WHERE id = 'default'").get();
  if (!existingSite) {
    db.prepare(`
      INSERT INTO site_settings (
        id, site_name, tagline, logo_url, currency_symbol, contact_email, support_phone,
        website_status, maintenance_mode, seo_title, seo_description, seo_keywords,
        og_image, footer_copyright, social_links, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      "default",
      "Hyper X Cloud",
      "Powering Your Ideas with Next-Gen Liquid Glass Cloud Infrastructure",
      "",
      "₹",
      "support@hyperxcloud.io",
      "+91 800 555 0199",
      "operational",
      0,
      "Hyper X Cloud — Premium Liquid Glass Cloud Hosting",
      "Ultra-fast NVMe cloud hosting with enterprise DDoS protection, global edge nodes, and 24/7 expert support.",
      "cloud hosting, nvme vps, dedicated servers, hyper x cloud, liquid glass hosting",
      "",
      "© 2026 Hyper X Cloud. All rights reserved.",
      JSON.stringify({
        twitter: "https://x.com",
        github: "https://github.com",
        discord: "https://discord.com",
        linkedin: "https://linkedin.com",
      }),
      now
    );
  }

  const existingTheme = db.prepare("SELECT id FROM theme_settings WHERE id = 'default'").get();
  if (!existingTheme) {
    db.prepare(`
      INSERT INTO theme_settings (
        id, primary_color, secondary_color, accent_color, background_color, text_color,
        button_color, button_glow_color, glass_opacity, glass_blur, border_radius, shadow_intensity, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      DEFAULT_THEME.id,
      DEFAULT_THEME.primary_color,
      DEFAULT_THEME.secondary_color,
      DEFAULT_THEME.accent_color,
      DEFAULT_THEME.background_color,
      DEFAULT_THEME.text_color,
      DEFAULT_THEME.button_color,
      DEFAULT_THEME.button_glow_color,
      DEFAULT_THEME.glass_opacity,
      DEFAULT_THEME.glass_blur,
      DEFAULT_THEME.border_radius,
      DEFAULT_THEME.shadow_intensity,
      now
    );
  }

  const planCount = db.prepare("SELECT COUNT(*) as cnt FROM server_plans").get() as { cnt: number };
  if (planCount.cnt === 0) {
    const insertPlan = db.prepare(`
      INSERT INTO server_plans (
        id, slug, name, subtitle, description, monthly_price, yearly_price,
        custom_billing_label, custom_billing_price, cpu_cores, ram, ssd_storage, bandwidth,
        operating_systems, server_locations, custom_features, is_popular, is_enabled,
        image_url, tier_accent, sort_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertPlan.run(
      crypto.randomUUID(),
      "starter",
      "Starter",
      "Edge Node S1",
      "Ideal for personal projects, portfolios, and lightning-fast staging environments.",
      99,
      950,
      "Quarterly",
      279,
      "2 vCPU (AMD EPYC)",
      "4 GB DDR5 ECC",
      "80 GB Gen4 NVMe",
      "4 TB Unmetered Burst",
      JSON.stringify(["Ubuntu 24.04 LTS", "Debian 12", "AlmaLinux 9", "Alpine Linux"]),
      JSON.stringify(["Mumbai, IN", "Singapore, SG", "Frankfurt, DE", "Virginia, US"]),
      JSON.stringify(["Free SSL Certificates", "Automated Weekly Backups", "10 Gbps Network Uplink", "Instant 1-Click Apps"]),
      0,
      1,
      "",
      "",
      1,
      now,
      now
    );

    insertPlan.run(
      crypto.randomUUID(),
      "pro",
      "Pro",
      "HyperCore X2",
      "Engineered for high-traffic SaaS, production APIs, and scalable web applications.",
      299,
      2890,
      "Quarterly",
      849,
      "6 vCPU (AMD EPYC 9654)",
      "16 GB DDR5 ECC",
      "240 GB Gen5 NVMe",
      "12 TB Tier-1 Bandwidth",
      JSON.stringify(["Ubuntu 24.04 LTS", "Debian 12", "AlmaLinux 9", "Rocky Linux 9", "Windows Server 2022"]),
      JSON.stringify(["Mumbai, IN", "Singapore, SG", "Tokyo, JP", "Frankfurt, DE", "London, UK", "Virginia, US"]),
      JSON.stringify(["Always-On DDoS Mitigation", "Daily Snapshots & Rollback", "Dedicated IPv4 + IPv6", "Staging & Git Auto-Deploy", "Priority 24/7 Support"]),
      1,
      1,
      "",
      "",
      2,
      now,
      now
    );

    insertPlan.run(
      crypto.randomUUID(),
      "enterprise",
      "Enterprise",
      "Quantum Cluster Z9",
      "Dedicated bare-metal performance with multi-region failover and custom SLA guarantees.",
      799,
      7690,
      "Quarterly",
      2250,
      "16 vCPU Dedicated",
      "64 GB DDR5 ECC",
      "1 TB RAID-10 NVMe",
      "Unmetered 40 Gbps",
      JSON.stringify(["Ubuntu 24.04 LTS", "Debian 12", "RHEL 9", "Windows Server 2022", "Custom ISO"]),
      JSON.stringify(["Mumbai, IN", "Singapore, SG", "Tokyo, JP", "Frankfurt, DE", "London, UK", "Virginia, US", "Sydney, AU"]),
      JSON.stringify(["99.99% Uptime SLA", "Zero-Downtime Live Migration", "Private VPC & Hardware Firewall", "Hourly Automated Backups", "Dedicated Solutions Architect"]),
      0,
      1,
      "",
      "",
      3,
      now,
      now
    );
  }

  const featureCount = db.prepare("SELECT COUNT(*) as cnt FROM server_features").get() as { cnt: number };
  if (featureCount.cnt === 0) {
    const insertFeature = db.prepare(`
      INSERT INTO server_features (id, title, description, icon, section, is_enabled, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const stripFeatures = [
      ["Blazing Fast Performance", "PCIe Gen5 NVMe arrays & AMD EPYC processors deliver sub-millisecond I/O.", "Zap", 1],
      ["Enterprise-Grade Security", "L3/L4/L7 DDoS scrubbing, hardware isolation, and zero-trust WAF.", "ShieldCheck", 2],
      ["Easy Control Panel", "Intuitive Liquid Glass console with 1-click deploys and live telemetry.", "Sliders", 3],
      ["Worldwide Data Centers", "32+ Tier-4 edge regions across Asia, Europe, and North America.", "Globe", 4],
      ["24/7 Expert Support", "Real systems engineers on standby with under 90-second response times.", "Headphones", 5],
    ];
    for (const [title, desc, icon, order] of stripFeatures) {
      insertFeature.run(crypto.randomUUID(), title, desc, icon, "strip", 1, order);
    }

    const whyFeatures = [
      ["Sub-15ms global latency via Anycast BGP routing", "", "CheckCircle2", 1],
      ["Instant vertical scaling with zero reboot downtime", "", "CheckCircle2", 2],
      ["Automated encrypted off-site snapshots & instant rollback", "", "CheckCircle2", 3],
      ["99.9% hardware & network uptime backed by SLA credits", "", "CheckCircle2", 4],
    ];
    for (const [title, desc, icon, order] of whyFeatures) {
      insertFeature.run(crypto.randomUUID(), title, desc, icon, "why_choose_us", 1, order);
    }
  }

  const addonCount = db.prepare("SELECT COUNT(*) as cnt FROM server_addons").get() as { cnt: number };
  if (addonCount.cnt === 0) {
    const insertAddon = db.prepare(`
      INSERT INTO server_addons (id, name, description, price, billing_type, category, is_required, is_enabled, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const addons = [
      ["Extra 8 GB DDR5 RAM", "High-frequency ECC memory module for memory-intensive workloads.", 100, "monthly", "compute", 0, 1, 1],
      ["Additional 100 GB NVMe SSD", "Enterprise Gen5 NVMe block storage with RAID-10 redundancy.", 80, "monthly", "storage", 0, 1, 2],
      ["Extra 2 vCPU Cores", "Dedicated high-clock AMD EPYC threads for burst compute.", 120, "monthly", "compute", 0, 1, 3],
      ["Automated Daily Backups", "Off-site encrypted snapshots with 30-day point-in-time recovery.", 50, "monthly", "backup", 0, 1, 4],
      ["Dedicated IPv4 Address", "Clean static IPv4 with rDNS & PTR record management.", 60, "monthly", "network", 0, 1, 5],
      ["Managed DevOps Support", "24/7 proactive server monitoring, patching, and incident response.", 199, "monthly", "support", 0, 1, 6],
    ];
    for (const [name, desc, price, billing, cat, req, en, order] of addons) {
      insertAddon.run(crypto.randomUUID(), name, desc, price, billing, cat, req, en, order);
    }
  }

  const testimonialCount = db.prepare("SELECT COUNT(*) as cnt FROM testimonials").get() as { cnt: number };
  if (testimonialCount.cnt === 0) {
    const insertTest = db.prepare(`
      INSERT INTO testimonials (id, customer_name, customer_role, customer_image, review_text, rating, is_enabled, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertTest.run(
      crypto.randomUUID(),
      "Aarav Mehta",
      "CTO, FinPulse Systems",
      "https://api.dicebear.com/9.x/avataaars/svg?seed=Aarav",
      "Migrating our payment microservices to Hyper X Cloud cut p99 API latency by 42%. Their NVMe nodes and instant failover are unmatched.",
      5,
      1,
      1
    );
    insertTest.run(
      crypto.randomUUID(),
      "Elena Rostova",
      "Founder, Studio Kinetix",
      "https://api.dicebear.com/9.x/avataaars/svg?seed=Elena",
      "The control panel feels like a spacecraft cockpit—clean, fast, and effortless. Spinning up global edge nodes takes less than 12 seconds.",
      5,
      1,
      2
    );
    insertTest.run(
      crypto.randomUUID(),
      "Marcus Vance",
      "VP Engineering, NexaGrid",
      "https://api.dicebear.com/9.x/avataaars/svg?seed=Marcus",
      "During our Black Friday traffic spike of 1.4M concurrent users, Hyper X Cloud scaled seamlessly with zero dropped packets.",
      5,
      1,
      3
    );
  }

  const faqCount = db.prepare("SELECT COUNT(*) as cnt FROM faq_items").get() as { cnt: number };
  if (faqCount.cnt === 0) {
    const insertFaq = db.prepare(`
      INSERT INTO faq_items (id, question, answer, is_visible, sort_order)
      VALUES (?, ?, ?, ?, ?)
    `);
    const faqs = [
      [
        "How fast is server provisioning on Hyper X Cloud?",
        "Your cloud server is provisioned in under 15 seconds. Our automated orchestration engine allocates NVMe storage, configures your chosen OS, and binds your network interfaces immediately after checkout.",
        1,
      ],
      [
        "Can I upgrade my CPU, RAM, or storage without downtime?",
        "Yes. All Starter, Pro, and Enterprise plans support live vertical scaling and dynamic add-ons. You can attach extra RAM, NVMe storage, or dedicated IPs right from your dashboard or pricing configurator.",
        1,
      ],
      [
        "What DDoS protection is included by default?",
        "Every Hyper X Cloud server includes always-on L3/L4/L7 DDoS mitigation capable of absorbing up to 2.4 Tbps of volumetric and application-layer attacks without adding latency to legitimate traffic.",
        1,
      ],
      [
        "Do you offer a money-back guarantee and uptime SLA?",
        "Yes, we provide a 99.9% uptime SLA (99.99% on Enterprise) backed by automatic service credits, plus a 14-day no-questions-asked refund policy on all new deployments.",
        1,
      ],
    ];
    faqs.forEach(([q, a, vis], idx) => {
      insertFaq.run(crypto.randomUUID(), q, a, vis, idx + 1);
    });
  }

  const navCount = db.prepare("SELECT COUNT(*) as cnt FROM navigation_items").get() as { cnt: number };
  if (navCount.cnt === 0) {
    const insertNav = db.prepare(`
      INSERT INTO navigation_items (id, label, href, placement, is_enabled, sort_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const navItems = [
      ["Home", "#hero", "header", 1, 1],
      ["Hosting", "#pricing", "header", 1, 2],
      ["Features", "#features", "header", 1, 3],
      ["Pricing", "#pricing", "header", 1, 4],
      ["About", "#why-us", "header", 1, 5],
      ["Contact", "#footer", "header", 1, 6],
      ["Cloud VPS", "#pricing", "hosting_dropdown", 1, 1],
      ["Dedicated NVMe", "#pricing", "hosting_dropdown", 1, 2],
      ["Enterprise Clusters", "#pricing", "hosting_dropdown", 1, 3],
      ["Home", "#hero", "footer_nav", 1, 1],
      ["Features", "#features", "footer_nav", 1, 2],
      ["Why Us", "#why-us", "footer_nav", 1, 3],
      ["FAQ", "#faq", "footer_nav", 1, 4],
      ["Starter Nodes", "#pricing", "footer_hosting", 1, 1],
      ["Pro Cloud", "#pricing", "footer_hosting", 1, 2],
      ["Enterprise", "#pricing", "footer_hosting", 1, 3],
      ["Privacy Policy", "#privacy", "footer_legal", 1, 1],
      ["Terms of Service", "#terms", "footer_legal", 1, 2],
    ];
    for (const [label, href, placement, enabled, order] of navItems) {
      insertNav.run(crypto.randomUUID(), label, href, placement, enabled, order);
    }
  }

  const contentCount = db.prepare("SELECT COUNT(*) as cnt FROM website_content").get() as { cnt: number };
  if (contentCount.cnt === 0) {
    const insertContent = db.prepare(`
      INSERT INTO website_content (
        section_key, badge, title, subtitle, description,
        primary_cta_text, primary_cta_href, secondary_cta_text, secondary_cta_href, extra_json, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertContent.run(
      "hero",
      "NEXT-GEN LIQUID CLOUD INFRASTRUCTURE",
      "Hyper X Cloud\nPowering Your Ideas",
      "99.9% Uptime • Global Edge",
      "Deploy ultra-low-latency NVMe cloud servers with hardware-level DDoS protection, glass-smooth telemetry, and instant global scaling.",
      "Start Hosting Free",
      "#pricing",
      "Explore Features",
      "#features",
      JSON.stringify({
        trust_indicators: ["99.9% Uptime", "Global Servers", "Top-Notch Security", "24/7 Support"],
      }),
      now
    );

    insertContent.run(
      "why_choose_us",
      "ENGINEERED FOR VELOCITY",
      "Built for Performance.\nDesigned for You.",
      "Live Cluster Telemetry",
      "Experience bare-metal speed wrapped in an Apple-grade Liquid Glass control plane. Monitor CPU thermals, NVMe throughput, and edge routing in real time.",
      "Learn More",
      "#pricing",
      "",
      "",
      JSON.stringify({
        uptime_percent: "99.98%",
        active_nodes: "1,420+",
        avg_latency: "11ms",
      }),
      now
    );

    insertContent.run(
      "pricing",
      "MODULAR SERVER ARCHITECTURE",
      "Choose Your Server Tower",
      "Transparent Monthly & Yearly Billing",
      "Hover or tap any 3D server tower to inspect live specs and unlock interactive pricing. Click a tower to customize resources and add-ons.",
      "Configure Server",
      "#pricing",
      "",
      "",
      JSON.stringify({}),
      now
    );

    insertContent.run(
      "testimonials",
      "TRUSTED WORLDWIDE",
      "Loved by Engineering Teams",
      "4.9/5 Average Rating",
      "Thousands of developers, agencies, and high-growth startups run their mission-critical workloads on Hyper X Cloud.",
      "",
      "",
      "",
      "",
      JSON.stringify({}),
      now
    );

    insertContent.run(
      "faq",
      "KNOWLEDGE BASE",
      "Frequently Asked Questions",
      "Everything you need to know",
      "Clear answers on provisioning speed, live resource scaling, DDoS protection, and our uptime SLA.",
      "",
      "",
      "",
      "",
      JSON.stringify({}),
      now
    );
  }

  const adminCount = db.prepare("SELECT COUNT(*) as cnt FROM admin_users").get() as { cnt: number };
  if (adminCount.cnt === 0) {
    db.prepare(`
      INSERT INTO admin_users (id, email, full_name, role, password_hash, is_active, last_login, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      crypto.randomUUID(),
      "admin@hyperxcloud.io",
      "System Architect",
      "superadmin",
      hashPassword("HyperX@2026!"),
      1,
      null,
      now
    );
  }

  const logCount = db.prepare("SELECT COUNT(*) as cnt FROM activity_logs").get() as { cnt: number };
  if (logCount.cnt === 0) {
    db.prepare(`
      INSERT INTO activity_logs (id, actor_email, action, target, created_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(crypto.randomUUID(), "admin@hyperxcloud.io", "Initialized", "Hyper X Cloud Platform", now);
  }

  const serviceCount = db.prepare("SELECT COUNT(*) as cnt FROM hosting_services").get() as { cnt: number };
  if (serviceCount.cnt === 0) {
    const insService = db.prepare(`
      INSERT INTO hosting_services (
        id, slug, name, category, short_description, description, icon_key, icon_url,
        starting_price, pricing_status, features, server_locations,
        is_featured, is_popular, is_enabled, sort_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?, ?, 1, ?, ?, ?)
    `);
    const insPlan = db.prepare(`
      INSERT INTO hosting_plans (
        id, service_id, name, monthly_price, quarterly_price, yearly_price,
        cpu, ram, storage, bandwidth, custom_specs, status, is_popular, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)
    `);

    for (const s of HOSTING_SERVICES_SEED) {
      const serviceId = crypto.randomUUID();
      insService.run(
        serviceId,
        s.slug,
        s.name,
        s.category,
        s.short_description,
        s.description,
        s.icon_key,
        s.icon_url || "",
        s.starting_price,
        JSON.stringify(s.features),
        JSON.stringify(s.server_locations),
        s.is_featured ? 1 : 0,
        s.is_popular ? 1 : 0,
        s.sort_order,
        now,
        now
      );
      s.plans.forEach((p, idx) => {
        insPlan.run(
          crypto.randomUUID(),
          serviceId,
          p.name,
          p.monthly_price,
          p.quarterly_price,
          p.yearly_price,
          p.cpu,
          p.ram,
          p.storage,
          p.bandwidth,
          JSON.stringify(p.custom_specs || {}),
          p.is_popular ? 1 : 0,
          idx + 1
        );
      });
    }
  }
}

export function logActivity(actorEmail: string, action: string, target: string) {
  const db = getDb();
  db.prepare(`
    INSERT INTO activity_logs (id, actor_email, action, target, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(crypto.randomUUID(), actorEmail, action, target, new Date().toISOString());
}

// ---------- Site & Theme Settings ----------
export function getSiteSettings(): SiteSettings {
  const db = getDb();
  const row = db.prepare("SELECT * FROM site_settings WHERE id = 'default'").get() as Record<string, unknown>;
  return {
    ...(row as unknown as SiteSettings),
    maintenance_mode: Boolean(row.maintenance_mode),
    social_links: JSON.parse((row.social_links as string) || "{}"),
  };
}

export function updateSiteSettings(data: Partial<SiteSettings>): SiteSettings {
  const db = getDb();
  const current = getSiteSettings();
  const next: SiteSettings = {
    ...current,
    ...data,
    id: "default",
    social_links: data.social_links ?? current.social_links,
    updated_at: new Date().toISOString(),
  };
  db.prepare(`
    UPDATE site_settings SET
      site_name = ?, tagline = ?, logo_url = ?, currency_symbol = ?,
      contact_email = ?, support_phone = ?, website_status = ?, maintenance_mode = ?,
      seo_title = ?, seo_description = ?, seo_keywords = ?, og_image = ?,
      footer_copyright = ?, social_links = ?, updated_at = ?
    WHERE id = 'default'
  `).run(
    next.site_name,
    next.tagline,
    next.logo_url,
    next.currency_symbol,
    next.contact_email,
    next.support_phone,
    next.website_status,
    next.maintenance_mode ? 1 : 0,
    next.seo_title,
    next.seo_description,
    next.seo_keywords,
    next.og_image,
    next.footer_copyright,
    JSON.stringify(next.social_links),
    next.updated_at
  );
  return next;
}

export function getThemeSettings(): ThemeSettings {
  const db = getDb();
  const row = db.prepare("SELECT * FROM theme_settings WHERE id = 'default'").get() as Record<string, unknown>;
  return { ...(row as unknown as ThemeSettings) };
}

export function updateThemeSettings(data: Partial<ThemeSettings>): ThemeSettings {
  const db = getDb();
  const current = getThemeSettings();
  const next: ThemeSettings = {
    ...current,
    ...data,
    id: "default",
    updated_at: new Date().toISOString(),
  };
  db.prepare(`
    UPDATE theme_settings SET
      primary_color = ?, secondary_color = ?, accent_color = ?, background_color = ?,
      text_color = ?, button_color = ?, button_glow_color = ?, glass_opacity = ?,
      glass_blur = ?, border_radius = ?, shadow_intensity = ?, updated_at = ?
    WHERE id = 'default'
  `).run(
    next.primary_color,
    next.secondary_color,
    next.accent_color,
    next.background_color,
    next.text_color,
    next.button_color,
    next.button_glow_color,
    Number(next.glass_opacity),
    Number(next.glass_blur),
    Number(next.border_radius),
    Number(next.shadow_intensity),
    next.updated_at
  );
  return next;
}

export function resetThemeSettings(): ThemeSettings {
  return updateThemeSettings(DEFAULT_THEME);
}

// ---------- Server Plans ----------
function mapPlan(row: Record<string, unknown>): ServerPlan {
  return {
    ...(row as unknown as ServerPlan),
    operating_systems: JSON.parse((row.operating_systems as string) || "[]"),
    server_locations: JSON.parse((row.server_locations as string) || "[]"),
    custom_features: JSON.parse((row.custom_features as string) || "[]"),
    is_popular: Boolean(row.is_popular),
    is_enabled: Boolean(row.is_enabled),
  };
}

export function listServerPlans(includeDisabled = false): ServerPlan[] {
  const db = getDb();
  const sql = includeDisabled
    ? "SELECT * FROM server_plans ORDER BY sort_order ASC, created_at ASC"
    : "SELECT * FROM server_plans WHERE is_enabled = 1 ORDER BY sort_order ASC, created_at ASC";
  const rows = db.prepare(sql).all() as Record<string, unknown>[];
  return rows.map(mapPlan);
}

export function createServerPlan(input: Partial<ServerPlan>): ServerPlan {
  const db = getDb();
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  const slugBase = (input.slug || input.name || "plan")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const slug = `${slugBase}-${id.slice(0, 4)}`;

  db.prepare(`
    INSERT INTO server_plans (
      id, slug, name, subtitle, description, monthly_price, yearly_price,
      custom_billing_label, custom_billing_price, cpu_cores, ram, ssd_storage, bandwidth,
      operating_systems, server_locations, custom_features, is_popular, is_enabled,
      image_url, tier_accent, sort_order, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    slug,
    input.name || "New Server Plan",
    input.subtitle || "Cloud Node",
    input.description || "",
    Number(input.monthly_price ?? 199),
    Number(input.yearly_price ?? 1990),
    input.custom_billing_label || "",
    Number(input.custom_billing_price ?? 0),
    input.cpu_cores || "4 vCPU",
    input.ram || "8 GB DDR5",
    input.ssd_storage || "160 GB NVMe",
    input.bandwidth || "6 TB",
    JSON.stringify(input.operating_systems ?? ["Ubuntu 24.04 LTS", "Debian 12"]),
    JSON.stringify(input.server_locations ?? ["Mumbai, IN", "Singapore, SG"]),
    JSON.stringify(input.custom_features ?? []),
    input.is_popular ? 1 : 0,
    input.is_enabled === false ? 0 : 1,
    input.image_url || "",
    input.tier_accent || "",
    Number(input.sort_order ?? 10),
    now,
    now
  );
  return mapPlan(db.prepare("SELECT * FROM server_plans WHERE id = ?").get(id) as Record<string, unknown>);
}

export function updateServerPlan(id: string, input: Partial<ServerPlan>): ServerPlan | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM server_plans WHERE id = ?").get(id) as Record<string, unknown> | undefined;
  if (!row) return null;
  const current = mapPlan(row);
  const next: ServerPlan = { ...current, ...input, id, updated_at: new Date().toISOString() };

  db.prepare(`
    UPDATE server_plans SET
      name = ?, subtitle = ?, description = ?, monthly_price = ?, yearly_price = ?,
      custom_billing_label = ?, custom_billing_price = ?, cpu_cores = ?, ram = ?,
      ssd_storage = ?, bandwidth = ?, operating_systems = ?, server_locations = ?,
      custom_features = ?, is_popular = ?, is_enabled = ?, image_url = ?,
      tier_accent = ?, sort_order = ?, updated_at = ?
    WHERE id = ?
  `).run(
    next.name,
    next.subtitle,
    next.description,
    Number(next.monthly_price),
    Number(next.yearly_price),
    next.custom_billing_label || "",
    Number(next.custom_billing_price || 0),
    next.cpu_cores,
    next.ram,
    next.ssd_storage,
    next.bandwidth,
    JSON.stringify(next.operating_systems),
    JSON.stringify(next.server_locations),
    JSON.stringify(next.custom_features),
    next.is_popular ? 1 : 0,
    next.is_enabled ? 1 : 0,
    next.image_url || "",
    next.tier_accent || "",
    Number(next.sort_order),
    next.updated_at,
    id
  );
  return mapPlan(db.prepare("SELECT * FROM server_plans WHERE id = ?").get(id) as Record<string, unknown>);
}

export function deleteServerPlan(id: string): boolean {
  const db = getDb();
  const info = db.prepare("DELETE FROM server_plans WHERE id = ?").run(id);
  return info.changes > 0;
}

// ---------- Server Addons ----------
function mapAddon(row: Record<string, unknown>): ServerAddon {
  return {
    ...(row as unknown as ServerAddon),
    is_required: Boolean(row.is_required),
    is_enabled: Boolean(row.is_enabled),
  };
}

export function listServerAddons(includeDisabled = false): ServerAddon[] {
  const db = getDb();
  const sql = includeDisabled
    ? "SELECT * FROM server_addons ORDER BY sort_order ASC"
    : "SELECT * FROM server_addons WHERE is_enabled = 1 ORDER BY sort_order ASC";
  return (db.prepare(sql).all() as Record<string, unknown>[]).map(mapAddon);
}

export function createServerAddon(input: Partial<ServerAddon>): ServerAddon {
  const db = getDb();
  const id = crypto.randomUUID();
  db.prepare(`
    INSERT INTO server_addons (id, name, description, price, billing_type, category, is_required, is_enabled, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    input.name || "New Add-on",
    input.description || "",
    Number(input.price ?? 50),
    input.billing_type || "monthly",
    input.category || "compute",
    input.is_required ? 1 : 0,
    input.is_enabled === false ? 0 : 1,
    Number(input.sort_order ?? 10)
  );
  return mapAddon(db.prepare("SELECT * FROM server_addons WHERE id = ?").get(id) as Record<string, unknown>);
}

export function updateServerAddon(id: string, input: Partial<ServerAddon>): ServerAddon | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM server_addons WHERE id = ?").get(id) as Record<string, unknown> | undefined;
  if (!row) return null;
  const current = mapAddon(row);
  const next = { ...current, ...input, id };
  db.prepare(`
    UPDATE server_addons SET
      name = ?, description = ?, price = ?, billing_type = ?, category = ?,
      is_required = ?, is_enabled = ?, sort_order = ?
    WHERE id = ?
  `).run(
    next.name,
    next.description,
    Number(next.price),
    next.billing_type,
    next.category,
    next.is_required ? 1 : 0,
    next.is_enabled ? 1 : 0,
    Number(next.sort_order),
    id
  );
  return mapAddon(db.prepare("SELECT * FROM server_addons WHERE id = ?").get(id) as Record<string, unknown>);
}

export function deleteServerAddon(id: string): boolean {
  const db = getDb();
  return db.prepare("DELETE FROM server_addons WHERE id = ?").run(id).changes > 0;
}

// ---------- Features ----------
export function listServerFeatures(includeDisabled = false): ServerFeature[] {
  const db = getDb();
  const sql = includeDisabled
    ? "SELECT * FROM server_features ORDER BY section ASC, sort_order ASC"
    : "SELECT * FROM server_features WHERE is_enabled = 1 ORDER BY section ASC, sort_order ASC";
  return (db.prepare(sql).all() as Record<string, unknown>[]).map((r) => ({
    ...(r as unknown as ServerFeature),
    is_enabled: Boolean(r.is_enabled),
  }));
}

export function createServerFeature(input: Partial<ServerFeature>): ServerFeature {
  const db = getDb();
  const id = crypto.randomUUID();
  db.prepare(`
    INSERT INTO server_features (id, title, description, icon, section, is_enabled, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    input.title || "New Feature",
    input.description || "",
    input.icon || "Zap",
    input.section || "strip",
    input.is_enabled === false ? 0 : 1,
    Number(input.sort_order ?? 10)
  );
  const row = db.prepare("SELECT * FROM server_features WHERE id = ?").get(id) as Record<string, unknown>;
  return { ...(row as unknown as ServerFeature), is_enabled: Boolean(row.is_enabled) };
}

export function updateServerFeature(id: string, input: Partial<ServerFeature>): ServerFeature | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM server_features WHERE id = ?").get(id) as Record<string, unknown> | undefined;
  if (!row) return null;
  const next = { ...(row as unknown as ServerFeature), is_enabled: Boolean(row.is_enabled), ...input, id };
  db.prepare(`
    UPDATE server_features SET title = ?, description = ?, icon = ?, section = ?, is_enabled = ?, sort_order = ?
    WHERE id = ?
  `).run(next.title, next.description, next.icon, next.section, next.is_enabled ? 1 : 0, Number(next.sort_order), id);
  const updated = db.prepare("SELECT * FROM server_features WHERE id = ?").get(id) as Record<string, unknown>;
  return { ...(updated as unknown as ServerFeature), is_enabled: Boolean(updated.is_enabled) };
}

export function deleteServerFeature(id: string): boolean {
  const db = getDb();
  return db.prepare("DELETE FROM server_features WHERE id = ?").run(id).changes > 0;
}

// ---------- Testimonials ----------
export function listTestimonials(includeDisabled = false): Testimonial[] {
  const db = getDb();
  const sql = includeDisabled
    ? "SELECT * FROM testimonials ORDER BY sort_order ASC"
    : "SELECT * FROM testimonials WHERE is_enabled = 1 ORDER BY sort_order ASC";
  return (db.prepare(sql).all() as Record<string, unknown>[]).map((r) => ({
    ...(r as unknown as Testimonial),
    is_enabled: Boolean(r.is_enabled),
  }));
}

export function createTestimonial(input: Partial<Testimonial>): Testimonial {
  const db = getDb();
  const id = crypto.randomUUID();
  db.prepare(`
    INSERT INTO testimonials (id, customer_name, customer_role, customer_image, review_text, rating, is_enabled, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    input.customer_name || "Customer",
    input.customer_role || "",
    input.customer_image || "",
    input.review_text || "",
    Math.min(5, Math.max(1, Number(input.rating ?? 5))),
    input.is_enabled === false ? 0 : 1,
    Number(input.sort_order ?? 10)
  );
  const row = db.prepare("SELECT * FROM testimonials WHERE id = ?").get(id) as Record<string, unknown>;
  return { ...(row as unknown as Testimonial), is_enabled: Boolean(row.is_enabled) };
}

export function updateTestimonial(id: string, input: Partial<Testimonial>): Testimonial | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM testimonials WHERE id = ?").get(id) as Record<string, unknown> | undefined;
  if (!row) return null;
  const next = { ...(row as unknown as Testimonial), is_enabled: Boolean(row.is_enabled), ...input, id };
  db.prepare(`
    UPDATE testimonials SET customer_name = ?, customer_role = ?, customer_image = ?, review_text = ?, rating = ?, is_enabled = ?, sort_order = ?
    WHERE id = ?
  `).run(
    next.customer_name,
    next.customer_role,
    next.customer_image,
    next.review_text,
    Math.min(5, Math.max(1, Number(next.rating))),
    next.is_enabled ? 1 : 0,
    Number(next.sort_order),
    id
  );
  const updated = db.prepare("SELECT * FROM testimonials WHERE id = ?").get(id) as Record<string, unknown>;
  return { ...(updated as unknown as Testimonial), is_enabled: Boolean(updated.is_enabled) };
}

export function deleteTestimonial(id: string): boolean {
  const db = getDb();
  return db.prepare("DELETE FROM testimonials WHERE id = ?").run(id).changes > 0;
}

// ---------- FAQ ----------
export function listFaqItems(includeHidden = false): FaqItem[] {
  const db = getDb();
  const sql = includeHidden
    ? "SELECT * FROM faq_items ORDER BY sort_order ASC"
    : "SELECT * FROM faq_items WHERE is_visible = 1 ORDER BY sort_order ASC";
  return (db.prepare(sql).all() as Record<string, unknown>[]).map((r) => ({
    ...(r as unknown as FaqItem),
    is_visible: Boolean(r.is_visible),
  }));
}

export function createFaqItem(input: Partial<FaqItem>): FaqItem {
  const db = getDb();
  const id = crypto.randomUUID();
  db.prepare(`
    INSERT INTO faq_items (id, question, answer, is_visible, sort_order)
    VALUES (?, ?, ?, ?, ?)
  `).run(id, input.question || "", input.answer || "", input.is_visible === false ? 0 : 1, Number(input.sort_order ?? 10));
  const row = db.prepare("SELECT * FROM faq_items WHERE id = ?").get(id) as Record<string, unknown>;
  return { ...(row as unknown as FaqItem), is_visible: Boolean(row.is_visible) };
}

export function updateFaqItem(id: string, input: Partial<FaqItem>): FaqItem | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM faq_items WHERE id = ?").get(id) as Record<string, unknown> | undefined;
  if (!row) return null;
  const next = { ...(row as unknown as FaqItem), is_visible: Boolean(row.is_visible), ...input, id };
  db.prepare(`
    UPDATE faq_items SET question = ?, answer = ?, is_visible = ?, sort_order = ? WHERE id = ?
  `).run(next.question, next.answer, next.is_visible ? 1 : 0, Number(next.sort_order), id);
  const updated = db.prepare("SELECT * FROM faq_items WHERE id = ?").get(id) as Record<string, unknown>;
  return { ...(updated as unknown as FaqItem), is_visible: Boolean(updated.is_visible) };
}

export function deleteFaqItem(id: string): boolean {
  const db = getDb();
  return db.prepare("DELETE FROM faq_items WHERE id = ?").run(id).changes > 0;
}

// ---------- Navigation ----------
export function listNavigationItems(includeDisabled = false): NavigationItem[] {
  const db = getDb();
  const sql = includeDisabled
    ? "SELECT * FROM navigation_items ORDER BY placement ASC, sort_order ASC"
    : "SELECT * FROM navigation_items WHERE is_enabled = 1 ORDER BY placement ASC, sort_order ASC";
  return (db.prepare(sql).all() as Record<string, unknown>[]).map((r) => ({
    ...(r as unknown as NavigationItem),
    is_enabled: Boolean(r.is_enabled),
  }));
}

export function createNavigationItem(input: Partial<NavigationItem>): NavigationItem {
  const db = getDb();
  const id = crypto.randomUUID();
  db.prepare(`
    INSERT INTO navigation_items (id, label, href, placement, is_enabled, sort_order)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    id,
    input.label || "Link",
    input.href || "#",
    input.placement || "header",
    input.is_enabled === false ? 0 : 1,
    Number(input.sort_order ?? 10)
  );
  const row = db.prepare("SELECT * FROM navigation_items WHERE id = ?").get(id) as Record<string, unknown>;
  return { ...(row as unknown as NavigationItem), is_enabled: Boolean(row.is_enabled) };
}

export function updateNavigationItem(id: string, input: Partial<NavigationItem>): NavigationItem | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM navigation_items WHERE id = ?").get(id) as Record<string, unknown> | undefined;
  if (!row) return null;
  const next = { ...(row as unknown as NavigationItem), is_enabled: Boolean(row.is_enabled), ...input, id };
  db.prepare(`
    UPDATE navigation_items SET label = ?, href = ?, placement = ?, is_enabled = ?, sort_order = ? WHERE id = ?
  `).run(next.label, next.href, next.placement, next.is_enabled ? 1 : 0, Number(next.sort_order), id);
  const updated = db.prepare("SELECT * FROM navigation_items WHERE id = ?").get(id) as Record<string, unknown>;
  return { ...(updated as unknown as NavigationItem), is_enabled: Boolean(updated.is_enabled) };
}

export function deleteNavigationItem(id: string): boolean {
  const db = getDb();
  return db.prepare("DELETE FROM navigation_items WHERE id = ?").run(id).changes > 0;
}

// ---------- Website Content ----------
export function getWebsiteContentMap(): Record<string, WebsiteContent> {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM website_content").all() as Record<string, unknown>[];
  const map: Record<string, WebsiteContent> = {};
  for (const r of rows) {
    map[r.section_key as string] = {
      ...(r as unknown as WebsiteContent),
      extra_json: JSON.parse((r.extra_json as string) || "{}"),
    };
  }
  return map;
}

export function upsertWebsiteContent(sectionKey: string, input: Partial<WebsiteContent>): WebsiteContent {
  const db = getDb();
  const existing = db.prepare("SELECT * FROM website_content WHERE section_key = ?").get(sectionKey) as
    | Record<string, unknown>
    | undefined;
  const now = new Date().toISOString();
  const prevExtra = existing ? JSON.parse((existing.extra_json as string) || "{}") : {};
  const next: WebsiteContent = {
    section_key: sectionKey,
    badge: input.badge ?? (existing?.badge as string) ?? "",
    title: input.title ?? (existing?.title as string) ?? "",
    subtitle: input.subtitle ?? (existing?.subtitle as string) ?? "",
    description: input.description ?? (existing?.description as string) ?? "",
    primary_cta_text: input.primary_cta_text ?? (existing?.primary_cta_text as string) ?? "",
    primary_cta_href: input.primary_cta_href ?? (existing?.primary_cta_href as string) ?? "",
    secondary_cta_text: input.secondary_cta_text ?? (existing?.secondary_cta_text as string) ?? "",
    secondary_cta_href: input.secondary_cta_href ?? (existing?.secondary_cta_href as string) ?? "",
    extra_json: input.extra_json ?? prevExtra,
    updated_at: now,
  };

  db.prepare(`
    INSERT INTO website_content (
      section_key, badge, title, subtitle, description,
      primary_cta_text, primary_cta_href, secondary_cta_text, secondary_cta_href, extra_json, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(section_key) DO UPDATE SET
      badge = excluded.badge,
      title = excluded.title,
      subtitle = excluded.subtitle,
      description = excluded.description,
      primary_cta_text = excluded.primary_cta_text,
      primary_cta_href = excluded.primary_cta_href,
      secondary_cta_text = excluded.secondary_cta_text,
      secondary_cta_href = excluded.secondary_cta_href,
      extra_json = excluded.extra_json,
      updated_at = excluded.updated_at
  `).run(
    next.section_key,
    next.badge,
    next.title,
    next.subtitle,
    next.description,
    next.primary_cta_text,
    next.primary_cta_href,
    next.secondary_cta_text,
    next.secondary_cta_href,
    JSON.stringify(next.extra_json),
    next.updated_at
  );
  return next;
}

// ---------- Admin Users ----------
export function findAdminByEmail(email: string) {
  const db = getDb();
  return db.prepare("SELECT * FROM admin_users WHERE lower(email) = lower(?)").get(email) as
    | {
        id: string;
        email: string;
        full_name: string;
        role: "superadmin" | "admin" | "editor";
        password_hash: string;
        is_active: number;
        last_login: string | null;
        created_at: string;
      }
    | undefined;
}

export function touchAdminLastLogin(id: string) {
  const db = getDb();
  db.prepare("UPDATE admin_users SET last_login = ? WHERE id = ?").run(new Date().toISOString(), id);
}

export function listAdminUsers(): AdminUserPublic[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT id, email, full_name, role, is_active, last_login, created_at FROM admin_users ORDER BY created_at ASC")
    .all() as Record<string, unknown>[];
  return rows.map((r) => ({
    ...(r as unknown as AdminUserPublic),
    is_active: Boolean(r.is_active),
  }));
}

export function createAdminUser(input: {
  email: string;
  full_name: string;
  role: "superadmin" | "admin" | "editor";
  password: string;
}): AdminUserPublic {
  const db = getDb();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO admin_users (id, email, full_name, role, password_hash, is_active, last_login, created_at)
    VALUES (?, ?, ?, ?, ?, 1, NULL, ?)
  `).run(id, input.email.trim().toLowerCase(), input.full_name.trim(), input.role, hashPassword(input.password), now);
  const row = db
    .prepare("SELECT id, email, full_name, role, is_active, last_login, created_at FROM admin_users WHERE id = ?")
    .get(id) as Record<string, unknown>;
  return { ...(row as unknown as AdminUserPublic), is_active: Boolean(row.is_active) };
}

export function updateAdminUser(
  id: string,
  input: { full_name?: string; role?: "superadmin" | "admin" | "editor"; is_active?: boolean; password?: string }
): AdminUserPublic | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM admin_users WHERE id = ?").get(id) as Record<string, unknown> | undefined;
  if (!row) return null;
  const fullName = input.full_name ?? (row.full_name as string);
  const role = input.role ?? (row.role as "superadmin" | "admin" | "editor");
  const isActive = input.is_active === undefined ? Number(row.is_active) : input.is_active ? 1 : 0;
  const passwordHash = input.password ? hashPassword(input.password) : (row.password_hash as string);

  db.prepare("UPDATE admin_users SET full_name = ?, role = ?, is_active = ?, password_hash = ? WHERE id = ?").run(
    fullName,
    role,
    isActive,
    passwordHash,
    id
  );
  const updated = db
    .prepare("SELECT id, email, full_name, role, is_active, last_login, created_at FROM admin_users WHERE id = ?")
    .get(id) as Record<string, unknown>;
  return { ...(updated as unknown as AdminUserPublic), is_active: Boolean(updated.is_active) };
}

export function deleteAdminUser(id: string): boolean {
  const db = getDb();
  const count = (db.prepare("SELECT COUNT(*) as cnt FROM admin_users").get() as { cnt: number }).cnt;
  if (count <= 1) return false;
  return db.prepare("DELETE FROM admin_users WHERE id = ?").run(id).changes > 0;
}

// ---------- Media Library ----------
export function listMediaItems(): MediaItem[] {
  const db = getDb();
  return (db.prepare("SELECT * FROM media_items ORDER BY created_at DESC").all() as Record<string, unknown>[]).map(
    (r) => ({ ...(r as unknown as MediaItem) })
  );
}

export function createMediaItem(item: Omit<MediaItem, "id" | "created_at">): MediaItem {
  const db = getDb();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO media_items (id, filename, url, size, mime_type, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, item.filename, item.url, item.size, item.mime_type, now);
  const row = db.prepare("SELECT * FROM media_items WHERE id = ?").get(id) as Record<string, unknown>;
  return { ...(row as unknown as MediaItem) };
}

export function deleteMediaItem(id: string): boolean {
  const db = getDb();
  return db.prepare("DELETE FROM media_items WHERE id = ?").run(id).changes > 0;
}

// ---------- Hosting Services & Plans ----------
function mapHostingService(row: Record<string, unknown>): HostingService {
  return {
    ...(row as unknown as HostingService),
    features: JSON.parse((row.features as string) || "[]"),
    server_locations: JSON.parse((row.server_locations as string) || "[]"),
    is_featured: Boolean(row.is_featured),
    is_popular: Boolean(row.is_popular),
    is_enabled: Boolean(row.is_enabled),
  };
}

function mapHostingPlan(row: Record<string, unknown>): HostingServicePlan {
  return {
    ...(row as unknown as HostingServicePlan),
    custom_specs: JSON.parse((row.custom_specs as string) || "{}"),
    is_popular: Boolean(row.is_popular),
  };
}

export function listHostingServices(includeDisabled = false): HostingService[] {
  const db = getDb();
  const sql = includeDisabled
    ? "SELECT * FROM hosting_services ORDER BY sort_order ASC, created_at ASC"
    : "SELECT * FROM hosting_services WHERE is_enabled = 1 OR pricing_status = 'coming_soon' ORDER BY sort_order ASC, created_at ASC";
  return (db.prepare(sql).all() as Record<string, unknown>[]).map(mapHostingService);
}

export function getHostingServiceBySlug(slug: string): HostingService | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM hosting_services WHERE lower(slug) = lower(?) AND (is_enabled = 1 OR pricing_status = 'coming_soon')")
    .get(slug) as Record<string, unknown> | undefined;
  return row ? mapHostingService(row) : null;
}

export function createHostingService(input: Partial<HostingService>): HostingService {
  const db = getDb();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const slugBase = (input.slug || input.name || "service")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-|-$/g, "");
  const slug = slugBase || `service-${id.slice(0, 6)}`;

  db.prepare(`
    INSERT INTO hosting_services (
      id, slug, name, category, short_description, description, icon_key, icon_url,
      starting_price, pricing_status, features, server_locations,
      is_featured, is_popular, is_enabled, sort_order, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    slug,
    input.name || "New Hosting Service",
    input.category || "game",
    input.short_description || "",
    input.description || "",
    input.icon_key || "vps",
    input.icon_url || "",
    Number(input.starting_price ?? 0),
    input.pricing_status || "active",
    JSON.stringify(input.features ?? []),
    JSON.stringify(input.server_locations ?? ["Mumbai, IN", "Singapore, SG"]),
    input.is_featured ? 1 : 0,
    input.is_popular ? 1 : 0,
    input.is_enabled === false ? 0 : 1,
    Number(input.sort_order ?? 20),
    now,
    now
  );
  return mapHostingService(db.prepare("SELECT * FROM hosting_services WHERE id = ?").get(id) as Record<string, unknown>);
}

export function updateHostingService(id: string, input: Partial<HostingService>): HostingService | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM hosting_services WHERE id = ?").get(id) as Record<string, unknown> | undefined;
  if (!row) return null;
  const current = mapHostingService(row);
  const next: HostingService = { ...current, ...input, id, updated_at: new Date().toISOString() };

  db.prepare(`
    UPDATE hosting_services SET
      slug = ?, name = ?, category = ?, short_description = ?, description = ?,
      icon_key = ?, icon_url = ?, starting_price = ?, pricing_status = ?,
      features = ?, server_locations = ?, is_featured = ?, is_popular = ?,
      is_enabled = ?, sort_order = ?, updated_at = ?
    WHERE id = ?
  `).run(
    next.slug,
    next.name,
    next.category,
    next.short_description,
    next.description,
    next.icon_key,
    next.icon_url || "",
    Number(next.starting_price ?? 0),
    next.pricing_status,
    JSON.stringify(next.features),
    JSON.stringify(next.server_locations),
    next.is_featured ? 1 : 0,
    next.is_popular ? 1 : 0,
    next.is_enabled ? 1 : 0,
    Number(next.sort_order),
    next.updated_at,
    id
  );
  return mapHostingService(db.prepare("SELECT * FROM hosting_services WHERE id = ?").get(id) as Record<string, unknown>);
}

export function deleteHostingService(id: string): boolean {
  const db = getDb();
  return db.prepare("DELETE FROM hosting_services WHERE id = ?").run(id).changes > 0;
}

export function listHostingPlans(serviceId?: string, includeDisabled = false): HostingServicePlan[] {
  const db = getDb();
  if (serviceId) {
    const sql = includeDisabled
      ? "SELECT * FROM hosting_plans WHERE service_id = ? ORDER BY sort_order ASC"
      : "SELECT * FROM hosting_plans WHERE service_id = ? AND status != 'disabled' ORDER BY sort_order ASC";
    return (db.prepare(sql).all(serviceId) as Record<string, unknown>[]).map(mapHostingPlan);
  }
  const sql = includeDisabled
    ? "SELECT * FROM hosting_plans ORDER BY sort_order ASC"
    : "SELECT * FROM hosting_plans WHERE status != 'disabled' ORDER BY sort_order ASC";
  return (db.prepare(sql).all() as Record<string, unknown>[]).map(mapHostingPlan);
}

export function createHostingPlan(input: Partial<HostingServicePlan>): HostingServicePlan {
  const db = getDb();
  const id = crypto.randomUUID();
  db.prepare(`
    INSERT INTO hosting_plans (
      id, service_id, name, monthly_price, quarterly_price, yearly_price,
      cpu, ram, storage, bandwidth, custom_specs, status, is_popular, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    input.service_id || "",
    input.name || "Starter",
    Number(input.monthly_price ?? 0),
    Number(input.quarterly_price ?? 0),
    Number(input.yearly_price ?? 0),
    input.cpu || "",
    input.ram || "",
    input.storage || "",
    input.bandwidth || "Unmetered",
    JSON.stringify(input.custom_specs ?? {}),
    input.status || "active",
    input.is_popular ? 1 : 0,
    Number(input.sort_order ?? 10)
  );
  return mapHostingPlan(db.prepare("SELECT * FROM hosting_plans WHERE id = ?").get(id) as Record<string, unknown>);
}

export function updateHostingPlan(id: string, input: Partial<HostingServicePlan>): HostingServicePlan | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM hosting_plans WHERE id = ?").get(id) as Record<string, unknown> | undefined;
  if (!row) return null;
  const current = mapHostingPlan(row);
  const next = { ...current, ...input, id };
  db.prepare(`
    UPDATE hosting_plans SET
      name = ?, monthly_price = ?, quarterly_price = ?, yearly_price = ?,
      cpu = ?, ram = ?, storage = ?, bandwidth = ?, custom_specs = ?,
      status = ?, is_popular = ?, sort_order = ?
    WHERE id = ?
  `).run(
    next.name,
    Number(next.monthly_price),
    Number(next.quarterly_price),
    Number(next.yearly_price),
    next.cpu,
    next.ram,
    next.storage,
    next.bandwidth,
    JSON.stringify(next.custom_specs),
    next.status,
    next.is_popular ? 1 : 0,
    Number(next.sort_order),
    id
  );
  return mapHostingPlan(db.prepare("SELECT * FROM hosting_plans WHERE id = ?").get(id) as Record<string, unknown>);
}

export function deleteHostingPlan(id: string): boolean {
  const db = getDb();
  return db.prepare("DELETE FROM hosting_plans WHERE id = ?").run(id).changes > 0;
}

// ---------- Payloads ----------
export function getPublicSitePayload(): PublicSitePayload {
  return {
    siteSettings: getSiteSettings(),
    themeSettings: getThemeSettings(),
    serverPlans: listServerPlans(false),
    serverFeatures: listServerFeatures(false),
    serverAddons: listServerAddons(false),
    testimonials: listTestimonials(false),
    faqItems: listFaqItems(false),
    navigationItems: listNavigationItems(false),
    websiteContent: getWebsiteContentMap(),
    hostingServices: listHostingServices(false),
    hostingPlans: listHostingPlans(undefined, false),
  };
}

export function getDashboardOverview(): DashboardOverview {
  const db = getDb();
  const plans = listServerPlans(true);
  const addons = listServerAddons(true);
  const testimonials = listTestimonials(true);
  const site = getSiteSettings();
  const logs = (
    db.prepare("SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 12").all() as Record<string, unknown>[]
  ).map((r) => ({ ...(r as unknown as ActivityLog) }));

  return {
    totalPlans: plans.length,
    activePlans: plans.filter((p) => p.is_enabled).length,
    totalAddons: addons.length,
    totalCustomers: 1240 + testimonials.length,
    websiteStatus: site.maintenance_mode ? "maintenance" : site.website_status,
    recentActivity: logs,
    pricingOverview: plans.map((p) => ({
      name: p.name,
      monthly_price: p.monthly_price,
      yearly_price: p.yearly_price,
      is_popular: p.is_popular,
      is_enabled: p.is_enabled,
    })),
  };
}
