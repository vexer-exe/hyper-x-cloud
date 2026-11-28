import { NextResponse } from "next/server";
import { badRequest, withAdminAuth } from "@/lib/api-utils";
import {
  createHostingService,
  deleteHostingService,
  listHostingServices,
  logActivity,
  updateHostingService,
} from "@/lib/db";
import type { HostingService } from "@/types/database";

export const dynamic = "force-dynamic";

export async function GET() {
  return withAdminAuth(() => NextResponse.json(listHostingServices(true)));
}

export async function POST(req: Request) {
  return withAdminAuth(async (session) => {
    const body = (await req.json()) as Partial<HostingService>;
    if (!body.name?.trim()) return badRequest("Service name is required");
    const created = createHostingService(body);
    logActivity(session.email, "Created hosting service", created.name);
    return NextResponse.json(created, { status: 201 });
  });
}

export async function PUT(req: Request) {
  return withAdminAuth(async (session) => {
    const body = (await req.json()) as Partial<HostingService> & { id?: string };
    if (!body.id) return badRequest("Service id is required");
    const updated = updateHostingService(body.id, body);
    if (!updated) return NextResponse.json({ error: "Service not found" }, { status: 404 });
    logActivity(session.email, "Updated hosting service", updated.name);
    return NextResponse.json(updated);
  });
}

export async function DELETE(req: Request) {
  return withAdminAuth(async (session) => {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return badRequest("Service id is required");
    const ok = deleteHostingService(id);
    if (!ok) return NextResponse.json({ error: "Service not found" }, { status: 404 });
    logActivity(session.email, "Deleted hosting service", id);
    return NextResponse.json({ ok: true });
  });
}
