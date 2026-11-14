"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  Calendar,
  Trophy,
  Flame,
  Star,
  Users,
  Medal,
  Clock,
  CheckCircle2,
  PlusCircle,
  Edit2,
  Trash2,
  ExternalLink,
  ChevronRight,
  Shield,
  Zap,
  Activity,
  MinusCircle,
  Loader2,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import { deleteSeason, removeMatchFromSeason } from "@/lib/actions";
import { SeasonFormModal } from "./SeasonFormModal";
import { AssignMatchesModal } from "./AssignMatchesModal";

interface SeasonDashboardClientProps {
  data: {
    season: {
      id: string;
      name: string;
      startDate: Date | string;
      endDate: Date | string;
      status: "Upcoming" | "Active" | "Completed";
    };
    overview: {
      totalMatches: number;
      completedMatches: number;
      scheduledMatches: number;
      totalGoals: number;
      avgGoalsPerMatch: number;
    };
    standings: Array<{
      rank: number;
      id: string;
      name: string;
      shortName: string;
      color: string;
      logoUrl: string | null;
      played: number;
      wins: number;
      draws: number;
      losses: number;
      goalsFor: number;
      goalsAgainst: number;
      goalDifference: number;
      points: number;
      winRate: number;
    }>;
    leaderboard: Array<{
      rank: number;
      id: string;
      name: string;
      jerseyNumber: number | null;
      position: string | null;
      teamId: string;
      teamName: string;
      teamColor: string;
      matchesPlayed: number;
      goals: number;
      goalsPerMatch: number;
      hatTricks: number;
      rating: number;
    }>;
    awards: {
      goldenBoot: any;
      mostAppearances: any;
      bestGpm: any;
      mostHatTricks: any;
    };
    records: {
      highestScoringMatch: any;
      biggestMarginMatch: any;
    };
    matches: any[];
  };
}

