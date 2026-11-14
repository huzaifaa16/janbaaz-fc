"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Trophy,
  Flame,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Minus,
  Crown,
  Medal,
  Award,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";

interface LeaderboardItem {
  id: string;
  rank: number;
  name: string;
  teamId: string;
  teamName: string;
  teamColor: string;
  teamShortName: string;
  jerseyNumber: number | null;
  position: string | null;
  totalGoals: number;
  matchesPlayed: number;
  goalsPerMatch: number;
  hatTricks: number;
  previousTotalGoals: number;
  previousMatchesPlayed: number;
  previousGoalsPerMatch: number;
  previousHatTricks: number;
}

export function LeaderboardClient({
  initialPlayers,
}: {
  initialPlayers: LeaderboardItem[];
}) {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"goals" | "ratio" | "hattricks">("goals");

  // Calculate rating using the highest GPM among all goal scorers
  const highestGPM = Math.max(
    0,
    ...initialPlayers
      .filter((p) => p.totalGoals > 0)
      .map((p) => p.goalsPerMatch)
  );

  // Filter
  const filtered = initialPlayers.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.teamName.toLowerCase().includes(search.toLowerCase())
  );

  // Sort
  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "goals") {
      if (b.totalGoals !== a.totalGoals) return b.totalGoals - a.totalGoals;
      return b.goalsPerMatch - a.goalsPerMatch;
    }
    if (sortBy === "ratio") {
      if (b.goalsPerMatch !== a.goalsPerMatch) return b.goalsPerMatch - a.goalsPerMatch;
      return b.totalGoals - a.totalGoals;
    }
    if (sortBy === "hattricks") {
      if (b.hatTricks !== a.hatTricks) return b.hatTricks - a.hatTricks;
      return b.totalGoals - a.totalGoals;
    }
    return 0;
  });

  // Calculate rank movement using the full leaderboard
  const currentFullSorted = [...initialPlayers].sort((a, b) => {
    if (sortBy === "goals") {
      if (b.totalGoals !== a.totalGoals) return b.totalGoals - a.totalGoals;
      return b.goalsPerMatch - a.goalsPerMatch;
    }
    if (sortBy === "ratio") {
      if (b.goalsPerMatch !== a.goalsPerMatch) return b.goalsPerMatch - a.goalsPerMatch;
      return b.totalGoals - a.totalGoals;
    }
    if (sortBy === "hattricks") {
      if (b.hatTricks !== a.hatTricks) return b.hatTricks - a.hatTricks;
      return b.totalGoals - a.totalGoals;
    }
    return 0;
  });

  const previousFullSorted = [...initialPlayers].sort((a, b) => {
    if (sortBy === "goals") {
      if (b.previousTotalGoals !== a.previousTotalGoals) return b.previousTotalGoals - a.previousTotalGoals;
      return b.previousGoalsPerMatch - a.previousGoalsPerMatch;
    }
    if (sortBy === "ratio") {
      if (b.previousGoalsPerMatch !== a.previousGoalsPerMatch) return b.previousGoalsPerMatch - a.previousGoalsPerMatch;
      return b.previousTotalGoals - a.previousTotalGoals;
    }
    if (sortBy === "hattricks") {
      if (b.previousHatTricks !== a.previousHatTricks) return b.previousHatTricks - a.previousHatTricks;
      return b.previousTotalGoals - a.previousTotalGoals;
    }
    return 0;
  });

  const currentRanks = new Map(currentFullSorted.map((p, index) => [p.id, index + 1]));
  const previousRanks = new Map(previousFullSorted.map((p, index) => [p.id, index + 1]));

  const top1 = sorted[0];
  const top2 = sorted[1];
  const top3 = sorted[2];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-amber-400" />
          <h1 className="text-2xl sm:text-3xl font-black text-white font-display tracking-tight">
            Golden Boot Leaderboard
          </h1>
        </div>
        <p className="mt-1 text-xs sm:text-sm text-slate-400">
          Official goalscorers ranked dynamically across all saved matches.
        </p>
      </div>

      {/* TOP 3 PODIUM */}
      {sorted.length >= 3 && sorted[0].totalGoals > 0 && (
        <div className="relative overflow-hidden rounded-3xl bg-surface/90 border border-white/[0.08] p-6 sm:p-10 shadow-2xl backdrop-blur-xl">
          <div className="text-center mb-8">
            <span className="rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/40 px-4 py-1.5 text-xs font-black uppercase tracking-widest inline-flex items-center gap-1.5 shadow-glowAmber font-mono">
              <Crown className="h-4 w-4" />
              <span>Top Goalscorers Podium</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 items-end gap-6 max-w-2xl mx-auto">
            {/* 2nd Place (Silver) */}
            {top2 && (
              <Link
                href={`/players/${top2.id}`}
                className="group flex flex-col items-center order-2 sm:order-1 transition-transform hover:-translate-y-1.5"
              >
                <div className="relative mb-3">
                  <div
                    className="h-16 w-16 rounded-2xl flex items-center justify-center font-black text-white shadow-xl text-lg font-mono border-2 border-slate-300"
                    style={{ backgroundColor: top2.teamColor }}
                  >
                    #{top2.jerseyNumber || "-"}
                  </div>
                  <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 flex h-6 w-6 items-center justify-center rounded-full bg-slate-300 text-navy-950 font-black text-xs shadow-md">
                    2
                  </span>
                </div>
                <div className="text-center mt-2">
                  <div className="text-sm font-bold text-white group-hover:text-pitch transition-colors">
                    {top2.name}
                  </div>
                  <div className="text-xs text-slate-400">{top2.teamName}</div>
                </div>
                {/* Podium Stand */}
                <div className="w-full mt-4 rounded-2xl bg-slate-400/10 border border-slate-400/20 p-4 text-center">
                  <div className="text-2xl font-black text-slate-200 font-display">
                    {top2.totalGoals}{" "}
                    <span className="text-xs font-normal text-slate-400">Goals</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5 font-mono">
                    {top2.goalsPerMatch} / match
                  </div>
                </div>
              </Link>
            )}

            {/* 1st Place (Gold - Elevated) */}
            {top1 && (
              <Link
                href={`/players/${top1.id}`}
                className="group flex flex-col items-center order-1 sm:order-2 transition-transform hover:-translate-y-2"
              >
                <div className="relative mb-3">
                  <Crown className="h-8 w-8 text-amber-400 absolute -top-8 left-1/2 -translate-x-1/2 animate-bounce" />
                  <div
                    className="h-20 w-20 rounded-3xl flex items-center justify-center font-black text-white shadow-2xl text-xl font-mono border-2 border-amber-400 ring-4 ring-amber-400/25"
                    style={{ backgroundColor: top1.teamColor }}
                  >
                    #{top1.jerseyNumber || "-"}
                  </div>
                  <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-amber-400 text-navy-950 font-black text-sm shadow-md">
                    1
                  </span>
                </div>
                <div className="text-center mt-2">
                  <div className="text-base font-black text-white group-hover:text-pitch transition-colors">
                    {top1.name}
                  </div>
                  <div className="text-xs text-slate-400">{top1.teamName}</div>
                </div>
                {/* Podium Stand */}
                <div className="w-full mt-4 rounded-3xl bg-amber-400/20 border-2 border-amber-400/50 p-5 text-center shadow-glowAmber">
                  <div className="text-3xl font-black text-amber-300 font-display">
                    {top1.totalGoals}{" "}
                    <span className="text-xs font-normal text-slate-400">Goals</span>
                  </div>
                  <div className="text-xs text-amber-200/90 mt-0.5 font-mono font-semibold">
                    {top1.goalsPerMatch} / match &bull; {top1.hatTricks} Hat-Tricks
                  </div>
                </div>
              </Link>
            )}

            {/* 3rd Place (Bronze) */}
            {top3 && (
              <Link
                href={`/players/${top3.id}`}
                className="group flex flex-col items-center order-3 sm:order-3 transition-transform hover:-translate-y-1.5"
              >
                <div className="relative mb-3">
                  <div
                    className="h-16 w-16 rounded-2xl flex items-center justify-center font-black text-white shadow-xl text-lg font-mono border-2 border-amber-600"
                    style={{ backgroundColor: top3.teamColor }}
                  >
                    #{top3.jerseyNumber || "-"}
                  </div>
                  <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 flex h-6 w-6 items-center justify-center rounded-full bg-amber-600 text-white font-black text-xs shadow-md">
                    3
                  </span>
                </div>
                <div className="text-center mt-2">
                  <div className="text-sm font-bold text-white group-hover:text-pitch transition-colors">
                    {top3.name}
                  </div>
                  <div className="text-xs text-slate-400">{top3.teamName}</div>
                </div>
                {/* Podium Stand */}
                <div className="w-full mt-4 rounded-2xl bg-amber-600/10 border border-amber-600/30 p-4 text-center">
                  <div className="text-2xl font-black text-amber-500 font-display">
                    {top3.totalGoals}{" "}
                    <span className="text-xs font-normal text-slate-400">Goals</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5 font-mono">
                    {top3.goalsPerMatch} / match
                  </div>
                </div>
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Table Filters & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search player or club..."
            className="w-full rounded-2xl bg-surface border border-white/[0.08] pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none focus:border-pitch transition-colors"
          />
        </div>

        {/* Sort Selectors */}
        <div className="inline-flex rounded-2xl bg-surface p-1 border border-white/[0.08] self-start sm:self-auto">
          <button
            onClick={() => setSortBy("goals")}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all ${
              sortBy === "goals"
                ? "bg-pitch text-navy-950 shadow-glow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Total Goals
          </button>
          <button
            onClick={() => setSortBy("ratio")}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all ${
              sortBy === "ratio"
                ? "bg-pitch text-navy-950 shadow-glow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Goals / Match
          </button>
          <button
            onClick={() => setSortBy("hattricks")}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all ${
              sortBy === "hattricks"
                ? "bg-pitch text-navy-950 shadow-glow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Hat-Tricks
          </button>
        </div>
      </div>

      {/* FULL LEADERBOARD TABLE */}
      {sorted.length > 0 ? (
        <div className="overflow-x-auto rounded-3xl bg-surface/85 border border-white/[0.08] shadow-2xl backdrop-blur-xl">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-navy-950/80 text-[11px] font-black text-slate-400 uppercase tracking-wider border-b border-white/[0.06] font-mono">
              <tr>
                <th className="py-4 px-4 sm:px-6 w-16 text-center">Rank</th>
                <th className="py-4 px-4">Player</th>
                <th className="py-4 px-4">Team</th>
                <th className="py-4 px-4 text-center">Matches</th>
                <th className="py-4 px-4 text-center">Goals</th>
                <th className="py-4 px-4 text-center">Goals/Match</th>
                <th className="py-4 px-4 text-center">Rating</th>
                <th className="py-4 px-4 text-center">Hat-Tricks</th>
                <th className="py-4 px-4 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {sorted.map((p, index) => {
                const currentRank = currentRanks.get(p.id) ?? index + 1;
                const previousRank = previousRanks.get(p.id) ?? currentRank;
                const movement = previousRank - currentRank;

                const rankBadgeClass =
                  index === 0
                    ? "bg-amber-400/20 text-amber-300 border-amber-400/50 shadow-glowAmber"
                    : index === 1
                    ? "bg-slate-300/20 text-slate-200 border-slate-300/40"
                    : index === 2
                    ? "bg-amber-700/20 text-amber-400 border-amber-700/40"
                    : "bg-navy-950 text-slate-400 border-white/[0.08]";

                return (
                  <tr
                    key={p.id}
                    className="hover:bg-navy-950/60 transition-colors group"
                  >
                    <td className="py-4 px-4 sm:px-6 text-center">
                      <span
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-xl text-xs font-black border ${rankBadgeClass}`}
                      >
                        {currentRank}
                      </span>
                      <span
                        title={
                          movement > 0
                            ? `Moved up ${movement} places`
                            : movement < 0
                            ? `Moved down ${Math.abs(movement)} places`
                            : "No rank change"
                        }
                        className={`ml-2 inline-flex items-center justify-center ${
                          movement > 0
                            ? "text-green-400"
                            : movement < 0
                            ? "text-red-400"
                            : "text-slate-500"
                        }`}
                      >
                        {movement > 0 ? (
                          <ArrowUp className="h-4 w-4" />
                        ) : movement < 0 ? (
                          <ArrowDown className="h-4 w-4" />
                        ) : (
                          <Minus className="h-4 w-4" />
                        )}
                      </span>
                    </td>

                    <td className="py-4 px-4 font-bold text-white">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-xs text-slate-400 font-bold">
                          {p.jerseyNumber ? `#${p.jerseyNumber}` : "-"}
                        </span>
                        <Link
                          href={`/players/${p.id}`}
                          className="hover:text-pitch transition-colors font-bold"
                        >
                          {p.name}
                        </Link>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: p.teamColor }}
                        />
                        <span className="text-slate-300 font-semibold">{p.teamName}</span>
                      </div>
                    </td>

                    <td className="py-4 px-4 text-center text-slate-300 font-mono font-semibold">
                      {p.matchesPlayed}
                    </td>

                    <td className="py-4 px-4 text-center font-black text-pitch font-mono text-base">
                      {p.totalGoals}
                    </td>

                    <td className="py-4 px-4 text-center text-amber-400 font-mono font-semibold">
                      {p.goalsPerMatch}
                    </td>

                    <td className="py-4 px-4 text-center font-black text-pitch font-mono">
                      {p.totalGoals > 0 && highestGPM > 0
                        ? ((p.goalsPerMatch / highestGPM) * 10).toFixed(1)
                        : "-"}
                    </td>

                    <td className="py-4 px-4 text-center">
                      {p.hatTricks > 0 ? (
                        <span className="rounded-xl bg-amber-400/20 text-amber-300 px-2.5 py-1 text-xs font-black border border-amber-400/40 inline-flex items-center gap-1 shadow-glowAmber">
                          <Flame className="h-3 w-3 text-amber-400" />
                          <span>{p.hatTricks}</span>
                        </span>
                      ) : (
                        <span className="text-slate-600">-</span>
                      )}
                    </td>

                    <td className="py-4 px-4 text-right">
                      <Link
                        href={`/players/${p.id}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-pitch hover:text-pitch-hover transition-colors group"
                      >
                        <span>View</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          icon={Trophy}
          title="No Goal Scorers Yet"
          description="Leaderboard updates automatically as matches and goals are recorded."
          actionLabel="Record Match"
          actionHref="/matches/new"
        />
      )}
    </div>
  );
}
