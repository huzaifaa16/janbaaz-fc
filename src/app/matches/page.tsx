import { getMatches, getTeams } from "@/lib/actions";
import { MatchHistoryClient } from "@/components/matches/MatchHistoryClient";

export const dynamic = "force-dynamic";

export default async function MatchesPage() {
  const [matches, teams] = await Promise.all([
    getMatches(),
    getTeams(),
  ]);

  return <MatchHistoryClient initialMatches={matches as any} teams={teams} />;
}
