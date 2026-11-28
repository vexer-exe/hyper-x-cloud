import { getPublicSitePayload } from "@/lib/db";
import { PublicWebsite } from "@/components/PublicWebsite";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const initialData = getPublicSitePayload();
  return <PublicWebsite initialData={initialData} />;
}