export function SeasonDashboardClient({ data }: SeasonDashboardClientProps) {
  const isReadOnly = process.env.NEXT_PUBLIC_APP_READ_ONLY === "true";
  const router = useRouter();
  const { season, overview, standings, leaderboard, awards, records, matches } =
    data;

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [unassigningId, setUnassigningId] = useState<string | null>(null);

  const handleDeleteSeason = async () => {
    if (
      !window.confirm(
        `Are you sure you want to delete "${season.name}"? Matches in this season will be safely preserved and unassigned.`
      )
    ) {
      return;
    }

    try {
      setDeleting(true);
      await deleteSeason(season.id);
      router.push("/seasons");
    } catch (err: any) {
      alert(err?.message || "Failed to delete season.");
      setDeleting(false);
    }
  };

  const handleRemoveMatch = async (matchId: string) => {
    if (
      !window.confirm(
        "Remove this match from this season? The match itself will remain in All-Time history."
      )
    ) {
      return;
    }

    try {
      setUnassigningId(matchId);
      await removeMatchFromSeason(matchId);
      router.refresh();
    } catch (err: any) {
      alert(err?.message || "Failed to remove match from season.");
    } finally {
      setUnassigningId(null);
    }
  };

  const isCurrentActive = season.status === "Active";

  return (
    <div className="space-y-8">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
        <Link href="/seasons" className="hover:text-pitch transition-colors">
          Seasons
        </Link>
        <span>/</span>
        <span className="text-white font-bold">{season.name}</span>
      </div>

      {/* Main Header */}
      <div className="rounded-3xl bg-surface/85 border border-white/[0.08] p-6 sm:p-8 shadow-2xl backdrop-blur-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-pitch/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase font-mono tracking-wider ${
                  isCurrentActive
                    ? "bg-pitch/20 text-pitch border border-pitch/40 shadow-glow"
                    : season.status === "Upcoming"
                    ? "bg-amber-400/20 text-amber-300 border border-amber-400/30"
                    : "bg-slate-700/40 text-slate-400 border border-slate-600/40"
                }`}
              >
                {isCurrentActive && <Flame className="h-3.5 w-3.5 animate-pulse" />}
                {season.status === "Upcoming" && <Clock className="h-3.5 w-3.5" />}
                {season.status === "Completed" && <CheckCircle2 className="h-3.5 w-3.5" />}
                <span>{season.status} Season</span>
              </span>

              <span className="text-xs text-slate-400 font-mono flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-pitch" />
                <span>
                  {formatDate(season.startDate)} → {formatDate(season.endDate)} (1 Month)
                </span>
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-display tracking-tight">
              {season.name}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-400">
              Dedicated seasonal leaderboard, league standings, and fixture command center.
            </p>
          </div>

          {/* Action buttons */}
          {!isReadOnly && <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setIsAssignModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-pitch text-navy-950 font-black text-xs sm:text-sm hover:bg-pitch-light transition-all shadow-glow hover:scale-[1.02] active:scale-[0.98]"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Assign Matches</span>
            </button>

            <button
              type="button"
              onClick={() => setIsEditModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl border border-white/10 text-xs sm:text-sm font-bold text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
            >
              <Edit2 className="h-4 w-4" />
              <span>Edit</span>
            </button>

            <button
              type="button"
              onClick={handleDeleteSeason}
              disabled={deleting}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl border border-rose-500/30 text-xs sm:text-sm font-bold text-rose-400 hover:bg-rose-500/10 transition-colors disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
              <span>{deleting ? "Deleting..." : "Delete"}</span>
            </button>
          </div>}
        </div>
      </div>

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <div className="rounded-3xl bg-surface/85 border border-white/[0.08] p-5 shadow-xl backdrop-blur-xl">
          <div className="text-slate-400 text-xs font-bold uppercase font-mono">
            Total Matches
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-black text-white font-display">
            {overview.totalMatches}
          </p>
          <span className="text-[11px] text-slate-500 font-mono">Assigned</span>
        </div>

        <div className="rounded-3xl bg-surface/85 border border-pitch/30 p-5 shadow-xl backdrop-blur-xl">
          <div className="text-pitch text-xs font-bold uppercase font-mono">
            Completed
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-black text-pitch neon-text font-display">
            {overview.completedMatches}
          </p>
          <span className="text-[11px] text-slate-400 font-mono">Ranked fixtures</span>
        </div>

        <div className="rounded-3xl bg-surface/85 border border-white/[0.08] p-5 shadow-xl backdrop-blur-xl">
          <div className="text-amber-400 text-xs font-bold uppercase font-mono">
            Scheduled
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-black text-amber-400 font-display">
            {overview.scheduledMatches}
          </p>
          <span className="text-[11px] text-slate-500 font-mono">Upcoming</span>
        </div>

        <div className="rounded-3xl bg-surface/85 border border-white/[0.08] p-5 shadow-xl backdrop-blur-xl">
          <div className="text-slate-400 text-xs font-bold uppercase font-mono">
            Total Goals
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-black text-white font-display">
            {overview.totalGoals}
          </p>
          <span className="text-[11px] text-slate-500 font-mono">In completed games</span>
        </div>

        <div className="rounded-3xl bg-surface/85 border border-white/[0.08] p-5 shadow-xl backdrop-blur-xl col-span-2 sm:col-span-1">
          <div className="text-slate-400 text-xs font-bold uppercase font-mono">
            Goals / Match
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-black text-pitch font-display">
            {overview.avgGoalsPerMatch}
          </p>
          <span className="text-[11px] text-slate-500 font-mono">Completed average</span>
        </div>
      </div>

      {/* Seasonal Awards & Records */}
      <div className="space-y-4">
        <h2 className="text-lg font-black text-white flex items-center gap-2 font-display">
          <Trophy className="h-5 w-5 text-pitch" />
          <span>Seasonal Honors & Records</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Golden Boot */}
          <div className="rounded-3xl bg-surface/85 border border-pitch/30 p-5 shadow-xl backdrop-blur-xl relative overflow-hidden">
            <div className="flex items-center justify-between text-pitch text-xs font-bold uppercase font-mono mb-2">
              <span>Golden Boot</span>
              <Medal className="h-4 w-4 text-pitch" />
            </div>
            {awards.goldenBoot ? (
              <div>
                <h4 className="text-lg font-black text-white font-display line-clamp-1">
                  {awards.goldenBoot.name}
                </h4>
                <p className="text-xs text-slate-400">{awards.goldenBoot.teamName}</p>
                <div className="mt-3 flex items-baseline gap-1 text-pitch font-black font-display text-2xl">
                  <span>{awards.goldenBoot.goals}</span>
                  <span className="text-xs text-slate-400 font-mono uppercase">Goals</span>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-xs text-slate-500 font-mono">No goals recorded yet</p>
            )}
          </div>

          {/* Most Appearances */}
          <div className="rounded-3xl bg-surface/85 border border-white/[0.08] p-5 shadow-xl backdrop-blur-xl">
            <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase font-mono mb-2">
              <span>Most Appearances</span>
              <Users className="h-4 w-4 text-pitch" />
            </div>
            {awards.mostAppearances ? (
              <div>
                <h4 className="text-lg font-black text-white font-display line-clamp-1">
                  {awards.mostAppearances.name}
                </h4>
                <p className="text-xs text-slate-400">{awards.mostAppearances.teamName}</p>
                <div className="mt-3 flex items-baseline gap-1 text-white font-black font-display text-2xl">
                  <span>{awards.mostAppearances.matchesPlayed}</span>
                  <span className="text-xs text-slate-400 font-mono uppercase">Matches</span>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-xs text-slate-500 font-mono">No appearances yet</p>
            )}
          </div>

          {/* Best Goals Per Match */}
          <div className="rounded-3xl bg-surface/85 border border-white/[0.08] p-5 shadow-xl backdrop-blur-xl">
            <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase font-mono mb-2">
              <span>Best Goals/Match</span>
              <Activity className="h-4 w-4 text-pitch" />
            </div>
            {awards.bestGpm ? (
              <div>
                <h4 className="text-lg font-black text-white font-display line-clamp-1">
                  {awards.bestGpm.name}
                </h4>
                <p className="text-xs text-slate-400">{awards.bestGpm.teamName}</p>
                <div className="mt-3 flex items-baseline gap-1 text-pitch font-black font-display text-2xl">
                  <span>{awards.bestGpm.goalsPerMatch}</span>
                  <span className="text-xs text-slate-400 font-mono uppercase">G/M</span>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-xs text-slate-500 font-mono">No qualifying players</p>
            )}
          </div>

          {/* Most Hat-Tricks */}
          <div className="rounded-3xl bg-surface/85 border border-white/[0.08] p-5 shadow-xl backdrop-blur-xl">
            <div className="flex items-center justify-between text-amber-400 text-xs font-bold uppercase font-mono mb-2">
              <span>Hat-Trick King</span>
              <Flame className="h-4 w-4 text-amber-400" />
            </div>
            {awards.mostHatTricks ? (
              <div>
                <h4 className="text-lg font-black text-white font-display line-clamp-1">
                  {awards.mostHatTricks.name}
                </h4>
                <p className="text-xs text-slate-400">{awards.mostHatTricks.teamName}</p>
                <div className="mt-3 flex items-baseline gap-1 text-amber-400 font-black font-display text-2xl">
                  <span>{awards.mostHatTricks.hatTricks}</span>
                  <span className="text-xs text-slate-400 font-mono uppercase">Hat-Tricks</span>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-xs text-slate-500 font-mono">No hat-tricks recorded</p>
            )}
          </div>
        </div>
      </div>

      {/* Team Standings (League Table) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-white flex items-center gap-2 font-display">
            <Shield className="h-5 w-5 text-pitch" />
            <span>Seasonal Team Standings</span>
          </h2>
          <span className="text-xs text-slate-400 font-mono">
            Standard 3-1-0 Points System
          </span>
        </div>

        <div className="rounded-3xl bg-surface/85 border border-white/[0.08] overflow-hidden shadow-2xl backdrop-blur-xl">
          {standings.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs sm:text-sm">
              No completed matches in this season yet. Completed matches will generate the league table.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/[0.06] bg-navy-950/60 text-[11px] font-black text-slate-400 uppercase font-mono tracking-wider">
                    <th className="py-3 px-4 text-center w-12">Pos</th>
                    <th className="py-3 px-4">Club</th>
                    <th className="py-3 px-3 text-center">P</th>
                    <th className="py-3 px-3 text-center">W</th>
                    <th className="py-3 px-3 text-center">D</th>
                    <th className="py-3 px-3 text-center">L</th>
                    <th className="py-3 px-3 text-center">GF</th>
                    <th className="py-3 px-3 text-center">GA</th>
                    <th className="py-3 px-3 text-center">GD</th>
                    <th className="py-3 px-4 text-center font-bold text-pitch">PTS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04] text-xs sm:text-sm">
                  {standings.map((team, idx) => {
                    const isLeader = idx === 0 && team.points > 0;
                    return (
                      <tr
                        key={team.id}
                        className={`hover:bg-white/[0.02] transition-colors ${
                          isLeader ? "bg-pitch/[0.03]" : ""
                        }`}
                      >
                        <td className="py-3.5 px-4 text-center font-mono font-bold">
                          {isLeader ? (
                            <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-pitch text-navy-950 text-xs font-black shadow-glow">
                              1
                            </span>
                          ) : (
                            <span className="text-slate-400">{team.rank}</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-white">
                          <div className="flex items-center gap-3">
                            <div
                              className="h-7 w-7 rounded-lg flex items-center justify-center font-black text-white text-[11px] shadow-sm shrink-0 border border-white/10"
                              style={{ backgroundColor: team.color || "#00F59B" }}
                            >
                              {team.shortName}
                            </div>
                            <span className="line-clamp-1">{team.name}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-center font-mono font-semibold text-slate-300">
                          {team.played}
                        </td>
                        <td className="py-3.5 px-3 text-center font-mono text-emerald-400 font-semibold">
                          {team.wins}
                        </td>
                        <td className="py-3.5 px-3 text-center font-mono text-slate-400">
                          {team.draws}
                        </td>
                        <td className="py-3.5 px-3 text-center font-mono text-rose-400">
                          {team.losses}
                        </td>
                        <td className="py-3.5 px-3 text-center font-mono text-slate-300">
                          {team.goalsFor}
                        </td>
                        <td className="py-3.5 px-3 text-center font-mono text-slate-400">
                          {team.goalsAgainst}
                        </td>
                        <td className="py-3.5 px-3 text-center font-mono font-semibold">
                          <span
                            className={
                              team.goalDifference > 0
                                ? "text-pitch"
                                : team.goalDifference < 0
                                ? "text-rose-400"
                                : "text-slate-400"
                            }
                          >
                            {team.goalDifference > 0
                              ? `+${team.goalDifference}`
                              : team.goalDifference}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center font-mono font-black text-base text-pitch">
                          {team.points}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Seasonal Player Leaderboard */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-white flex items-center gap-2 font-display">
            <Star className="h-5 w-5 text-pitch" />
            <span>Seasonal Player Leaderboard</span>
          </h2>
          <span className="text-xs text-slate-400 font-mono">
            Appearances & Valid Goals
          </span>
        </div>

        <div className="rounded-3xl bg-surface/85 border border-white/[0.08] overflow-hidden shadow-2xl backdrop-blur-xl">
          {leaderboard.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs sm:text-sm">
              No individual player stats recorded in this season yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/[0.06] bg-navy-950/60 text-[11px] font-black text-slate-400 uppercase font-mono tracking-wider">
                    <th className="py-3 px-4 text-center w-12">#</th>
                    <th className="py-3 px-4">Player</th>
                    <th className="py-3 px-4">Club</th>
                    <th className="py-3 px-3 text-center">Matches</th>
                    <th className="py-3 px-3 text-center text-pitch font-bold">Goals</th>
                    <th className="py-3 px-3 text-center">G / M</th>
                    <th className="py-3 px-3 text-center">Hat-Tricks</th>
                    <th className="py-3 px-4 text-center">Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04] text-xs sm:text-sm">
                  {leaderboard.map((player, idx) => (
                    <tr key={player.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-400">
                        {idx + 1}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-white">
                        <div className="flex items-center gap-2">
                          {player.jerseyNumber && (
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-navy-900 border border-white/10 text-slate-400">
                              #{player.jerseyNumber}
                            </span>
                          )}
                          <span>{player.name}</span>
                          {player.position && (
                            <span className="text-[10px] font-mono text-slate-500 uppercase">
                              ({player.position})
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-300">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: player.teamColor || "#00F59B" }}
                          />
                          <span className="line-clamp-1">{player.teamName}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-center font-mono font-semibold text-slate-300">
                        {player.matchesPlayed}
                      </td>
                      <td className="py-3.5 px-3 text-center font-mono font-black text-pitch text-base">
                        {player.goals}
                      </td>
                      <td className="py-3.5 px-3 text-center font-mono font-semibold text-slate-300">
                        {player.goalsPerMatch}
                      </td>
                      <td className="py-3.5 px-3 text-center font-mono font-semibold text-amber-400">
                        {player.hatTricks > 0 ? player.hatTricks : "-"}
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono font-bold">
                        <span className="px-2.5 py-1 rounded-xl bg-pitch/10 border border-pitch/30 text-pitch">
                          {player.rating}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Season Fixtures & Results List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-white flex items-center gap-2 font-display">
            <CalendarDays className="h-5 w-5 text-pitch" />
            <span>Season Fixtures & Results ({matches.length})</span>
          </h2>
          <button
            type="button"
            onClick={() => setIsAssignModalOpen(true)}
            className="text-xs font-bold text-pitch hover:underline"
          >
            + Assign More Matches
          </button>
        </div>

        {matches.length === 0 ? (
          <div className="rounded-3xl bg-surface/85 border border-white/[0.08] p-8 text-center backdrop-blur-xl space-y-3">
            <p className="text-xs sm:text-sm text-slate-400">
              No matches have been assigned to this season yet.
            </p>
            <button
              type="button"
              onClick={() => setIsAssignModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-pitch text-navy-950 font-black text-xs hover:bg-pitch-light transition-all shadow-glow"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Assign Matches to Season</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {matches.map((m) => (
              <div
                key={m.id}
                className="group rounded-3xl bg-surface/85 border border-white/[0.08] p-4 sm:p-5 hover:border-pitch/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 backdrop-blur-xl"
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    {/* Home Team */}
                    <div className="flex items-center gap-2 justify-end flex-1 min-w-0">
                      <span className="text-sm font-bold text-white truncate text-right">
                        {m.homeTeam.name}
                      </span>
                      <div
                        className="h-8 w-8 rounded-xl flex items-center justify-center font-black text-white text-xs shrink-0 border border-white/10"
                        style={{ backgroundColor: m.homeTeam.color || "#00F59B" }}
                      >
                        {m.homeTeam.shortName || m.homeTeam.name.slice(0, 3)}
                      </div>
                    </div>

                    {/* Score */}
                    <div className="px-3.5 py-1.5 rounded-2xl bg-navy-950 border border-white/10 font-mono font-black text-sm text-pitch flex items-center gap-2 shrink-0">
                      <span>{m.homeScore}</span>
                      <span className="text-slate-600">:</span>
                      <span>{m.awayScore}</span>
                    </div>

                    {/* Away Team */}
                    <div className="flex items-center gap-2 justify-start flex-1 min-w-0">
                      <div
                        className="h-8 w-8 rounded-xl flex items-center justify-center font-black text-white text-xs shrink-0 border border-white/10"
                        style={{ backgroundColor: m.awayTeam.color || "#00F59B" }}
                      >
                        {m.awayTeam.shortName || m.awayTeam.name.slice(0, 3)}
                      </div>
                      <span className="text-sm font-bold text-white truncate">
                        {m.awayTeam.name}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Fixture meta & Actions */}
                <div className="flex items-center justify-between sm:justify-end gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-white/5">
                  <span className="text-xs text-slate-400 font-mono">
                    {formatDate(m.date)}
                  </span>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/matches/${m.id}`}
                      className="p-2 rounded-xl text-slate-400 hover:text-pitch hover:bg-white/5 transition-colors"
                      title="View Match Details"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleRemoveMatch(m.id)}
                      disabled={unassigningId === m.id}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      title="Remove from Season"
                    >
                      {unassigningId === m.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <MinusCircle className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Season Modal */}
      {!isReadOnly && <SeasonFormModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        seasonToEdit={season}
      />}

      {/* Assign Matches Modal */}
      {!isReadOnly && <AssignMatchesModal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        seasonId={season.id}
        seasonName={season.name}
      />}
    </div>
  );
}
