import { getTeams } from "@/lib/actions";
import { TeamsClient } from "@/components/teams/TeamsClient";

export const dynamic = "force-dynamic";

export default async function TeamsPage() {
  const teams = await getTeams();
  return <TeamsClient initialTeams={teams} />;
}
