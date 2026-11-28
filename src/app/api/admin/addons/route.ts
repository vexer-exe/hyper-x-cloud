import { NextResponse } from "next/server";
import { badRequest, withAdminAuth } from "@/lib/api-utils";
import { createServerAddon, deleteServerAddon, listServerAddons, logActivity, updateServerAddon } from "@/lib/db";
import type { ServerAddon } from "@/types/database";

export const dynamic = "force-dynamic";

export async function GET() {
  return withAdminAuth(() => NextResponse.json(listServerAddons(true)));
}

export async function POST(req: Request) {
  return withAdminAuth(async (session) => {
    const body = (await req.json()) as Partial<ServerAddon>;
    if (!body.name?.trim()) return badRequest("Add-on name is required");
    const created = createServerAddon(body);
    logActivity(session.email, "Created add-on", created.name);
    return NextResponse.json(created, { status: 201 });
  });
}

export async function PUT(req: Request) {
  return withAdminAuth(async (session) => {
    const body = (await req.json()) as Partial<ServerAddon> & { id?: string };
    if (!body.id) return badRequest("Add-on id is required");
    const updated = updateServerAddon(body.id, body);
    if (!updated) return NextResponse.json({ error: "Add-on not found" }, { status: 404 });
    logActivity(session.email, "Updated add-on", updated.name);
    return NextResponse.json(updated);
  });
}

export async function DELETE(req: Request) {
  return withAdminAuth(async (session) => {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return badRequest("Add-on id is required");
    const ok = deleteServerAddon(id);
    if (!ok) return NextResponse.json({ error: "Add-on not found" }, { status: 404 });
    logActivity(session.email, "Deleted add-on", id);
    return NextResponse.json({ ok: true });
  });
}
