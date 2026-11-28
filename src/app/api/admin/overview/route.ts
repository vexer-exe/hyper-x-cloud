import { NextResponse } from "next/server";
import { withAdminAuth } from "@/lib/api-utils";
import { getDashboardOverview } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  return withAdminAuth(() => {
    return NextResponse.json(getDashboardOverview());
  });
}
