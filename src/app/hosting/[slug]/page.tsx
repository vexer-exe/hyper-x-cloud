import { notFound } from "next/navigation";
import { getHostingServiceBySlug, getPublicSitePayload, listHostingPlans } from "@/lib/db";
import { ServiceDetailClient } from "@/components/ServiceDetailClient";

export const dynamic = "force-dynamic";

export default async function HostingServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = getHostingServiceBySlug(slug);
  if (!service) {
    notFound();
  }
  const data = getPublicSitePayload();
  const plans = listHostingPlans(service.id, false);
  return <ServiceDetailClient data={data} service={service} plans={plans} />;
}
