import { getAccountViewer } from "@/lib/storefront/account-viewer";
import { PageHeader } from "@/components/storefront/account/ui";
import { PointsDashboard } from "@/components/storefront/account/points-dashboard";

export default async function PointsPage() {
  const viewer = await getAccountViewer();
  return (
    <>
      <PageHeader title="MIQAT points" subtitle="1 point for every ৳100 you spend. 1 point = ৳1 off your next order." />
      <PointsDashboard name={viewer.fullName} />
    </>
  );
}
