import { NextResponse } from "next/server";
import { withAdminAuth } from "@/lib/api-utils";
import { getThemeSettings, logActivity, resetThemeSettings, updateThemeSettings } from "@/lib/db";
import type { ThemeSettings } from "@/types/database";

export const dynamic = "force-dynamic";

export async function GET() {
  return withAdminAuth(() => NextResponse.json(getThemeSettings()));
}

export async function PUT(req: Request) {
  return withAdminAuth(async (session) => {
    const body = (await req.json()) as Partial<ThemeSettings> & { action?: string };
    if (body.action === "reset") {
      const reset = resetThemeSettings();
      logActivity(session.email, "Reset theme", "Default Liquid Glass");
      return NextResponse.json(reset);
    }
    const updated = updateThemeSettings(body);
    logActivity(session.email, "Updated theme", `Primary ${updated.primary_color}`);
    return NextResponse.json(updated);
  });
}
