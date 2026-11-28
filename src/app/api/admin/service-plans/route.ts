import { NextResponse } from "next/server";
import { badRequest, withAdminAuth } from "@/lib/api-utils";
import {
  createHostingPlan,
  deleteHostingPlan,
  listHostingPlans,
  logActivity,
  updateHostingPlan,
} from "@/lib/db";
import type { HostingServicePlan } from "@/types/database";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  return withAdminAuth(() => {
    const { searchParams } = new URL(req.url);
    const serviceId = searchParams.get("service_id") || undefined;
    return NextResponse.json(listHostingPlans(serviceId, true));
  });
}

export async function POST(req: Request) {
  return withAdminAuth(async (session) => {
    const body = (await req.json()) as Partial<HostingServicePlan>;
    if (!body.service_id || !body.name?.trim()) {
      return badRequest("service_id and plan name are required");
    }
    const created = createHostingPlan(body);
    logActivity(session.email, "Created service plan", created.name);
    return NextResponse.json(created, { status: 201 });
  });
}

export async function PUT(req: Request) {
  return withAdminAuth(async (session) => {
    const body = (await req.json()) as Partial<HostingServicePlan> & { id?: string };
    if (!body.id) return badRequest("Plan id is required");
    const updated = updateHostingPlan(body.id, body);
    if (!updated) return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    logActivity(session.email, "Updated service plan", updated.name);
    return NextResponse.json(updated);
  });
}

export async function DELETE(req: Request) {
  return withAdminAuth(async (session) => {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return badRequest("Plan id is required");
    const ok = deleteHostingPlan(id);
    if (!ok) return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    logActivity(session.email, "Deleted service plan", id);
    return NextResponse.json({ ok: true });
  });
}
