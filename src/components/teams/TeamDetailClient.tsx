"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Shield,
  Users,
  Trophy,
  Plus,
  Edit2,
  Trash2,
  ArrowLeft,
  Calendar,
  Target,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import { TeamFormModal } from "./TeamFormModal";
import { PlayerFormModal } from "@/components/players/PlayerFormModal";
import { deleteTeam } from "@/lib/actions";
import { formatDate } from "@/lib/utils";

interface TeamDetailClientProps {
  team: any;
}

export function TeamDetailClient({ team }: TeamDetailClientProps) {
  const isReadOnly = process.env.NEXT_PUBLIC_APP_READ_ONLY === "true";
  const router = useRouter();
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [playerModalOpen, setPlayerModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (
      !confirm(
        `Are you sure you want to delete ${team.name}? This will remove all associated players and matches.`
      )
    ) {
      return;
    }

    try {
      setDeleting(true);
      await deleteTeam(team.id);
      router.push("/teams");
      router.refresh();
    } catch (err: any) {
      alert(err?.message || "Failed to delete team");
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Back button */}
      <div>
        <Link
          href="/teams"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Teams</span>
        </Link>
      </div>

      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-surface border border-surface-border p-6 sm:p-8 shadow-2xl">
        <div
          className="absolute -top-24 -right-24 h-56 w-56 rounded-full blur-3xl opacity-30"
          style={{ backgroundColor: team.color }}
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-5">
            <div
              className="h-20 w-20 rounded-2xl flex items-center justify-center font-extrabold text-white shadow-xl text-2xl shrink-0"
              style={{ backgroundColor: team.color }}
            >
              {team.shortName || team.name.slice(0, 3).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display">
                  {team.name}
                </h1>
                <span className="rounded-lg bg-navy-900 px-2 py-0.5 text-xs font-mono font-bold text-slate-300 border border-surface-border">
                  {team.shortName || "FC"}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Registered Club &bull; {team.players.length} Squad Members &bull;{" "}
                {team.stats.played} Matches Recorded
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isReadOnly && <>
            <button
              onClick={() => setEditModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-navy-900 border border-surface-border px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-surface-hover hover:text-white transition-colors"
            >
              <Edit2 className="h-3.5 w-3.5 text-slate-400" />
              <span>Edit Club</span>
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex items-center gap-2 rounded-xl bg-red-500/10 border border-red-500/20 px-3.5 py-2 text-xs font-medium text-red-400 hover:bg-red-500 hover:text-white transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
            </>}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 mt-8 pt-6 border-t border-surface-border">
          <div className="rounded-xl bg-navy-900/80 p-3.5 border border-surface-border">
            <div className="text-[11px] font-semibold text-slate-400 uppercase">Played</div>
            <div className="text-xl font-bold text-white font-display mt-1">
              {team.stats.played}
            </div>
          </div>

          <div className="rounded-xl bg-navy-900/80 p-3.5 border border-surface-border">
            <div className="text-[11px] font-semibold text-pitch uppercase">Wins</div>
            <div className="text-xl font-bold text-pitch font-display mt-1">
              {team.stats.wins}
            </div>
          </div>

          <div className="rounded-xl bg-navy-900/80 p-3.5 border border-surface-border">
            <div className="text-[11px] font-semibold text-amber-400 uppercase">Draws</div>
            <div className="text-xl font-bold text-amber-400 font-display mt-1">
              {team.stats.draws}
            </div>
          </div>

          <div className="rounded-xl bg-navy-900/80 p-3.5 border border-surface-border">
            <div className="text-[11px] font-semibold text-red-400 uppercase">Losses</div>
            <div className="text-xl font-bold text-red-400 font-display mt-1">
              {team.stats.losses}
            </div>
          </div>

          <div className="rounded-xl bg-navy-900/80 p-3.5 border border-surface-border">
            <div className="text-[11px] font-semibold text-slate-400 uppercase">GF / GA</div>
            <div className="text-xl font-bold text-white font-display mt-1">
              {team.stats.goalsFor} : {team.stats.goalsAgainst}
            </div>
          </div>

          <div className="rounded-xl bg-navy-900/80 p-3.5 border border-surface-border">
            <div className="text-[11px] font-semibold text-slate-400 uppercase">Goal Diff</div>
            <div
              className={`text-xl font-bold font-display mt-1 ${
                team.stats.goalDifference > 0
                  ? "text-pitch"
                  : team.stats.goalDifference < 0
                  ? "text-red-400"
                  : "text-slate-300"
              }`}
            >
              {team.stats.goalDifference > 0 ? `+${team.stats.goalDifference}` : team.stats.goalDifference}
            </div>
          </div>

          <div className="rounded-xl bg-navy-900/80 p-3.5 border border-surface-border">
            <div className="text-[11px] font-semibold text-slate-400 uppercase">Win Rate</div>
            <div className="text-xl font-bold text-pitch font-display mt-1">
              {team.stats.winRate}%
            </div>
          </div>
        </div>
      </div>

      {/* 2 Column Section: Squad List and Match History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Squad Members */}
        <div className="lg:col-span-6 rounded-2xl bg-surface border border-surface-border p-6 shadow-xl">
          <div className="flex items-center justify-between pb-4 border-b border-surface-border">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-pitch" />
              <h2 className="text-base font-bold text-white">Registered Squad</h2>
              <span className="rounded-full bg-navy-900 px-2 py-0.5 text-xs text-slate-400 border border-surface-border">
                {team.players.length}
              </span>
            </div>

            {!isReadOnly && <button
              onClick={() => setPlayerModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-pitch px-3 py-1.5 text-xs font-semibold text-white shadow-md shadow-pitch/20 hover:bg-pitch-hover transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Player</span>
            </button>}
          </div>

          <div className="mt-4 space-y-2.5">
            {team.players.length > 0 ? (
              team.players.map((p: any) => (
                <Link
                  key={p.id}
                  href={`/players/${p.id}`}
                  className="flex items-center justify-between p-3 rounded-xl bg-navy-900/60 border border-surface-border hover:border-pitch/40 hover:bg-navy-900 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface text-xs font-mono font-bold text-pitch border border-surface-border">
                      {p.jerseyNumber ? `#${p.jerseyNumber}` : "-"}
                    </span>
                    <div>
                      <div className="text-sm font-bold text-white group-hover:text-pitch transition-colors">
                        {p.name}
                      </div>
                      <div className="text-xs text-slate-400">
                        {p.position || "Player"}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-xs font-bold text-white">
                        {p._count.goalsScored} goals
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-pitch transition-colors" />
                  </div>
                </Link>
              ))
            ) : (
              <div className="py-8 text-center text-xs text-slate-400">
                No players registered yet for {team.name}. Click &quot;Add Player&quot; to build the squad.
              </div>
            )}
          </div>
        </div>

        {/* Team Match History */}
        <div className="lg:col-span-6 rounded-2xl bg-surface border border-surface-border p-6 shadow-xl">
          <div className="flex items-center justify-between pb-4 border-b border-surface-border">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-amber-400" />
              <h2 className="text-base font-bold text-white">Match History</h2>
              <span className="rounded-full bg-navy-900 px-2 py-0.5 text-xs text-slate-400 border border-surface-border">
                {team.allMatches.length}
              </span>
            </div>

            {!isReadOnly && <Link
              href="/matches/new"
              className="text-xs font-semibold text-pitch hover:underline flex items-center gap-1"
            >
              <span>+ Record Match</span>
            </Link>}
          </div>

          <div className="mt-4 space-y-3">
            {team.allMatches.length > 0 ? (
              team.allMatches.map((m: any) => {
                const isHome = m.homeTeamId === team.id;
                const teamScore = isHome ? m.homeScore : m.awayScore;
                const oppScore = isHome ? m.awayScore : m.homeScore;
                const oppTeam = isHome ? m.awayTeam : m.homeTeam;
                const outcome =
                  teamScore > oppScore ? "WIN" : teamScore === oppScore ? "DRAW" : "LOSS";

                const outcomeClass =
                  outcome === "WIN"
                    ? "bg-pitch/20 text-pitch border-pitch/30"
                    : outcome === "DRAW"
                    ? "bg-amber-400/20 text-amber-300 border-amber-400/30"
                    : "bg-red-500/20 text-red-400 border-red-500/30";

                return (
                  <Link
                    key={m.id}
                    href={`/matches/${m.id}`}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-navy-900/60 border border-surface-border hover:border-surface-borderLight transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold border ${outcomeClass}`}
                      >
                        {outcome}
                      </span>
                      <div>
                        <div className="text-xs text-slate-400">
                          {formatDate(m.date)} &bull; vs {oppTeam.name}
                        </div>
                        <div className="text-sm font-semibold text-white mt-0.5">
                          {m.homeTeam.name} {m.homeScore} - {m.awayScore} {m.awayTeam.name}
                        </div>
                      </div>
                    </div>

                    <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-pitch transition-colors" />
                  </Link>
                );
              })
            ) : (
              <div className="py-8 text-center text-xs text-slate-400">
                No recorded matches for this club yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Team Modal */}
      {!isReadOnly && <TeamFormModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        teamToEdit={team}
      />}

      {/* Add Player to this Team Modal */}
      {!isReadOnly && <PlayerFormModal
        isOpen={playerModalOpen}
        onClose={() => setPlayerModalOpen(false)}
        preselectedTeamId={team.id}
      />}
    </div>
  );
}
