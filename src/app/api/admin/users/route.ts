import { NextResponse } from "next/server";
import { badRequest, withAdminAuth } from "@/lib/api-utils";
import { createAdminUser, deleteAdminUser, listAdminUsers, logActivity, updateAdminUser } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  return withAdminAuth(() => NextResponse.json(listAdminUsers()));
}

export async function POST(req: Request) {
  return withAdminAuth(
    async (session) => {
      const body = (await req.json()) as {
        email?: string;
        full_name?: string;
        role?: "superadmin" | "admin" | "editor";
        password?: string;
      };
      if (!body.email?.trim() || !body.full_name?.trim() || !body.password || body.password.length < 8) {
        return badRequest("Valid email, full name, and password (8+ chars) are required");
      }
      const created = createAdminUser({
        email: body.email,
        full_name: body.full_name,
        role: body.role || "admin",
        password: body.password,
      });
      logActivity(session.email, "Created admin user", created.email);
      return NextResponse.json(created, { status: 201 });
    },
    ["superadmin", "admin"]
  );
}

export async function PUT(req: Request) {
  return withAdminAuth(
    async (session) => {
      const body = (await req.json()) as {
        id?: string;
        full_name?: string;
        role?: "superadmin" | "admin" | "editor";
        is_active?: boolean;
        password?: string;
      };
      if (!body.id) return badRequest("User id is required");
      const updated = updateAdminUser(body.id, body);
      if (!updated) return NextResponse.json({ error: "User not found" }, { status: 404 });
      logActivity(session.email, "Updated admin user", updated.email);
      return NextResponse.json(updated);
    },
    ["superadmin", "admin"]
  );
}

export async function DELETE(req: Request) {
  return withAdminAuth(
    async (session) => {
      const { searchParams } = new URL(req.url);
      const id = searchParams.get("id");
      if (!id) return badRequest("User id is required");
      if (id === session.userId) return badRequest("Cannot delete your own active account");
      const ok = deleteAdminUser(id);
      if (!ok) return badRequest("Cannot delete user (at least one admin must remain)");
      logActivity(session.email, "Deleted admin user", id);
      return NextResponse.json({ ok: true });
    },
    ["superadmin", "admin"]
  );
}
