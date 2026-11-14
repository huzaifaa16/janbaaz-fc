import { getTeamStandings, getMatches } from "@/lib/actions";
import { StatisticsClient } from "@/components/statistics/StatisticsClient";

export const dynamic = "force-dynamic";

export default async function StatisticsPage() {
  const [standings, matches] = await Promise.all([
    getTeamStandings(),
    getMatches({ sort: "newest" }),
  ]);

  return <StatisticsClient standings={standings} allMatches={matches as any} />;
}
