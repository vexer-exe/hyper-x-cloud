import { NextResponse } from "next/server";
import { badRequest, withAdminAuth } from "@/lib/api-utils";
import { createFaqItem, deleteFaqItem, listFaqItems, logActivity, updateFaqItem } from "@/lib/db";
import type { FaqItem } from "@/types/database";

export const dynamic = "force-dynamic";

export async function GET() {
  return withAdminAuth(() => NextResponse.json(listFaqItems(true)));
}

export async function POST(req: Request) {
  return withAdminAuth(async (session) => {
    const body = (await req.json()) as Partial<FaqItem>;
    if (!body.question?.trim() || !body.answer?.trim()) {
      return badRequest("Question and answer are required");
    }
    const created = createFaqItem(body);
    logActivity(session.email, "Created FAQ item", created.question.slice(0, 40));
    return NextResponse.json(created, { status: 201 });
  });
}

export async function PUT(req: Request) {
  return withAdminAuth(async (session) => {
    const body = (await req.json()) as Partial<FaqItem> & { id?: string };
    if (!body.id) return badRequest("FAQ id is required");
    const updated = updateFaqItem(body.id, body);
    if (!updated) return NextResponse.json({ error: "FAQ item not found" }, { status: 404 });
    logActivity(session.email, "Updated FAQ item", updated.question.slice(0, 40));
    return NextResponse.json(updated);
  });
}

export async function DELETE(req: Request) {
  return withAdminAuth(async (session) => {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return badRequest("FAQ id is required");
    const ok = deleteFaqItem(id);
    if (!ok) return NextResponse.json({ error: "FAQ item not found" }, { status: 404 });
    logActivity(session.email, "Deleted FAQ item", id);
    return NextResponse.json({ ok: true });
  });
}
