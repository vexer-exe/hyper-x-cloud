export interface SocialLinks {
  twitter?: string;
  github?: string;
  discord?: string;
  linkedin?: string;
}

export interface SiteSettings {
  id: string;
  site_name: string;
  tagline: string;
  logo_url: string;
  currency_symbol: string;
  contact_email: string;
  support_phone: string;
  website_status: "operational" | "degraded" | "maintenance";
  maintenance_mode: boolean;
  seo_title: string;
  seo_description: string;
  seo_keywords: string;
  og_image: string;
  footer_copyright: string;
  social_links: SocialLinks;
  updated_at: string;
}

export interface ThemeSettings {
  id: string;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  background_color: string;
  text_color: string;
  button_color: string;
  button_glow_color: string;
  glass_opacity: number;
  glass_blur: number;
  border_radius: number;
  shadow_intensity: number;
  updated_at: string;
}

export interface ServerPlan {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  monthly_price: number;
  yearly_price: number;
  custom_billing_label: string;
  custom_billing_price: number;
  cpu_cores: string;
  ram: string;
  ssd_storage: string;
  bandwidth: string;
  operating_systems: string[];
  server_locations: string[];
  custom_features: string[];
  is_popular: boolean;
  is_enabled: boolean;
  image_url: string;
  tier_accent: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ServerFeature {
  id: string;
  title: string;
  description: string;
  icon: string;
  section: "strip" | "why_choose_us";
  is_enabled: boolean;
  sort_order: number;
}

export interface ServerAddon {
  id: string;
  name: string;
  description: string;
  price: number;
  billing_type: "monthly" | "yearly" | "one_time";
  category: string;
  is_required: boolean;
  is_enabled: boolean;
  sort_order: number;
}

export interface Testimonial {
  id: string;
  customer_name: string;
  customer_role: string;
  customer_image: string;
  review_text: string;
  rating: number;
  is_enabled: boolean;
  sort_order: number;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  is_visible: boolean;
  sort_order: number;
}

export interface NavigationItem {
  id: string;
  label: string;
  href: string;
  placement: "header" | "hosting_dropdown" | "footer_nav" | "footer_hosting" | "footer_legal";
  is_enabled: boolean;
  sort_order: number;
}

export interface WebsiteContent {
  section_key: string;
  badge: string;
  title: string;
  subtitle: string;
  description: string;
  primary_cta_text: string;
  primary_cta_href: string;
  secondary_cta_text: string;
  secondary_cta_href: string;
  extra_json: Record<string, unknown>;
  updated_at: string;
}

export interface AdminUserPublic {
  id: string;
  email: string;
  full_name: string;
  role: "superadmin" | "admin" | "editor";
  is_active: boolean;
  last_login: string | null;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  actor_email: string;
  action: string;
  target: string;
  created_at: string;
}

export interface MediaItem {
  id: string;
  filename: string;
  url: string;
  size: number;
  mime_type: string;
  created_at: string;
}

export type HostingCategory = "game" | "bot" | "web" | "cloud";

export interface HostingService {
  id: string;
  slug: string;
  name: string;
  category: HostingCategory;
  short_description: string;
  description: string;
  icon_key: string;
  icon_url: string;
  starting_price: number;
  pricing_status: "active" | "contact" | "coming_soon";
  features: string[];
  server_locations: string[];
  is_featured: boolean;
  is_popular: boolean;
  is_enabled: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface HostingServicePlan {
  id: string;
  service_id: string;
  name: string;
  monthly_price: number;
  quarterly_price: number;
  yearly_price: number;
  cpu: string;
  ram: string;
  storage: string;
  bandwidth: string;
  custom_specs: Record<string, string>;
  status: "active" | "coming_soon" | "disabled";
  is_popular: boolean;
  sort_order: number;
}

export interface PublicSitePayload {
  siteSettings: SiteSettings;
  themeSettings: ThemeSettings;
  serverPlans: ServerPlan[];
  serverFeatures: ServerFeature[];
  serverAddons: ServerAddon[];
  testimonials: Testimonial[];
  faqItems: FaqItem[];
  navigationItems: NavigationItem[];
  websiteContent: Record<string, WebsiteContent>;
  hostingServices: HostingService[];
  hostingPlans: HostingServicePlan[];
}

export interface DashboardOverview {
  totalPlans: number;
  activePlans: number;
  totalAddons: number;
  totalCustomers: number;
  websiteStatus: string;
  recentActivity: ActivityLog[];
  pricingOverview: {
    name: string;
    monthly_price: number;
    yearly_price: number;
    is_popular: boolean;
    is_enabled: boolean;
  }[];
}
