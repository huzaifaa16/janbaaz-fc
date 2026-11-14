import { notFound } from "next/navigation";
import { getTeam } from "@/lib/actions";
import { TeamDetailClient } from "@/components/teams/TeamDetailClient";

export const dynamic = "force-dynamic";

export default async function TeamDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const team = await getTeam(params.id);
  if (!team) notFound();

  return <TeamDetailClient team={team} />;
}
