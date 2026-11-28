import { NextResponse } from "next/server";
import { withAdminAuth } from "@/lib/api-utils";
import { getSiteSettings, logActivity, updateSiteSettings } from "@/lib/db";
import type { SiteSettings } from "@/types/database";

export const dynamic = "force-dynamic";

export async function GET() {
  return withAdminAuth(() => NextResponse.json(getSiteSettings()));
}

export async function PUT(req: Request) {
  return withAdminAuth(async (session) => {
    const body = (await req.json()) as Partial<SiteSettings>;
    const updated = updateSiteSettings(body);
    logActivity(session.email, "Updated settings", updated.site_name);
    return NextResponse.json(updated);
  });
}
