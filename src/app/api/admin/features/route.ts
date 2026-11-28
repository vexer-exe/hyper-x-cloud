import { NextResponse } from "next/server";
import { badRequest, withAdminAuth } from "@/lib/api-utils";
import { createServerFeature, deleteServerFeature, listServerFeatures, logActivity, updateServerFeature } from "@/lib/db";
import type { ServerFeature } from "@/types/database";

export const dynamic = "force-dynamic";

export async function GET() {
  return withAdminAuth(() => NextResponse.json(listServerFeatures(true)));
}

export async function POST(req: Request) {
  return withAdminAuth(async (session) => {
    const body = (await req.json()) as Partial<ServerFeature>;
    if (!body.title?.trim()) return badRequest("Feature title is required");
    const created = createServerFeature(body);
    logActivity(session.email, "Created feature", created.title);
    return NextResponse.json(created, { status: 201 });
  });
}

export async function PUT(req: Request) {
  return withAdminAuth(async (session) => {
    const body = (await req.json()) as Partial<ServerFeature> & { id?: string };
    if (!body.id) return badRequest("Feature id is required");
    const updated = updateServerFeature(body.id, body);
    if (!updated) return NextResponse.json({ error: "Feature not found" }, { status: 404 });
    logActivity(session.email, "Updated feature", updated.title);
    return NextResponse.json(updated);
  });
}

export async function DELETE(req: Request) {
  return withAdminAuth(async (session) => {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return badRequest("Feature id is required");
    const ok = deleteServerFeature(id);
    if (!ok) return NextResponse.json({ error: "Feature not found" }, { status: 404 });
    logActivity(session.email, "Deleted feature", id);
    return NextResponse.json({ ok: true });
  });
}
