import { NextResponse } from "next/server";
import { badRequest, withAdminAuth } from "@/lib/api-utils";
import { createTestimonial, deleteTestimonial, listTestimonials, logActivity, updateTestimonial } from "@/lib/db";
import type { Testimonial } from "@/types/database";

export const dynamic = "force-dynamic";

export async function GET() {
  return withAdminAuth(() => NextResponse.json(listTestimonials(true)));
}

export async function POST(req: Request) {
  return withAdminAuth(async (session) => {
    const body = (await req.json()) as Partial<Testimonial>;
    if (!body.customer_name?.trim() || !body.review_text?.trim()) {
      return badRequest("Customer name and review text are required");
    }
    const created = createTestimonial(body);
    logActivity(session.email, "Created testimonial", created.customer_name);
    return NextResponse.json(created, { status: 201 });
  });
}

export async function PUT(req: Request) {
  return withAdminAuth(async (session) => {
    const body = (await req.json()) as Partial<Testimonial> & { id?: string };
    if (!body.id) return badRequest("Testimonial id is required");
    const updated = updateTestimonial(body.id, body);
    if (!updated) return NextResponse.json({ error: "Testimonial not found" }, { status: 404 });
    logActivity(session.email, "Updated testimonial", updated.customer_name);
    return NextResponse.json(updated);
  });
}

export async function DELETE(req: Request) {
  return withAdminAuth(async (session) => {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return badRequest("Testimonial id is required");
    const ok = deleteTestimonial(id);
    if (!ok) return NextResponse.json({ error: "Testimonial not found" }, { status: 404 });
    logActivity(session.email, "Deleted testimonial", id);
    return NextResponse.json({ ok: true });
  });
}
