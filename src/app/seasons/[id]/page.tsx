import { notFound } from "next/navigation";
import { getSeasonDashboard } from "@/lib/actions";
import { SeasonDashboardClient } from "@/components/seasons/SeasonDashboardClient";

export const dynamic = "force-dynamic";

export default async function SeasonPage({
  params,
}: {
  params: { id: string };
}) {
  const dashboardData = await getSeasonDashboard(params.id);

  if (!dashboardData) {
    notFound();
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <SeasonDashboardClient data={dashboardData} />
    </div>
  );
}
