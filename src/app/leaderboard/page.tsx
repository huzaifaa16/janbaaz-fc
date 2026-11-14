import { getLeaderboard } from "@/lib/actions";
import { LeaderboardClient } from "@/components/leaderboard/LeaderboardClient";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
  const players = await getLeaderboard();
  return <LeaderboardClient initialPlayers={players as any} />;
}
