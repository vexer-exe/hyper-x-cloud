import type { HostingCategory } from "@/types/database";

export interface SeedServiceDef {
  slug: string;
  name: string;
  category: HostingCategory;
  short_description: string;
  description: string;
  icon_key: string;
  icon_url?: string;
  starting_price: number;
  features: string[];
  server_locations: string[];
  is_featured: boolean;
  is_popular: boolean;
  sort_order: number;
  plans: {
    name: string;
    monthly_price: number;
    quarterly_price: number;
    yearly_price: number;
    cpu: string;
    ram: string;
    storage: string;
    bandwidth: string;
    custom_specs: Record<string, string>;
    is_popular?: boolean;
  }[];
}

export const HOSTING_SERVICES_SEED: SeedServiceDef[] = [
  {
    slug: "samp",
    name: "SA-MP Hosting",
    category: "game",
    short_description: "Ultra-low-ping San Andreas Multiplayer servers with anti-DDoS and fast MySQL.",
    description:
      "Host high-slot SA-MP roleplay and freeroam communities on dedicated high-clock AMD EPYC threads with automated backups and game-specific DDoS mitigation.",
    icon_key: "samp",
    icon_url: "/images/logos/samp.png",
    starting_price: 79,
    features: ["NVMe SSD Storage", "SA-MP DDoS Protection", "1-Click Pawn & Plugin Manager", "Free MySQL Database", "Instant Setup"],
    server_locations: ["Mumbai, IN", "Singapore, SG", "Frankfurt, DE"],
    is_featured: true,
    is_popular: false,
    sort_order: 1,
    plans: [
      { name: "Starter", monthly_price: 79, quarterly_price: 219, yearly_price: 790, cpu: "1 vCPU High-Clock", ram: "2 GB DDR5", storage: "20 GB NVMe", bandwidth: "Unmetered", custom_specs: { "Player Slots": "Up to 100", "MySQL DBs": "2 Included" } },
      { name: "Pro", monthly_price: 179, quarterly_price: 499, yearly_price: 1790, cpu: "2 vCPU EPYC", ram: "4 GB DDR5", storage: "45 GB NVMe", bandwidth: "Unmetered", custom_specs: { "Player Slots": "Up to 500", "MySQL DBs": "5 Included" }, is_popular: true },
      { name: "Enterprise", monthly_price: 349, quarterly_price: 979, yearly_price: 3490, cpu: "4 vCPU Dedicated", ram: "8 GB DDR5", storage: "100 GB NVMe", bandwidth: "Unmetered", custom_specs: { "Player Slots": "1000+ Slots", "MySQL DBs": "Unlimited" } },
    ],
  },
  {
    slug: "fivem",
    name: "FiveM Hosting",
    category: "game",
    short_description: "High-tickrate FiveM RP servers powered by Ryzen/EPYC CPUs and txAdmin.",
    description:
      "Built for heavy ESX and QBCore FiveM roleplay frameworks. Enjoy zero hitch warnings, txAdmin pre-installed, and L7 FiveM UDP flood protection.",
    icon_key: "fivem",
    icon_url: "/images/logos/fivem.png",
    starting_price: 399,
    features: ["txAdmin Pre-Installed", "High-Frequency CPU", "NVMe Gen4 Storage", "FiveM DDoS Shield", "OneSync Ready"],
    server_locations: ["Mumbai, IN", "Singapore, SG", "Frankfurt, DE", "Virginia, US"],
    is_featured: true,
    is_popular: true,
    sort_order: 2,
    plans: [
      { name: "Starter", monthly_price: 399, quarterly_price: 1120, yearly_price: 3990, cpu: "3 vCPU High-Clock", ram: "6 GB DDR5", storage: "60 GB NVMe", bandwidth: "Unmetered", custom_specs: { "Recommended Slots": "32-64 Players", "txAdmin": "Included" } },
      { name: "Pro", monthly_price: 699, quarterly_price: 1950, yearly_price: 6990, cpu: "4 vCPU Dedicated", ram: "12 GB DDR5", storage: "120 GB NVMe", bandwidth: "Unmetered", custom_specs: { "Recommended Slots": "128+ Players", "txAdmin": "Included" }, is_popular: true },
      { name: "Enterprise", monthly_price: 1299, quarterly_price: 3650, yearly_price: 12990, cpu: "8 vCPU Dedicated", ram: "24 GB DDR5", storage: "250 GB NVMe", bandwidth: "Unmetered", custom_specs: { "Recommended Slots": "250+ Players", "Dedicated IP": "Included" } },
    ],
  },
  {
    slug: "mta",
    name: "MTA Hosting",
    category: "game",
    short_description: "Dedicated Multi Theft Auto: San Andreas servers with Lua resource sync.",
    description:
      "Run custom MTA:SA roleplay, race, or freeroam servers with fast HTTP resource download mirrors, DDoS protection, and full FTP/SFTP access.",
    icon_key: "mta",
    icon_url: "/images/logos/mta.png",
    starting_price: 99,
    features: ["Fast HTTP Resource Sync", "NVMe Storage", "DDoS Protection", "Full SFTP Access", "Automated Backups"],
    server_locations: ["Mumbai, IN", "Singapore, SG", "Frankfurt, DE"],
    is_featured: false,
    is_popular: false,
    sort_order: 4,
    plans: [
      { name: "Starter", monthly_price: 99, quarterly_price: 279, yearly_price: 990, cpu: "1 vCPU", ram: "2 GB DDR5", storage: "25 GB NVMe", bandwidth: "Unmetered", custom_specs: { "Slots": "100 Players", "FastDL": "Included" } },
      { name: "Pro", monthly_price: 229, quarterly_price: 649, yearly_price: 2290, cpu: "2 vCPU", ram: "4 GB DDR5", storage: "60 GB NVMe", bandwidth: "Unmetered", custom_specs: { "Slots": "300+ Players", "FastDL": "Included" }, is_popular: true },
    ],
  },
  {
    slug: "minecraft",
    name: "Minecraft Hosting",
    category: "game",
    short_description: "High-performance Minecraft servers with low latency and instant deployment.",
    description:
      "Power Paper, Purpur, Forge, or Fabric modpacks at locked 20 TPS. Includes 1-click modpack & plugin installer, automated world backups, and DDoS protection.",
    icon_key: "minecraft",
    icon_url: "/images/logos/minecraft.png",
    starting_price: 149,
    features: ["NVMe Storage", "DDoS Protection", "Multiple Server Locations", "Easy Server Management", "Instant Setup"],
    server_locations: ["Mumbai, IN", "Singapore, SG", "Frankfurt, DE", "Virginia, US"],
    is_featured: true,
    is_popular: true,
    sort_order: 5,
    plans: [
      { name: "Starter", monthly_price: 149, quarterly_price: 419, yearly_price: 1490, cpu: "2 vCPU", ram: "4 GB DDR5", storage: "40 GB NVMe", bandwidth: "Unmetered", custom_specs: { "Modpacks": "Paper / Vanilla", "Subdomain": "Free .hx.gg" } },
      { name: "Pro", monthly_price: 299, quarterly_price: 849, yearly_price: 2990, cpu: "4 vCPU", ram: "8 GB DDR5", storage: "80 GB NVMe", bandwidth: "Unmetered", custom_specs: { "Modpacks": "Forge / Fabric", "Daily Backups": "Included" }, is_popular: true },
      { name: "Premium", monthly_price: 549, quarterly_price: 1549, yearly_price: 5490, cpu: "6 vCPU", ram: "16 GB DDR5", storage: "160 GB NVMe", bandwidth: "Unmetered", custom_specs: { "Modpacks": "Heavy Modpacks", "Dedicated IP": "Included" } },
      { name: "Enterprise", monthly_price: 999, quarterly_price: 2799, yearly_price: 9990, cpu: "8 vCPU Dedicated", ram: "32 GB DDR5", storage: "320 GB NVMe", bandwidth: "Unmetered", custom_specs: { "Network": "Multi-Server Ready", "Priority SLA": "99.99%" } },
    ],
  },
  {
    slug: "omp",
    name: "open.mp (OMP) Hosting",
    category: "game",
    short_description: "Next-gen open.mp servers with full SA-MP compatibility and modern C++ performance.",
    description:
      "Deploy open.mp (OMP) servers with backward compatibility for SA-MP scripts, modern component support, and ultra-low-latency Asia/EU routing.",
    icon_key: "omp",
    icon_url: "/images/logos/omp.png",
    starting_price: 89,
    features: ["Native open.mp Runtime", "SA-MP Script Compatible", "NVMe Storage", "DDoS Protection", "Instant Panel Control"],
    server_locations: ["Mumbai, IN", "Singapore, SG", "Frankfurt, DE"],
    is_featured: false,
    is_popular: false,
    sort_order: 6,
    plans: [
      { name: "Starter", monthly_price: 89, quarterly_price: 249, yearly_price: 890, cpu: "1 vCPU", ram: "2 GB DDR5", storage: "20 GB NVMe", bandwidth: "Unmetered", custom_specs: { "Player Slots": "150", "Components": "Full Support" } },
      { name: "Pro", monthly_price: 199, quarterly_price: 559, yearly_price: 1990, cpu: "2 vCPU", ram: "4 GB DDR5", storage: "50 GB NVMe", bandwidth: "Unmetered", custom_specs: { "Player Slots": "500+", "MySQL": "Included" }, is_popular: true },
    ],
  },
  {
    slug: "gta4",
    name: "GTA IV Hosting",
    category: "game",
    short_description: "Dedicated GTA IV Connected & IV:MP multiplayer hosting with low-latency nodes.",
    description:
      "Host custom GTA IV multiplayer sessions, Liberty City roleplay, and modded lobbies on stable, DDoS-protected cloud nodes.",
    icon_key: "gta4",
    icon_url: "/images/logos/gta4.png",
    starting_price: 199,
    features: ["GTA Connected Ready", "NVMe SSD Storage", "DDoS Mitigation", "Full File Manager", "24/7 Uptime"],
    server_locations: ["Frankfurt, DE", "Virginia, US", "Singapore, SG"],
    is_featured: false,
    is_popular: false,
    sort_order: 7,
    plans: [
      { name: "Standard", monthly_price: 199, quarterly_price: 559, yearly_price: 1990, cpu: "2 vCPU", ram: "4 GB DDR5", storage: "40 GB NVMe", bandwidth: "Unmetered", custom_specs: { "Runtime": "GTA Connected", "Max Players": "64" }, is_popular: true },
      { name: "Pro", monthly_price: 399, quarterly_price: 1120, yearly_price: 3990, cpu: "4 vCPU", ram: "8 GB DDR5", storage: "80 GB NVMe", bandwidth: "Unmetered", custom_specs: { "Runtime": "GTA Connected / IV:MP", "Max Players": "128+" } },
    ],
  },
  {
    slug: "minecraft-proxy",
    name: "Minecraft Proxy Hosting",
    category: "game",
    short_description: "Velocity, Waterfall & BungeeCord proxy nodes with Anycast DDoS filtering.",
    description:
      "Connect multiple Minecraft backend servers seamlessly with ultra-low-latency Velocity or BungeeCord proxies built to absorb bot and packet floods.",
    icon_key: "minecraft-proxy",
    icon_url: "/images/logos/minecraft.png",
    starting_price: 99,
    features: ["Velocity & BungeeCord", "Anti-Bot Packet Filtering", "10 Gbps Uplink", "NVMe Logs & Cache", "Instant Deploy"],
    server_locations: ["Mumbai, IN", "Singapore, SG", "Frankfurt, DE", "Virginia, US"],
    is_featured: false,
    is_popular: false,
    sort_order: 7,
    plans: [
      { name: "Proxy Basic", monthly_price: 99, quarterly_price: 279, yearly_price: 990, cpu: "1 vCPU", ram: "2 GB DDR5", storage: "15 GB NVMe", bandwidth: "Unmetered", custom_specs: { "Proxy Engine": "Velocity / Bungee", "Concurrent": "500 Players" } },
      { name: "Proxy Scale", monthly_price: 249, quarterly_price: 699, yearly_price: 2490, cpu: "3 vCPU", ram: "6 GB DDR5", storage: "30 GB NVMe", bandwidth: "Unmetered", custom_specs: { "Proxy Engine": "Velocity / Waterfall", "Concurrent": "2,500+ Players" }, is_popular: true },
    ],
  },
  {
    slug: "discord-bot",
    name: "Discord Bot Hosting",
    category: "bot",
    short_description: "Always-online Node.js, Python & Java Discord bot hosting with Git auto-deploy.",
    description:
      "Keep your Discord bots online 24/7 with zero sleep states, real-time console logs, GitHub CI/CD sync, and pre-configured Node.js, Python, and Java environments.",
    icon_key: "discord",
    icon_url: "/images/logos/discord.png",
    starting_price: 49,
    features: ["Node.js, Python & Java", "24/7 Always-Online", "Git Auto-Deploy", "Live Console & SFTP", "DDoS Protected"],
    server_locations: ["Mumbai, IN", "Singapore, SG", "Frankfurt, DE"],
    is_featured: true,
    is_popular: true,
    sort_order: 8,
    plans: [
      { name: "Basic", monthly_price: 49, quarterly_price: 139, yearly_price: 490, cpu: "1 vCPU", ram: "1 GB DDR5", storage: "10 GB NVMe", bandwidth: "Unmetered", custom_specs: { "Runtimes": "Node / Python", "Auto-Restart": "Enabled" } },
      { name: "Advanced", monthly_price: 119, quarterly_price: 329, yearly_price: 1190, cpu: "2 vCPU", ram: "2 GB DDR5", storage: "25 GB NVMe", bandwidth: "Unmetered", custom_specs: { "Runtimes": "Node / Python / Java", "Databases": "2 Included" }, is_popular: true },
      { name: "Premium", monthly_price: 229, quarterly_price: 639, yearly_price: 2290, cpu: "4 vCPU", ram: "4 GB DDR5", storage: "50 GB NVMe", bandwidth: "Unmetered", custom_specs: { "Shards": "Multi-Shard Ready", "Databases": "Unlimited" } },
    ],
  },
  {
    slug: "lavalink",
    name: "Lavalink Hosting",
    category: "bot",
    short_description: "Dedicated high-bitrate Lavalink audio nodes for lag-free Discord music bots.",
    description:
      "Stream crystal-clear audio across thousands of Discord voice channels with dedicated Lavalink v4 nodes, YouTube/Spotify plugin support, and high-throughput uplinks.",
    icon_key: "lavalink",
    starting_price: 69,
    features: ["Lavalink v4 Ready", "10 Gbps Audio Uplink", "Pre-Configured Plugins", "99.9% Uptime SLA", "Zero Voice Stutter"],
    server_locations: ["Singapore, SG", "Frankfurt, DE", "Virginia, US"],
    is_featured: false,
    is_popular: false,
    sort_order: 9,
    plans: [
      { name: "Audio Node S", monthly_price: 69, quarterly_price: 189, yearly_price: 690, cpu: "1 vCPU", ram: "1.5 GB DDR5", storage: "10 GB NVMe", bandwidth: "Unmetered", custom_specs: { "Voice Streams": "Up to 250", "Version": "Lavalink v4" } },
      { name: "Audio Node Pro", monthly_price: 159, quarterly_price: 449, yearly_price: 1590, cpu: "2 vCPU", ram: "4 GB DDR5", storage: "20 GB NVMe", bandwidth: "Unmetered", custom_specs: { "Voice Streams": "1,000+ Streams", "REST Auth": "Custom SSL" }, is_popular: true },
    ],
  },
  {
    slug: "web",
    name: "Web Hosting",
    category: "web",
    short_description: "Blazing-fast NVMe web hosting with free SSL, staging, and LiteSpeed.",
    description:
      "Launch websites, portfolios, WordPress, and PHP/Node apps on LiteSpeed NVMe servers with free Let's Encrypt SSL, daily backups, and email accounts.",
    icon_key: "web",
    starting_price: 99,
    features: ["LiteSpeed Web Server", "Free SSL Certificates", "Daily Automated Backups", "Custom Email Accounts", "99.9% Uptime"],
    server_locations: ["Mumbai, IN", "Singapore, SG", "London, UK"],
    is_featured: false,
    is_popular: false,
    sort_order: 10,
    plans: [
      { name: "Personal", monthly_price: 99, quarterly_price: 279, yearly_price: 990, cpu: "1 vCPU", ram: "2 GB RAM", storage: "25 GB NVMe", bandwidth: "Unmetered", custom_specs: { "Websites": "3 Domains", "SSL": "Free Wildcard" } },
      { name: "Business", monthly_price: 249, quarterly_price: 699, yearly_price: 2490, cpu: "2 vCPU", ram: "4 GB RAM", storage: "100 GB NVMe", bandwidth: "Unmetered", custom_specs: { "Websites": "Unlimited", "Staging": "1-Click" }, is_popular: true },
    ],
  },
  {
    slug: "mongodb",
    name: "MongoDB Hosting",
    category: "web",
    short_description: "Managed MongoDB NVMe clusters with automated snapshots and TLS encryption.",
    description:
      "High-throughput managed MongoDB databases for game servers, Discord bots, and SaaS APIs with automated point-in-time backups and private VPC peering.",
    icon_key: "mongodb",
    icon_url: "/images/logos/mongodb.png",
    starting_price: 129,
    features: ["MongoDB 7 & 8 Ready", "NVMe Gen5 IOPS", "TLS & IP Whitelisting", "Automated Snapshots", "Low-Latency Peering"],
    server_locations: ["Mumbai, IN", "Singapore, SG", "Frankfurt, DE"],
    is_featured: false,
    is_popular: false,
    sort_order: 11,
    plans: [
      { name: "Dev Cluster", monthly_price: 129, quarterly_price: 359, yearly_price: 1290, cpu: "1 vCPU", ram: "2 GB DDR5", storage: "20 GB NVMe", bandwidth: "Unmetered", custom_specs: { "Connections": "500 Max", "Backups": "Daily" } },
      { name: "Production Cluster", monthly_price: 349, quarterly_price: 979, yearly_price: 3490, cpu: "4 vCPU", ram: "8 GB DDR5", storage: "100 GB NVMe", bandwidth: "Unmetered", custom_specs: { "Connections": "5,000+", "Replica Set": "3-Node HA" }, is_popular: true },
    ],
  },
  {
    slug: "vps",
    name: "VPS Hosting",
    category: "cloud",
    short_description: "KVM NVMe virtual private servers with full root access and AMD EPYC CPUs.",
    description:
      "Full-root KVM virtual private servers engineered for custom workloads, Docker stacks, game networks, and production APIs with instant OS reinstalls.",
    icon_key: "vps",
    starting_price: 299,
    features: ["Full Root KVM Access", "AMD EPYC Processors", "Gen4/Gen5 NVMe RAID", "Always-On DDoS Shield", "Dedicated IPv4 & IPv6"],
    server_locations: ["Mumbai, IN", "Singapore, SG", "Frankfurt, DE", "Virginia, US"],
    is_featured: true,
    is_popular: true,
    sort_order: 12,
    plans: [
      { name: "VPS 1", monthly_price: 299, quarterly_price: 849, yearly_price: 2990, cpu: "2 vCPU EPYC", ram: "4 GB DDR5", storage: "60 GB NVMe", bandwidth: "4 TB", custom_specs: { "Virtualization": "KVM", "IPv4": "1 Dedicated" } },
      { name: "VPS 2", monthly_price: 549, quarterly_price: 1549, yearly_price: 5490, cpu: "4 vCPU EPYC", ram: "8 GB DDR5", storage: "120 GB NVMe", bandwidth: "8 TB", custom_specs: { "Virtualization": "KVM", "IPv4": "1 Dedicated" }, is_popular: true },
      { name: "VPS 3", monthly_price: 999, quarterly_price: 2799, yearly_price: 9990, cpu: "6 vCPU EPYC", ram: "16 GB DDR5", storage: "240 GB NVMe", bandwidth: "12 TB", custom_specs: { "Virtualization": "KVM", "Snapshots": "Included" } },
      { name: "VPS 4", monthly_price: 1899, quarterly_price: 5299, yearly_price: 18990, cpu: "12 vCPU EPYC", ram: "32 GB DDR5", storage: "480 GB NVMe", bandwidth: "20 TB", custom_specs: { "Virtualization": "KVM", "Private VPC": "Included" } },
    ],
  },
  {
    slug: "rdp",
    name: "RDP Hosting",
    category: "cloud",
    short_description: "High-speed Windows Remote Desktop servers with 10 Gbps networking.",
    description:
      "Dedicated Windows Server 2022 & Windows 11 Pro RDP instances for trading, automation, rendering, and remote administration with full Administrator access.",
    icon_key: "rdp",
    starting_price: 399,
    features: ["Full Admin RDP Access", "Windows Server 2022", "10 Gbps Network Port", "NVMe SSD Storage", "24/7 Uptime"],
    server_locations: ["Mumbai, IN", "Singapore, SG", "Frankfurt, DE", "Virginia, US"],
    is_featured: false,
    is_popular: false,
    sort_order: 13,
    plans: [
      { name: "RDP Basic", monthly_price: 399, quarterly_price: 1120, yearly_price: 3990, cpu: "2 vCPU", ram: "4 GB DDR5", storage: "60 GB NVMe", bandwidth: "Unmetered", custom_specs: { "OS": "Windows Server 2022", "Access": "Full Admin" } },
      { name: "RDP Pro", monthly_price: 749, quarterly_price: 2099, yearly_price: 7490, cpu: "4 vCPU", ram: "16 GB DDR5", storage: "150 GB NVMe", bandwidth: "Unmetered", custom_specs: { "OS": "Win Server 2022 / Win 11", "Uplink": "10 Gbps" }, is_popular: true },
    ],
  },
  {
    slug: "domains",
    name: "Domain Registration",
    category: "cloud",
    short_description: "Instant .com, .in, .io, .net & .gg domain registration with Anycast DNS.",
    description:
      "Register and manage your brand domains with free WHOIS privacy protection, instant Anycast DNS propagation, DNSSEC, and 1-click SRV records for game servers.",
    icon_key: "domains",
    starting_price: 499,
    features: ["Free WHOIS Privacy", "Anycast Global DNS", "1-Click Game SRV Records", "DNSSEC Protection", "Zero Hidden Renewal Fees"],
    server_locations: ["Global Anycast DNS (32+ PoPs)"],
    is_featured: false,
    is_popular: false,
    sort_order: 14,
    plans: [
      { name: ".com / .net", monthly_price: 99, quarterly_price: 297, yearly_price: 999, cpu: "Anycast DNS", ram: "Free WHOIS", storage: "Unlimited Records", bandwidth: "DNSSEC Included", custom_specs: { "TLD": ".com / .net", "Renewal": "Flat Rate" }, is_popular: true },
      { name: ".in / .org", monthly_price: 49, quarterly_price: 147, yearly_price: 499, cpu: "Anycast DNS", ram: "Free WHOIS", storage: "Unlimited Records", bandwidth: "DNSSEC Included", custom_specs: { "TLD": ".in / .org", "SRV Wizard": "Included" } },
      { name: ".io / .gg", monthly_price: 299, quarterly_price: 897, yearly_price: 2999, cpu: "Anycast DNS", ram: "Free WHOIS", storage: "Unlimited Records", bandwidth: "DNSSEC Included", custom_specs: { "TLD": ".io / .gg", "Ideal For": "Gaming & SaaS" } },
    ],
  },
];
