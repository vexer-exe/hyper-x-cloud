-- Hyper X Cloud — Supabase PostgreSQL Schema & Row Level Security
-- Run this in your Supabase SQL Editor to provision all tables and RLS policies.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. site_settings
CREATE TABLE IF NOT EXISTS site_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  site_name TEXT NOT NULL DEFAULT 'Hyper X Cloud',
  tagline TEXT NOT NULL DEFAULT 'Powering Your Ideas',
  logo_url TEXT DEFAULT '',
  currency_symbol TEXT NOT NULL DEFAULT '₹',
  contact_email TEXT NOT NULL DEFAULT 'support@hyperxcloud.io',
  support_phone TEXT NOT NULL DEFAULT '+91 800 555 0199',
  website_status TEXT NOT NULL DEFAULT 'operational',
  maintenance_mode BOOLEAN NOT NULL DEFAULT FALSE,
  seo_title TEXT NOT NULL DEFAULT 'Hyper X Cloud — Premium Liquid Glass Cloud Hosting',
  seo_description TEXT NOT NULL DEFAULT 'Ultra-fast NVMe cloud hosting with enterprise security, global edge nodes, and 24/7 expert support.',
  seo_keywords TEXT NOT NULL DEFAULT 'cloud hosting, nvme servers, vps, dedicated servers, hyper x cloud',
  og_image TEXT DEFAULT '',
  footer_copyright TEXT NOT NULL DEFAULT '© 2026 Hyper X Cloud. All rights reserved.',
  social_links JSONB NOT NULL DEFAULT '{"twitter":"https://x.com","github":"https://github.com","discord":"https://discord.com","linkedin":"https://linkedin.com"}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. theme_settings
CREATE TABLE IF NOT EXISTS theme_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  primary_color TEXT NOT NULL DEFAULT '#FF1028',
  secondary_color TEXT NOT NULL DEFAULT '#8B0015',
  accent_color TEXT NOT NULL DEFAULT '#FF4D62',
  background_color TEXT NOT NULL DEFAULT '#090204',
  text_color TEXT NOT NULL DEFAULT '#F8FAFC',
  button_color TEXT NOT NULL DEFAULT '#FF1028',
  button_glow_color TEXT NOT NULL DEFAULT '#FF1028',
  glass_opacity NUMERIC NOT NULL DEFAULT 0.12,
  glass_blur INTEGER NOT NULL DEFAULT 22,
  border_radius INTEGER NOT NULL DEFAULT 22,
  shadow_intensity NUMERIC NOT NULL DEFAULT 0.55,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. server_plans
CREATE TABLE IF NOT EXISTS server_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  monthly_price NUMERIC NOT NULL DEFAULT 0,
  yearly_price NUMERIC NOT NULL DEFAULT 0,
  custom_billing_label TEXT DEFAULT '',
  custom_billing_price NUMERIC DEFAULT 0,
  cpu_cores TEXT NOT NULL DEFAULT '2 vCPU',
  ram TEXT NOT NULL DEFAULT '4 GB DDR5',
  ssd_storage TEXT NOT NULL DEFAULT '80 GB NVMe',
  bandwidth TEXT NOT NULL DEFAULT '4 TB',
  operating_systems JSONB NOT NULL DEFAULT '["Ubuntu 24.04 LTS","Debian 12","AlmaLinux 9","Windows Server 2022"]'::jsonb,
  server_locations JSONB NOT NULL DEFAULT '["Mumbai, IN","Singapore, SG","Frankfurt, DE","Virginia, US"]'::jsonb,
  custom_features JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_popular BOOLEAN NOT NULL DEFAULT FALSE,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  image_url TEXT DEFAULT '',
  tier_accent TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. server_features
CREATE TABLE IF NOT EXISTS server_features (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  icon TEXT NOT NULL DEFAULT 'Zap',
  section TEXT NOT NULL DEFAULT 'strip',
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- 5. server_addons
CREATE TABLE IF NOT EXISTS server_addons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price NUMERIC NOT NULL DEFAULT 0,
  billing_type TEXT NOT NULL DEFAULT 'monthly',
  category TEXT NOT NULL DEFAULT 'compute',
  is_required BOOLEAN NOT NULL DEFAULT FALSE,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- 6. testimonials
CREATE TABLE IF NOT EXISTS testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL,
  customer_role TEXT NOT NULL DEFAULT '',
  customer_image TEXT DEFAULT '',
  review_text TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- 7. faq_items
CREATE TABLE IF NOT EXISTS faq_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- 8. navigation_items
CREATE TABLE IF NOT EXISTS navigation_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label TEXT NOT NULL,
  href TEXT NOT NULL,
  placement TEXT NOT NULL DEFAULT 'header',
  parent_id UUID REFERENCES navigation_items(id) ON DELETE CASCADE,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- 9. website_content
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
  extra_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. admin_users
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin',
  password_hash TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Activity logs for Admin Dashboard
CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_email TEXT NOT NULL,
  action TEXT NOT NULL,
  target TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security on all tables
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE theme_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE server_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE server_features ENABLE ROW LEVEL SECURITY;
ALTER TABLE server_addons ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE faq_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE navigation_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Helper function checking admin role in JWT or admin_users table
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM admin_users
    WHERE email = auth.jwt() ->> 'email'
      AND is_active = TRUE
      AND role IN ('superadmin', 'admin', 'editor')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Public read policies (never expose admin_users)
CREATE POLICY "Public read site_settings" ON site_settings FOR SELECT USING (TRUE);
CREATE POLICY "Public read theme_settings" ON theme_settings FOR SELECT USING (TRUE);
CREATE POLICY "Public read enabled server_plans" ON server_plans FOR SELECT USING (is_enabled = TRUE OR is_admin());
CREATE POLICY "Public read enabled server_features" ON server_features FOR SELECT USING (is_enabled = TRUE OR is_admin());
CREATE POLICY "Public read enabled server_addons" ON server_addons FOR SELECT USING (is_enabled = TRUE OR is_admin());
CREATE POLICY "Public read enabled testimonials" ON testimonials FOR SELECT USING (is_enabled = TRUE OR is_admin());
CREATE POLICY "Public read visible faq_items" ON faq_items FOR SELECT USING (is_visible = TRUE OR is_admin());
CREATE POLICY "Public read enabled navigation_items" ON navigation_items FOR SELECT USING (is_enabled = TRUE OR is_admin());
CREATE POLICY "Public read website_content" ON website_content FOR SELECT USING (TRUE);

-- Admin write policies
CREATE POLICY "Admin write site_settings" ON site_settings FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin write theme_settings" ON theme_settings FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin write server_plans" ON server_plans FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin write server_features" ON server_features FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin write server_addons" ON server_addons FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin write testimonials" ON testimonials FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin write faq_items" ON faq_items FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin write navigation_items" ON navigation_items FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin write website_content" ON website_content FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin read/write admin_users" ON admin_users FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin read/write activity_logs" ON activity_logs FOR ALL USING (is_admin()) WITH CHECK (is_admin());
