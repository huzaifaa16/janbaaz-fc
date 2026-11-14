import { getPlayers, getTeams } from "@/lib/actions";
import { PlayersClient } from "@/components/players/PlayersClient";

export const dynamic = "force-dynamic";

export default async function PlayersPage() {
  const [players, teams] = await Promise.all([
    getPlayers(),
    getTeams(),
  ]);

  return <PlayersClient initialPlayers={players as any} teams={teams} />;
}
