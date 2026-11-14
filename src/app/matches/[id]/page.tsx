import { notFound } from "next/navigation";
import { getMatch } from "@/lib/actions";
import { MatchSummaryClient } from "@/components/matches/MatchSummaryClient";

export const dynamic = "force-dynamic";

export default async function MatchSummaryPage({
  params,
}: {
  params: { id: string };
}) {
  const match = await getMatch(params.id);
  if (!match) notFound();

  return <MatchSummaryClient match={match} />;
}
