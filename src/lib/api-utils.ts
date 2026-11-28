import { NextResponse } from "next/server";
import { requireAdminSession, type SessionPayload } from "@/lib/auth";

export async function withAdminAuth(
  handler: (session: SessionPayload) => Promise<NextResponse> | NextResponse,
  allowedRoles: Array<"superadmin" | "admin" | "editor"> = ["superadmin", "admin", "editor"]
): Promise<NextResponse> {
  try {
    const session = await requireAdminSession(allowedRoles);
    return await handler(session);
  } catch (err) {
    const message = err instanceof Error ? err.message : "INTERNAL_ERROR";
    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    if (message === "FORBIDDEN") {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
    }
    console.error("[API Error]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}
