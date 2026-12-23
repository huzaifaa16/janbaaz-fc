import { notFound } from "next/navigation";
import { getDedicatedTeamDashboard } from "@/lib/actions";
import { DedicatedTeamDashboardClient } from "@/components/teams/DedicatedTeamDashboardClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Sana XI — Team Performance Dashboard | JANBAAZ FC",
  description:
    "Dedicated performance analytics, club records, and squad player statistics for Sana XI.",
};

export default async function SanaXiDashboardPage() {
  const data = await getDedicatedTeamDashboard("sana-xi");
  if (!data) notFound();

  return <DedicatedTeamDashboardClient data={data} />;
}
