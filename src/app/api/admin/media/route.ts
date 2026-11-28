import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { badRequest, withAdminAuth } from "@/lib/api-utils";
import { createMediaItem, deleteMediaItem, listMediaItems, logActivity } from "@/lib/db";

export const dynamic = "force-dynamic";

const ALLOWED_MIME = new Set(["image/png", "image/jpeg", "image/webp", "image/svg+xml", "image/gif"]);
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export async function GET() {
  return withAdminAuth(() => NextResponse.json(listMediaItems()));
}

export async function POST(req: Request) {
  return withAdminAuth(async (session) => {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return badRequest("Image file is required");
    }
    if (!ALLOWED_MIME.has(file.type)) {
      return badRequest("Unsupported file type. Allowed: PNG, JPG, WEBP, SVG, GIF");
    }
    if (file.size > MAX_BYTES) {
      return badRequest("File exceeds 5 MB limit");
    }

    const ext = file.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "") || "png";
    const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(path.join(uploadDir, safeName), buffer);

    const item = createMediaItem({
      filename: file.name,
      url: `/uploads/${safeName}`,
      size: file.size,
      mime_type: file.type,
    });
    logActivity(session.email, "Uploaded media", file.name);
    return NextResponse.json(item, { status: 201 });
  });
}

export async function DELETE(req: Request) {
  return withAdminAuth(async (session) => {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return badRequest("Media id is required");
    const ok = deleteMediaItem(id);
    if (!ok) return NextResponse.json({ error: "Media item not found" }, { status: 404 });
    logActivity(session.email, "Deleted media", id);
    return NextResponse.json({ ok: true });
  });
}
