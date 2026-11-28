import { NextResponse } from "next/server";
import { badRequest, withAdminAuth } from "@/lib/api-utils";
import { getWebsiteContentMap, logActivity, upsertWebsiteContent } from "@/lib/db";
import type { WebsiteContent } from "@/types/database";

export const dynamic = "force-dynamic";

export async function GET() {
  return withAdminAuth(() => NextResponse.json(getWebsiteContentMap()));
}

export async function PUT(req: Request) {
  return withAdminAuth(async (session) => {
    const body = (await req.json()) as Partial<WebsiteContent> & { section_key?: string };
    if (!body.section_key) return badRequest("section_key is required");
    const updated = upsertWebsiteContent(body.section_key, body);
    logActivity(session.email, "Updated content", body.section_key);
    return NextResponse.json(updated);
  });
}
