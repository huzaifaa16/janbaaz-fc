import { getAnalyticsData } from "@/lib/actions";
import { AnalyticsDashboardClient } from "@/components/analytics/AnalyticsDashboardClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Performance Graphs & Analytics — JANBAAZ FC",
  description:
    "Advanced football performance analytics, player form trajectories, career progression graphs, and squad statistics.",
};

export default async function AnalyticsPage() {
  const data = await getAnalyticsData();
  return <AnalyticsDashboardClient initialData={data} />;
}
