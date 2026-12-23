import { notFound } from "next/navigation";
import { getDedicatedTeamDashboard } from "@/lib/actions";
import { DedicatedTeamDashboardClient } from "@/components/teams/DedicatedTeamDashboardClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Wasi XI — Team Performance Dashboard | JANBAAZ FC",
  description:
    "Dedicated performance analytics, club records, and squad player statistics for Wasi XI.",
};

export default async function WasiXiDashboardPage() {
  const data = await getDedicatedTeamDashboard("wasi-xi");
  if (!data) notFound();

  return <DedicatedTeamDashboardClient data={data} />;
}
