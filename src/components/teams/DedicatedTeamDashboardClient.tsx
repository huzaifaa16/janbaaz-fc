"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Shield,
  Trophy,
  Target,
  Flame,
  Crown,
  Users,
  Calendar,
  ArrowRight,
  TrendingUp,
  Award,
  ArrowUpDown,
  MapPin,
} from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import { formatDate } from "@/lib/utils";
import type { DedicatedTeamSlug } from "@/lib/dedicated-teams";

export interface DedicatedPlayerStat {
  id: string;
  name: string;
  dbName: string;
  jerseyNumber: number | null;
  position: string | null;
  roleLabel: string | null;
  matchesPlayed: number;
  matchesFromRecords: number;
  goalsScored: number;
  goalsFromRecords: number;
  goalsPerMatch: number;
  hatTricks: number;
  wins: number;
  draws: number;
  losses: number;
  winRate: number;
  highestScoringMatch: {
    matchId: string;
    date: string;
    opponentName: string;
    opponentShortName: string;
    teamScore: number;
    opponentScore: number;
    goals: number;
  } | null;
  hasHistoricalBase: boolean;
}

export interface DedicatedTeamDashboardData {
  slug: DedicatedTeamSlug;
  tagline: string;
  team: {
    id: string;
    name: string;
    shortName: string;
    color: string;
  };
  stats: {
    totalMatchesPlayed: number;
    scheduledMatchesCount: number;
    wins: number;
    losses: number;
    draws: number;
    goalsScored: number;
    goalsConceded: number;
    goalDifference: number;
    avgGoalsScored: number;
    avgGoalsConceded: number;
    winRatio: number;
  };
  highestScorers: DedicatedPlayerStat[];
  hatTrickKings: DedicatedPlayerStat[];
  players: DedicatedPlayerStat[];
  recentMatches: Array<{
    id: string;
    title: string | null;
    location: string | null;
    date: string;
    seasonName: string | null;
    teamScore: number;
    opponentScore: number;
    opponentName: string;
    opponentShortName: string;
    opponentColor: string;
    isHome: boolean;
    result: "W" | "D" | "L";
  }>;
}

interface DedicatedTeamDashboardClientProps {
  data: DedicatedTeamDashboardData;
}

type SortKey = "goals" | "hatTricks" | "matches" | "winRate";

