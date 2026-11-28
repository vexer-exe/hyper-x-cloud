import { NextResponse } from "next/server";
import { badRequest, withAdminAuth } from "@/lib/api-utils";
import { createServerPlan, deleteServerPlan, listServerPlans, logActivity, updateServerPlan } from "@/lib/db";
import type { ServerPlan } from "@/types/database";

export const dynamic = "force-dynamic";

export async function GET() {
  return withAdminAuth(() => NextResponse.json(listServerPlans(true)));
}

export async function POST(req: Request) {
  return withAdminAuth(async (session) => {
    const body = (await req.json()) as Partial<ServerPlan>;
    if (!body.name?.trim()) return badRequest("Plan name is required");
    const created = createServerPlan(body);
    logActivity(session.email, "Created server plan", created.name);
    return NextResponse.json(created, { status: 201 });
  });
}

export async function PUT(req: Request) {
  return withAdminAuth(async (session) => {
    const body = (await req.json()) as Partial<ServerPlan> & { id?: string };
    if (!body.id) return badRequest("Plan id is required");
    const updated = updateServerPlan(body.id, body);
    if (!updated) return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    logActivity(session.email, "Updated server plan", updated.name);
    return NextResponse.json(updated);
  });
}

export async function DELETE(req: Request) {
  return withAdminAuth(async (session) => {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return badRequest("Plan id is required");
    const ok = deleteServerPlan(id);
    if (!ok) return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    logActivity(session.email, "Deleted server plan", id);
    return NextResponse.json({ ok: true });
  });
}
