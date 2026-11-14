import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { getMatch } from "@/lib/actions";
import { MatchForm } from "@/components/matches/MatchForm";

export const dynamic = "force-dynamic";

export default async function EditMatchPage({
  params,
}: {
  params: { id: string };
}) {
  const [match, teams, seasons] = await Promise.all([
    getMatch(params.id),
    prisma.team.findMany({
      include: {
        players: {
          orderBy: [{ jerseyNumber: "asc" }, { name: "asc" }],
        },
      },
      orderBy: { name: "asc" },
    }),
    prisma.season.findMany({
      orderBy: { startDate: "desc" },
    }),
  ]);

  if (!match) notFound();

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display tracking-tight">
          Edit Match Fixture
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-400">
          Modify score, goalscorers, minutes, or fixture details. All derived records update automatically.
        </p>
      </div>

      <MatchForm teams={teams} initialMatch={match} seasons={seasons} />
    </div>
  );
}
