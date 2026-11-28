import { NextResponse } from "next/server";
import { getSessionCookieConfig, signSessionToken, verifyPassword } from "@/lib/auth";
import { findAdminByEmail, logActivity, touchAdminLastLogin } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const email = body.email?.trim() || "";
    const password = body.password || "";

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    const user = findAdminByEmail(email);
    if (!user || !user.is_active || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    touchAdminLastLogin(user.id);
    logActivity(user.email, "Signed in", "Admin Dashboard");

    const token = signSessionToken({
      userId: user.id,
      email: user.email,
      fullName: user.full_name,
      role: user.role,
    });

    const res = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
      },
    });
    res.cookies.set(getSessionCookieConfig(token));
    return res;
  } catch (err) {
    console.error("[Login Error]", err);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
