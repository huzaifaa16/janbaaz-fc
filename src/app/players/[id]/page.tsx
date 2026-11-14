import { notFound } from "next/navigation";
import { getPlayer } from "@/lib/actions";
import { PlayerDetailClient } from "@/components/players/PlayerDetailClient";

export const dynamic = "force-dynamic";

export default async function PlayerDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const player = await getPlayer(params.id);
  if (!player) notFound();

  return <PlayerDetailClient player={player} />;
}
