import { NextResponse } from "next/server";
import { badRequest, withAdminAuth } from "@/lib/api-utils";
import {
  createNavigationItem,
  deleteNavigationItem,
  listNavigationItems,
  logActivity,
  updateNavigationItem,
} from "@/lib/db";
import type { NavigationItem } from "@/types/database";

export const dynamic = "force-dynamic";

export async function GET() {
  return withAdminAuth(() => NextResponse.json(listNavigationItems(true)));
}

export async function POST(req: Request) {
  return withAdminAuth(async (session) => {
    const body = (await req.json()) as Partial<NavigationItem>;
    if (!body.label?.trim() || !body.href?.trim()) {
      return badRequest("Label and href are required");
    }
    const created = createNavigationItem(body);
    logActivity(session.email, "Created nav item", created.label);
    return NextResponse.json(created, { status: 201 });
  });
}

export async function PUT(req: Request) {
  return withAdminAuth(async (session) => {
    const body = (await req.json()) as Partial<NavigationItem> & { id?: string };
    if (!body.id) return badRequest("Navigation id is required");
    const updated = updateNavigationItem(body.id, body);
    if (!updated) return NextResponse.json({ error: "Navigation item not found" }, { status: 404 });
    logActivity(session.email, "Updated nav item", updated.label);
    return NextResponse.json(updated);
  });
}

export async function DELETE(req: Request) {
  return withAdminAuth(async (session) => {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return badRequest("Navigation id is required");
    const ok = deleteNavigationItem(id);
    if (!ok) return NextResponse.json({ error: "Navigation item not found" }, { status: 404 });
    logActivity(session.email, "Deleted nav item", id);
    return NextResponse.json({ ok: true });
  });
}
