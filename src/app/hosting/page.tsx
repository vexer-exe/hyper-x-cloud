import { getPublicSitePayload } from "@/lib/db";
import { HostingCatalogClient } from "@/components/HostingCatalogClient";

export const dynamic = "force-dynamic";

export default function HostingPage() {
  const data = getPublicSitePayload();
  return <HostingCatalogClient data={data} />;
}
