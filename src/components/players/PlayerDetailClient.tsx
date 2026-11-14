"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Users,
  Target,
  Trophy,
  Flame,
  ArrowLeft,
  Edit2,
  Trash2,
  Calendar,
  Shield,
  ArrowRight,
} from "lucide-react";
import { PlayerFormModal } from "./PlayerFormModal";
import { deletePlayer } from "@/lib/actions";
import { formatDate } from "@/lib/utils";

interface PlayerDetailClientProps {
  player: any;
}

export function PlayerDetailClient({ player }: PlayerDetailClientProps) {
  const isReadOnly = process.env.NEXT_PUBLIC_APP_READ_ONLY === "true";
  const router = useRouter();
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete ${player.name}?`)) return;

    try {
      setDeleting(true);
      await deletePlayer(player.id);
      router.push("/players");
      router.refresh();
    } catch (err: any) {
      alert(err?.message || "Failed to delete player");
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Back Link */}
      <div>
        <Link
          href="/players"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Players</span>
        </Link>
      </div>

      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-2xl bg-surface border border-surface-border p-6 sm:p-8 shadow-2xl">
        <div
          className="absolute -top-24 -right-24 h-56 w-56 rounded-full blur-3xl opacity-25"
          style={{ backgroundColor: player.team.color }}
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-5">
            <div
              className="h-20 w-20 rounded-2xl flex items-center justify-center font-extrabold text-white shadow-xl text-2xl font-mono shrink-0"
              style={{ backgroundColor: player.team.color }}
            >
              {player.jerseyNumber ? `#${player.jerseyNumber}` : "-"}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display">
                  {player.name}
                </h1>
                <span className="rounded-lg bg-navy-900 px-2 py-0.5 text-xs font-bold text-slate-300 border border-surface-border">
                  {player.position || "PLAYER"}
                </span>
              </div>
              <Link
                href={`/teams/${player.team.id}`}
                className="mt-1 text-xs text-slate-400 hover:text-pitch flex items-center gap-1.5 transition-colors"
              >
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: player.team.color }}
                />
                <span className="font-semibold text-white">{player.team.name}</span>
                <span>&bull; View Club Roster &rarr;</span>
              </Link>
            </div>
          </div>

          {!isReadOnly && <div className="flex items-center gap-2">
            <button
              onClick={() => setEditModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-navy-900 border border-surface-border px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-surface-hover hover:text-white transition-colors"
            >
              <Edit2 className="h-3.5 w-3.5 text-slate-400" />
              <span>Edit Player</span>
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex items-center gap-2 rounded-xl bg-red-500/10 border border-red-500/20 px-3.5 py-2 text-xs font-medium text-red-400 hover:bg-red-500 hover:text-white transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          </div>}
        </div>

        {/* Career Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-surface-border">
          <div className="rounded-xl bg-navy-900/80 p-4 border border-surface-border">
            <div className="flex items-center gap-2 text-xs text-slate-400 uppercase font-semibold">
              <Target className="h-4 w-4 text-pitch" />
              <span>Total Goals</span>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-pitch font-display mt-1.5">
              {player.stats.totalGoals}
            </div>
          </div>

          <div className="rounded-xl bg-navy-900/80 p-4 border border-surface-border">
            <div className="flex items-center gap-2 text-xs text-slate-400 uppercase font-semibold">
              <Trophy className="h-4 w-4 text-blue-400" />
              <span>Matches Played</span>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white font-display mt-1.5">
              {player.stats.matchesPlayed}
            </div>
          </div>

          <div className="rounded-xl bg-navy-900/80 p-4 border border-surface-border">
            <div className="flex items-center gap-2 text-xs text-slate-400 uppercase font-semibold">
              <Calendar className="h-4 w-4 text-amber-400" />
              <span>Goals / Match</span>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-400 font-display mt-1.5">
              {player.stats.goalsPerMatch}
            </div>
          </div>

          <div className="rounded-xl bg-navy-900/80 p-4 border border-surface-border">
            <div className="flex items-center gap-2 text-xs text-slate-400 uppercase font-semibold">
              <Flame className="h-4 w-4 text-amber-500" />
              <span>Hat-Tricks</span>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-500 font-display mt-1.5">
              {player.stats.hatTricks}
            </div>
          </div>
        </div>
      </div>

      {/* Match Involvement Breakdown */}
      <div className="rounded-2xl bg-surface border border-surface-border p-6 shadow-xl">
        <div className="flex items-center justify-between pb-4 border-b border-surface-border">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-slate-400" />
            <h2 className="text-base font-bold text-white">Match Participation & Goal Logs</h2>
          </div>
          <span className="text-xs text-slate-400">
            {player.participations.length} Matches Recorded
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {player.participations.length > 0 ? (
            player.participations.map((part: any) => {
              const m = part.match;
              const playerGoalsInMatch = m.goals || [];
              const goalsCount = playerGoalsInMatch.filter((g: any) => !g.isOwnGoal).length;
              const hasHatTrick = goalsCount >= 3;

              return (
                <Link
                  key={m.id}
                  href={`/matches/${m.id}`}
                  className="flex items-center justify-between p-4 rounded-xl bg-navy-900/60 border border-surface-border hover:border-pitch/40 hover:bg-navy-900 transition-all group"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
                    <span className="text-xs text-slate-400 w-24 shrink-0">
                      {formatDate(m.date)}
                    </span>

                    <div>
                      <div className="text-sm font-bold text-white group-hover:text-pitch transition-colors">
                        {m.homeTeam.name} {m.homeScore} - {m.awayScore} {m.awayTeam.name}
                      </div>

                      {/* Goal Minutes in this match */}
                      {playerGoalsInMatch.length > 0 && (
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-pitch font-semibold">
                            Scored {playerGoalsInMatch.length} goal(s):
                          </span>
                          <div className="flex gap-1.5">
                            {playerGoalsInMatch.map((g: any, i: number) => (
                              <span
                                key={i}
                                className="rounded bg-surface px-1.5 py-0.2 text-[11px] text-slate-300 font-mono border border-surface-border"
                              >
                                {g.minute ? `${g.minute}'` : "Goal"}
                                {g.isOwnGoal && " (OG)"}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {hasHatTrick && (
                      <span className="rounded-lg bg-amber-400/20 text-amber-300 border border-amber-400/30 px-2 py-0.5 text-xs font-bold flex items-center gap-1">
                        <Flame className="h-3.5 w-3.5" />
                        <span>Hat-Trick!</span>
                      </span>
                    )}

                    <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-pitch transition-colors" />
                  </div>
                </Link>
              );
            })
          ) : (
            <div className="py-8 text-center text-xs text-slate-400">
              This player has not participated in any recorded matches yet.
            </div>
          )}
        </div>
      </div>

      {/* Edit Player Modal */}
      {!isReadOnly && <PlayerFormModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        playerToEdit={player}
      />}
    </div>
  );
}
