import prisma from "@/lib/prisma";
import { MatchForm } from "@/components/matches/MatchForm";
import { EmptyState } from "@/components/ui/EmptyState";
import { Shield } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function NewMatchPage() {
  const [teams, seasons] = await Promise.all([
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

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display tracking-tight">
          Create New Match
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-400">
          Record fixtures, minutes, own goals, and auto-calculate final scores.
        </p>
      </div>

      {teams.length < 2 ? (
        <EmptyState
          icon={Shield}
          title="At least 2 Teams Required"
          description="You need at least two registered football clubs to record a match. Create your teams or load the demo league from Settings."
          actionLabel="Go to Teams"
          actionHref="/teams"
        />
      ) : (
        <MatchForm teams={teams} seasons={seasons} />
      )}
    </div>
  );
}