export function DedicatedTeamDashboardClient({
  data,
}: DedicatedTeamDashboardClientProps) {
  const [sortBy, setSortBy] = useState<SortKey>("goals");

  const { team, stats, highestScorers, hatTrickKings, players, recentMatches } =
    data;

  const highestScorerIds = new Set(highestScorers.map((p) => p.id));
  const hatTrickKingIds = new Set(hatTrickKings.map((p) => p.id));

  const sortedPlayers = [...players].sort((a, b) => {
    if (sortBy === "goals") {
      if (b.goalsScored !== a.goalsScored) return b.goalsScored - a.goalsScored;
      if (b.hatTricks !== a.hatTricks) return b.hatTricks - a.hatTricks;
      return b.goalsPerMatch - a.goalsPerMatch;
    }
    if (sortBy === "hatTricks") {
      if (b.hatTricks !== a.hatTricks) return b.hatTricks - a.hatTricks;
      return b.goalsScored - a.goalsScored;
    }
    if (sortBy === "matches") {
      if (b.matchesPlayed !== a.matchesPlayed)
        return b.matchesPlayed - a.matchesPlayed;
      return b.goalsScored - a.goalsScored;
    }
    if (sortBy === "winRate") {
      if (b.winRate !== a.winRate) return b.winRate - a.winRate;
      return b.wins - a.wins;
    }
    return 0;
  });

  const otherSlug = data.slug === "wasi-xi" ? "sana-xi" : "wasi-xi";
  const otherLabel = data.slug === "wasi-xi" ? "Sana XI" : "Wasi XI";

  return (
    <div className="space-y-8">
      {/* HERO HEADER */}
      <div className="relative overflow-hidden rounded-3xl bg-surface/90 border border-white/[0.08] p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        <div
          className="absolute -top-24 -right-24 h-64 w-64 rounded-full blur-3xl opacity-25 pointer-events-none"
          style={{ backgroundColor: team.color }}
        />
        <div className="absolute -bottom-24 left-1/4 h-56 w-56 rounded-full bg-pitch/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div
              className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl text-2xl font-black text-white shadow-xl border border-white/20"
              style={{ backgroundColor: team.color }}
            >
              {team.shortName}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-4xl font-black text-white font-display tracking-tight">
                  {team.name}
                </h1>
                <span className="rounded-full bg-pitch/15 px-3 py-0.5 text-[11px] font-extrabold text-pitch border border-pitch/30 uppercase tracking-widest font-mono">
                  Team Dashboard
                </span>
              </div>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-300">
                {data.tagline} &bull;{" "}
                <span className="text-white font-semibold">
                  {players.length}
                </span>{" "}
                Dedicated Squad Members &bull;{" "}
                <span className="text-pitch font-semibold">
                  {stats.totalMatchesPlayed}
                </span>{" "}
                Completed Matches
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={`/${otherSlug}`}
              className="inline-flex items-center gap-2 rounded-2xl bg-navy-900/90 border border-white/[0.1] px-4 py-2.5 text-xs font-bold text-slate-200 hover:border-pitch/40 hover:text-white transition-all"
            >
              <Shield className="h-4 w-4 text-pitch" />
              <span>Switch to {otherLabel}</span>
            </Link>
            <Link
              href={`/teams/${team.id}`}
              className="inline-flex items-center gap-2 rounded-2xl bg-surface border border-white/[0.08] px-4 py-2.5 text-xs font-semibold text-slate-300 hover:text-white hover:border-white/20 transition-all"
            >
              <span>Club Profile</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* CLUB PERFORMANCE STAT CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
        <StatCard
          label="Matches Played"
          value={stats.totalMatchesPlayed}
          icon={Calendar}
          subtext={
            stats.scheduledMatchesCount > 0
              ? `${stats.scheduledMatchesCount} scheduled fixture(s)`
              : "Completed fixtures"
          }
          accentColor="cyan"
        />
        <StatCard
          label="Win Ratio"
          value={`${stats.winRatio}%`}
          icon={TrendingUp}
          subtext={`${stats.wins}W • ${stats.draws}D • ${stats.losses}L`}
          accentColor="pitch"
        />
        <StatCard
          label="Goals Scored"
          value={stats.goalsScored}
          icon={Target}
          subtext={`${stats.avgGoalsScored} goals / match`}
          accentColor="amber"
        />
        <StatCard
          label="Goals Conceded"
          value={stats.goalsConceded}
          icon={Shield}
          subtext={`GD: ${stats.goalDifference > 0 ? `+${stats.goalDifference}` : stats.goalDifference} (${stats.avgGoalsConceded} / match)`}
          accentColor="rose"
        />
      </div>

      {/* WIN / DRAW / LOSS BREAKDOWN BAR */}
      <div className="rounded-3xl bg-surface/80 border border-white/[0.08] p-5 sm:p-6 backdrop-blur-xl shadow-xl">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <div className="rounded-2xl bg-navy-900/70 border border-emerald-500/20 p-4 text-center">
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 font-mono">
              Wins
            </div>
            <div className="mt-1 text-2xl sm:text-3xl font-black text-emerald-400 font-display">
              {stats.wins}
            </div>
          </div>
          <div className="rounded-2xl bg-navy-900/70 border border-amber-500/20 p-4 text-center">
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400 font-mono">
              Draws
            </div>
            <div className="mt-1 text-2xl sm:text-3xl font-black text-amber-400 font-display">
              {stats.draws}
            </div>
          </div>
          <div className="rounded-2xl bg-navy-900/70 border border-rose-500/20 p-4 text-center">
            <div className="text-[11px] font-bold uppercase tracking-wider text-rose-400 font-mono">
              Losses
            </div>
            <div className="mt-1 text-2xl sm:text-3xl font-black text-rose-400 font-display">
              {stats.losses}
            </div>
          </div>
          <div className="rounded-2xl bg-navy-900/70 border border-white/[0.08] p-4 text-center">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              Goal Diff
            </div>
            <div
              className={`mt-1 text-2xl sm:text-3xl font-black font-display ${
                stats.goalDifference > 0
                  ? "text-pitch"
                  : stats.goalDifference < 0
                  ? "text-rose-400"
                  : "text-white"
              }`}
            >
              {stats.goalDifference > 0
                ? `+${stats.goalDifference}`
                : stats.goalDifference}
            </div>
          </div>
        </div>
      </div>

      {/* CLUB HONORS: HIGHEST SCORER & HAT-TRICK KING */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {/* Highest Goal Scorer */}
        <div className="relative overflow-hidden rounded-3xl bg-surface/85 border border-pitch/30 p-6 backdrop-blur-xl shadow-2xl">
          <div className="absolute -top-12 -right-12 h-32 w-32 rounded-full bg-pitch/15 blur-2xl pointer-events-none" />
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
            <div className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-pitch" />
              <h2 className="text-sm font-black uppercase tracking-wider text-pitch font-mono">
                Highest Goal Scorer{highestScorers.length > 1 ? "s (Tied)" : ""}
              </h2>
            </div>
            {highestScorers.length > 0 && (
              <span className="rounded-full bg-pitch/15 px-3 py-1 text-xs font-black text-pitch border border-pitch/30 font-mono">
                {highestScorers[0].goalsScored} Goals
              </span>
            )}
          </div>

          {highestScorers.length > 0 ? (
            <div className="mt-4 space-y-3">
              {highestScorers.map((p) => (
                <Link
                  key={p.id}
                  href={`/players/${p.id}`}
                  className="flex items-center justify-between rounded-2xl bg-navy-900/70 border border-white/[0.06] px-4 py-3 hover:border-pitch/40 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-sm font-black text-white font-mono shadow-lg"
                      style={{ backgroundColor: team.color }}
                    >
                      {p.jerseyNumber ? `#${p.jerseyNumber}` : "-"}
                    </div>
                    <div>
                      <div className="text-base font-extrabold text-white group-hover:text-pitch transition-colors">
                        {p.name}
                      </div>
                      <div className="text-xs text-slate-400">
                        {p.matchesPlayed} matches &bull; {p.goalsPerMatch} G/M
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-black text-pitch font-display">
                      {p.goalsScored}
                    </div>
                    <div className="text-[10px] font-bold uppercase text-slate-400 font-mono">
                      Goals
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-xs text-slate-400">
              No goals recorded for {team.name} yet.
            </p>
          )}
        </div>

        {/* Hat-Trick King */}
        <div className="relative overflow-hidden rounded-3xl bg-surface/85 border border-amber-400/30 p-6 backdrop-blur-xl shadow-2xl">
          <div className="absolute -top-12 -right-12 h-32 w-32 rounded-full bg-amber-400/15 blur-2xl pointer-events-none" />
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
            <div className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-amber-400" />
              <h2 className="text-sm font-black uppercase tracking-wider text-amber-400 font-mono">
                Hat-Trick King{hatTrickKings.length > 1 ? "s (Tied)" : ""}
              </h2>
            </div>
            {hatTrickKings.length > 0 && (
              <span className="rounded-full bg-amber-400/15 px-3 py-1 text-xs font-black text-amber-300 border border-amber-400/30 font-mono">
                {hatTrickKings[0].hatTricks} Hat-Trick
                {hatTrickKings[0].hatTricks === 1 ? "" : "s"}
              </span>
            )}
          </div>

          {hatTrickKings.length > 0 ? (
            <div className="mt-4 space-y-3">
              {hatTrickKings.map((p) => (
                <Link
                  key={p.id}
                  href={`/players/${p.id}`}
                  className="flex items-center justify-between rounded-2xl bg-navy-900/70 border border-white/[0.06] px-4 py-3 hover:border-amber-400/40 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-sm font-black text-white font-mono shadow-lg"
                      style={{ backgroundColor: team.color }}
                    >
                      {p.jerseyNumber ? `#${p.jerseyNumber}` : "-"}
                    </div>
                    <div>
                      <div className="text-base font-extrabold text-white group-hover:text-amber-300 transition-colors">
                        {p.name}
                      </div>
                      <div className="text-xs text-slate-400">
                        {p.goalsScored} goals in {p.matchesPlayed} matches
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-black text-amber-400 font-display flex items-center justify-end gap-1">
                      <Flame className="h-4 w-4" />
                      <span>{p.hatTricks}</span>
                    </div>
                    <div className="text-[10px] font-bold uppercase text-slate-400 font-mono">
                      Hat-Tricks
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-xs text-slate-400">
              No hat-tricks recorded for {team.name} yet.
            </p>
          )}
        </div>
      </div>

      {/* DEDICATED PLAYER PERFORMANCE SECTION */}
      <div className="rounded-3xl bg-surface/85 border border-white/[0.08] p-5 sm:p-6 shadow-2xl backdrop-blur-xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
          <div>
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-pitch" />
              <h2 className="text-lg sm:text-xl font-black text-white font-display">
                {team.name} Squad Performance
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Calculated strictly from {team.name} match appearances and non-own-goal strikes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 font-mono mr-1">
              <ArrowUpDown className="h-3.5 w-3.5" />
              <span>Sort:</span>
            </span>
            {(
              [
                { key: "goals", label: "Goals" },
                { key: "hatTricks", label: "Hat-Tricks" },
                { key: "matches", label: "Matches" },
                { key: "winRate", label: "Win %" },
              ] as Array<{ key: SortKey; label: string }>
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setSortBy(opt.key)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                  sortBy === opt.key
                    ? "bg-pitch/20 text-pitch border border-pitch/40"
                    : "bg-navy-900/70 text-slate-400 border border-white/[0.06] hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/[0.08] text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                <th className="py-3 px-3">#</th>
                <th className="py-3 px-3">Player</th>
                <th className="py-3 px-3 text-center">Matches</th>
                <th className="py-3 px-3 text-center">Goals</th>
                <th className="py-3 px-3 text-center">G / M</th>
                <th className="py-3 px-3 text-center">Hat-Tricks</th>
                <th className="py-3 px-3">Best Match</th>
                <th className="py-3 px-3 text-center">W - D - L</th>
                <th className="py-3 px-3 text-right">Win %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05] text-sm">
              {sortedPlayers.map((p, idx) => {
                const isTopScorer = highestScorerIds.has(p.id);
                const isHTKing = hatTrickKingIds.has(p.id);

                return (
                  <tr
                    key={p.id}
                    className={`transition-colors hover:bg-white/[0.03] ${
                      isTopScorer ? "bg-pitch/[0.04]" : ""
                    }`}
                  >
                    <td className="py-3.5 px-3 font-mono text-xs font-bold text-slate-400">
                      {idx + 1}
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-xs text-slate-400 font-bold w-7">
                          {p.jerseyNumber ? `#${p.jerseyNumber}` : "-"}
                        </span>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <Link
                              href={`/players/${p.id}`}
                              className="font-bold text-white hover:text-pitch transition-colors"
                            >
                              {p.name}
                            </Link>
                            {p.roleLabel && (
                              <span className="rounded-lg bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 px-2 py-0.5 text-[10px] font-bold uppercase font-mono">
                                {p.roleLabel}
                              </span>
                            )}
                            {!p.roleLabel && p.position && (
                              <span className="rounded-md bg-navy-900 px-1.5 py-0.5 text-[10px] font-mono font-bold text-slate-400 border border-white/[0.06]">
                                {p.position}
                              </span>
                            )}
                            {isTopScorer && (
                              <span
                                title="Team Highest Goal Scorer"
                                className="inline-flex items-center gap-1 rounded-lg bg-pitch/15 text-pitch border border-pitch/30 px-1.5 py-0.5 text-[10px] font-black uppercase font-mono"
                              >
                                <Crown className="h-3 w-3" />
                                <span>Top</span>
                              </span>
                            )}
                            {isHTKing && (
                              <span
                                title="Team Hat-Trick King"
                                className="inline-flex items-center gap-1 rounded-lg bg-amber-400/15 text-amber-300 border border-amber-400/30 px-1.5 py-0.5 text-[10px] font-black uppercase font-mono"
                              >
                                <Flame className="h-3 w-3" />
                                <span>HT King</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-center font-mono font-semibold text-slate-200">
                      {p.matchesPlayed}
                    </td>
                    <td className="py-3.5 px-3 text-center font-mono font-black text-base text-pitch">
                      {p.goalsScored}
                    </td>
                    <td className="py-3.5 px-3 text-center font-mono font-semibold text-amber-400">
                      {p.goalsPerMatch}
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      {p.hatTricks > 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-xl bg-amber-400/15 text-amber-300 border border-amber-400/30 px-2.5 py-0.5 text-xs font-black font-mono">
                          <Flame className="h-3 w-3 text-amber-400" />
                          <span>{p.hatTricks}</span>
                        </span>
                      ) : (
                        <span className="text-slate-600 font-mono">0</span>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-xs">
                      {p.highestScoringMatch ? (
                        <Link
                          href={`/matches/${p.highestScoringMatch.matchId}`}
                          className="inline-flex flex-col hover:text-pitch transition-colors"
                        >
                          <span className="font-bold text-white">
                            {p.highestScoringMatch.goals} goal
                            {p.highestScoringMatch.goals === 1 ? "" : "s"} vs{" "}
                            {p.highestScoringMatch.opponentShortName} (
                            {p.highestScoringMatch.teamScore}-
                            {p.highestScoringMatch.opponentScore})
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {formatDate(p.highestScoringMatch.date)}
                          </span>
                        </Link>
                      ) : (
                        <span className="text-slate-500">No goals yet</span>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-center font-mono text-xs">
                      <span className="text-emerald-400 font-bold">{p.wins}</span>
                      <span className="text-slate-500 mx-1">-</span>
                      <span className="text-amber-400 font-bold">{p.draws}</span>
                      <span className="text-slate-500 mx-1">-</span>
                      <span className="text-rose-400 font-bold">{p.losses}</span>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono font-bold text-slate-200">
                      {p.matchesFromRecords > 0 ? `${p.winRate}%` : "-"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="grid grid-cols-1 gap-3 md:hidden">
          {sortedPlayers.map((p, idx) => {
            const isTopScorer = highestScorerIds.has(p.id);
            const isHTKing = hatTrickKingIds.has(p.id);

            return (
              <div
                key={p.id}
                className={`rounded-2xl border p-4 space-y-3 ${
                  isTopScorer
                    ? "bg-pitch/[0.05] border-pitch/30"
                    : "bg-navy-900/70 border-white/[0.08]"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-surface text-xs font-mono font-bold text-slate-300 border border-white/10">
                      {idx + 1}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Link
                          href={`/players/${p.id}`}
                          className="font-bold text-white hover:text-pitch"
                        >
                          {p.name}
                        </Link>
                        {p.jerseyNumber && (
                          <span className="text-xs font-mono text-slate-400">
                            #{p.jerseyNumber}
                          </span>
                        )}
                        {p.roleLabel && (
                          <span className="rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 px-1.5 py-0.5 text-[10px] font-bold uppercase font-mono">
                            {p.roleLabel}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        {isTopScorer && (
                          <span className="inline-flex items-center gap-1 rounded bg-pitch/15 text-pitch border border-pitch/30 px-1.5 py-0.5 text-[10px] font-bold font-mono">
                            <Crown className="h-2.5 w-2.5" />
                            <span>Top Scorer</span>
                          </span>
                        )}
                        {isHTKing && (
                          <span className="inline-flex items-center gap-1 rounded bg-amber-400/15 text-amber-300 border border-amber-400/30 px-1.5 py-0.5 text-[10px] font-bold font-mono">
                            <Flame className="h-2.5 w-2.5" />
                            <span>HT King</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-lg font-black text-pitch font-mono">
                      {p.goalsScored} G
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      {p.matchesPlayed} M
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/[0.06] text-center text-xs">
                  <div className="rounded-xl bg-surface/60 p-2">
                    <div className="text-[10px] text-slate-400 uppercase font-mono">
                      Hat-Tricks
                    </div>
                    <div className="font-bold text-amber-400 font-mono mt-0.5">
                      {p.hatTricks}
                    </div>
                  </div>
                  <div className="rounded-xl bg-surface/60 p-2">
                    <div className="text-[10px] text-slate-400 uppercase font-mono">
                      W-D-L
                    </div>
                    <div className="font-bold text-white font-mono mt-0.5">
                      {p.wins}-{p.draws}-{p.losses}
                    </div>
                  </div>
                  <div className="rounded-xl bg-surface/60 p-2">
                    <div className="text-[10px] text-slate-400 uppercase font-mono">
                      Win %
                    </div>
                    <div className="font-bold text-pitch font-mono mt-0.5">
                      {p.matchesFromRecords > 0 ? `${p.winRate}%` : "-"}
                    </div>
                  </div>
                </div>

                <div className="text-xs text-slate-400 flex items-center justify-between">
                  <span>Best Match:</span>
                  {p.highestScoringMatch ? (
                    <Link
                      href={`/matches/${p.highestScoringMatch.matchId}`}
                      className="font-semibold text-white hover:text-pitch"
                    >
                      {p.highestScoringMatch.goals}G vs{" "}
                      {p.highestScoringMatch.opponentShortName} (
                      {formatDate(p.highestScoringMatch.date)})
                    </Link>
                  ) : (
                    <span className="text-slate-500">None yet</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* RECENT COMPLETED MATCHES */}
      <div className="rounded-3xl bg-surface/85 border border-white/[0.08] p-5 sm:p-6 shadow-2xl backdrop-blur-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-pitch" />
            <h2 className="text-lg font-black text-white font-display">
              Recent {team.name} Results
            </h2>
          </div>
          <Link
            href={`/matches?teamId=${team.id}`}
            className="text-xs font-bold text-pitch hover:text-pitch-hover inline-flex items-center gap-1"
          >
            <span>All Matches</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentMatches.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {recentMatches.map((m) => (
              <Link
                key={m.id}
                href={`/matches/${m.id}`}
                className="flex items-center justify-between rounded-2xl bg-navy-900/70 border border-white/[0.06] p-4 hover:border-pitch/40 transition-all group"
              >
                <div className="min-w-0 pr-3">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span>{formatDate(m.date)}</span>
                    {m.seasonName && (
                      <>
                        <span>&bull;</span>
                        <span className="text-amber-300 font-semibold truncate">
                          {m.seasonName}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="mt-1 font-bold text-sm text-white group-hover:text-pitch transition-colors truncate">
                    {team.name} vs {m.opponentName}
                  </div>
                  {m.location && (
                    <div className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                      <MapPin className="h-3 w-3" />
                      <span className="truncate">{m.location}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-lg font-black font-mono text-white">
                    {m.teamScore} - {m.opponentScore}
                  </div>
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-black font-mono ${
                      m.result === "W"
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                        : m.result === "L"
                        ? "bg-rose-500/20 text-rose-400 border border-rose-500/40"
                        : "bg-amber-400/20 text-amber-300 border border-amber-400/40"
                    }`}
                  >
                    {m.result}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 py-4 text-center">
            No completed matches recorded for {team.name} yet.
          </p>
        )}
      </div>
    </div>
  );
}
