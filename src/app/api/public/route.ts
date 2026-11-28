import { NextResponse } from "next/server";
import { getPublicSitePayload } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const payload = getPublicSitePayload();
  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
