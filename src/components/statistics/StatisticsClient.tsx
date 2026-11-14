"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Swords,
  Shield,
  Trophy,
  ArrowRight,
  TrendingUp,
  Flame,
  Zap,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

interface StandingTeam {
  id: string;
  rank: number;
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
  form: Array<"W" | "D" | "L">;
}

interface MatchItem {
  id: string;
  title: string | null;
  location: string | null;
  date: Date | string;
  homeScore: number;
  awayScore: number;
  homeTeamId: string;
  awayTeamId: string;
  homeTeam: { id: string; name: string; shortName: string | null; color: string };
  awayTeam: { id: string; name: string; shortName: string | null; color: string };
  goals: any[];
}

export function StatisticsClient({
  standings,
  allMatches,
}: {
  standings: StandingTeam[];
  allMatches: MatchItem[];
}) {
  const [teamAId, setTeamAId] = useState<string>(
    standings.length > 0 ? standings[0].id : ""
  );
  const [teamBId, setTeamBId] = useState<string>(
    standings.length > 1 ? standings[1].id : ""
  );

  const teamA = standings.find((t) => t.id === teamAId);
  const teamB = standings.find((t) => t.id === teamBId);

  // Compute Head-to-Head matches between Team A and Team B
  const h2hMatches = allMatches.filter(
    (m) =>
      (m.homeTeamId === teamAId && m.awayTeamId === teamBId) ||
      (m.homeTeamId === teamBId && m.awayTeamId === teamAId)
  );

  let teamAWins = 0;
  let teamBWins = 0;
  let draws = 0;
  let teamAGoals = 0;
  let teamBGoals = 0;

  for (const m of h2hMatches) {
    const isAHome = m.homeTeamId === teamAId;
    const aScore = isAHome ? m.homeScore : m.awayScore;
    const bScore = isAHome ? m.awayScore : m.homeScore;

    teamAGoals += aScore;
    teamBGoals += bScore;

    if (aScore > bScore) teamAWins++;
    else if (bScore > aScore) teamBWins++;
    else draws++;
  }

  return (
    <div className="space-y-10">
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-pitch" />
          <h1 className="text-2xl sm:text-3xl font-black text-white font-display tracking-tight">
            League Table & Head-to-Head
          </h1>
        </div>
        <p className="mt-1 text-xs sm:text-sm text-slate-400">
          Official club standings, goal difference metrics, and direct rivalry statistics.
        </p>
      </div>

      {/* 1. STANDINGS TABLE */}
      <div className="rounded-3xl bg-surface/85 border border-white/[0.08] p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-400" />
            <h2 className="text-base font-black text-white font-display">
              Championship Standings
            </h2>
          </div>
          <span className="text-xs font-mono font-bold text-pitch bg-pitch/10 px-2 py-0.5 rounded-full border border-pitch/20">
            {standings.length} Clubs
          </span>
        </div>

        {standings.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-navy-950/80 text-[11px] font-black text-slate-400 uppercase tracking-wider border-b border-white/[0.06] font-mono">
                <tr>
                  <th className="py-3.5 px-3 w-12 text-center">#</th>
                  <th className="py-3.5 px-3">Team</th>
                  <th className="py-3.5 px-3 text-center">P</th>
                  <th className="py-3.5 px-3 text-center">W</th>
                  <th className="py-3.5 px-3 text-center">D</th>
                  <th className="py-3.5 px-3 text-center">L</th>
                  <th className="py-3.5 px-3 text-center">GF</th>
                  <th className="py-3.5 px-3 text-center">GA</th>
                  <th className="py-3.5 px-3 text-center">GD</th>
                  <th className="py-3.5 px-3 text-center font-bold text-white">PTS</th>
                  <th className="py-3.5 px-3 text-center">Win%</th>
                  <th className="py-3.5 px-3 text-center">Form (Last 5)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {standings.map((team, idx) => (
                  <tr
                    key={team.id}
                    className="hover:bg-navy-950/60 transition-colors"
                  >
                    <td className="py-4 px-3 text-center font-black text-slate-400">
                      {idx + 1}
                    </td>

                    <td className="py-4 px-3">
                      <Link
                        href={`/teams/${team.id}`}
                        className="flex items-center gap-2.5 font-bold text-white hover:text-pitch transition-colors"
                      >
                        <div
                          className="h-8 w-8 rounded-xl flex items-center justify-center text-[10px] font-black text-white shadow-md border border-white/10"
                          style={{ backgroundColor: team.color }}
                        >
                          {team.shortName}
                        </div>
                        <span className="font-display">{team.name}</span>
                      </Link>
                    </td>

                    <td className="py-4 px-3 text-center font-mono text-slate-300">
                      {team.played}
                    </td>
                    <td className="py-4 px-3 text-center font-mono text-pitch font-bold">
                      {team.wins}
                    </td>
                    <td className="py-4 px-3 text-center font-mono text-amber-400 font-semibold">
                      {team.draws}
                    </td>
                    <td className="py-4 px-3 text-center font-mono text-rose-400">
                      {team.losses}
                    </td>
                    <td className="py-4 px-3 text-center font-mono text-slate-300">
                      {team.goalsFor}
                    </td>
                    <td className="py-4 px-3 text-center font-mono text-slate-400">
                      {team.goalsAgainst}
                    </td>

                    <td
                      className={`py-4 px-3 text-center font-mono font-bold ${
                        team.goalDifference > 0
                          ? "text-pitch"
                          : team.goalDifference < 0
                          ? "text-rose-400"
                          : "text-slate-400"
                      }`}
                    >
                      {team.goalDifference > 0 ? `+${team.goalDifference}` : team.goalDifference}
                    </td>

                    <td className="py-4 px-3 text-center font-black text-white font-display text-base">
                      {team.points}
                    </td>

                    <td className="py-4 px-3 text-center font-mono text-slate-300 font-semibold">
                      {team.winRate}%
                    </td>

                    <td className="py-4 px-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        {team.form.length > 0 ? (
                          team.form.map((res, i) => (
                            <span
                              key={i}
                              className={`h-5 w-5 rounded-md text-[10px] font-black flex items-center justify-center shadow-sm ${
                                res === "W"
                                  ? "bg-pitch text-navy-950 font-black shadow-glow"
                                  : res === "D"
                                  ? "bg-amber-400 text-navy-950"
                                  : "bg-rose-500 text-white"
                              }`}
                            >
                              {res}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-600">-</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-8 text-center text-xs text-slate-400">
            No teams recorded yet.
          </div>
        )}
      </div>

      {/* 2. HEAD-TO-HEAD COMPARISON TOOL */}
      <div className="rounded-3xl bg-surface/85 border border-white/[0.08] p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
          <div className="flex items-center gap-2">
            <Swords className="h-5 w-5 text-pitch" />
            <h2 className="text-base sm:text-lg font-black text-white font-display">
              Head-to-Head (H2H) Rivalry Comparator
            </h2>
          </div>
          <span className="text-xs text-slate-400 font-mono">Direct Comparison</span>
        </div>

        {/* Dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-2 font-mono">
              Club A
            </label>
            <select
              value={teamAId}
              onChange={(e) => setTeamAId(e.target.value)}
              className="w-full rounded-2xl bg-navy-950 border border-white/[0.1] px-4 py-3 text-sm text-white font-bold focus:outline-none focus:border-pitch"
            >
              {standings.map((t) => (
                <option key={t.id} value={t.id} disabled={t.id === teamBId}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-2 font-mono">
              Club B
            </label>
            <select
              value={teamBId}
              onChange={(e) => setTeamBId(e.target.value)}
              className="w-full rounded-2xl bg-navy-950 border border-white/[0.1] px-4 py-3 text-sm text-white font-bold focus:outline-none focus:border-pitch"
            >
              {standings.map((t) => (
                <option key={t.id} value={t.id} disabled={t.id === teamAId}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Comparison Arena */}
        {teamA && teamB && (
          <div className="rounded-3xl bg-navy-950/90 border border-white/[0.08] p-6 sm:p-8 mt-6 space-y-6 shadow-glass">
            <div className="grid grid-cols-7 items-center text-center gap-2">
              {/* Team A Badge */}
              <div className="col-span-3 flex flex-col items-center">
                <div
                  className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl sm:rounded-3xl flex items-center justify-center font-black text-white text-xl sm:text-2xl shadow-xl border-2 border-white/20"
                  style={{ backgroundColor: teamA.color }}
                >
                  {teamA.shortName}
                </div>
                <div className="mt-2 text-base font-bold text-white line-clamp-1">
                  {teamA.name}
                </div>
                <div className="text-xl sm:text-2xl font-black text-pitch font-display mt-1">
                  {teamAWins} Wins
                </div>
              </div>

              {/* Center Draws */}
              <div className="col-span-1 flex flex-col items-center justify-center">
                <Swords className="h-6 w-6 text-slate-500 mb-1" />
                <span className="text-xs font-black text-amber-400 font-mono">
                  {draws} Draws
                </span>
                <span className="text-[10px] text-slate-400 uppercase mt-1 font-mono">
                  {h2hMatches.length} Encounters
                </span>
              </div>

              {/* Team B Badge */}
              <div className="col-span-3 flex flex-col items-center">
                <div
                  className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl sm:rounded-3xl flex items-center justify-center font-black text-white text-xl sm:text-2xl shadow-xl border-2 border-white/20"
                  style={{ backgroundColor: teamB.color }}
                >
                  {teamB.shortName}
                </div>
                <div className="mt-2 text-base font-bold text-white line-clamp-1">
                  {teamB.name}
                </div>
                <div className="text-xl sm:text-2xl font-black text-electric-cyan font-display mt-1">
                  {teamBWins} Wins
                </div>
              </div>
            </div>

            {/* Goals Scored Comparison Bar */}
            <div className="pt-4 border-t border-white/[0.06]">
              <div className="flex items-center justify-between text-xs font-bold mb-2">
                <span className="text-pitch">{teamA.name}: {teamAGoals} Goals</span>
                <span className="text-slate-400 uppercase tracking-widest text-[10px] font-mono">
                  Direct Goals Tally
                </span>
                <span className="text-electric-cyan">{teamB.name}: {teamBGoals} Goals</span>
              </div>

              <div className="h-3.5 w-full rounded-full bg-surface overflow-hidden flex shadow-inner">
                <div
                  className="h-full bg-pitch transition-all duration-500 shadow-glow"
                  style={{
                    width: `${
                      teamAGoals + teamBGoals > 0
                        ? (teamAGoals / (teamAGoals + teamBGoals)) * 100
                        : 50
                    }%`,
                  }}
                />
                <div
                  className="h-full bg-electric-cyan transition-all duration-500"
                  style={{
                    width: `${
                      teamAGoals + teamBGoals > 0
                        ? (teamBGoals / (teamAGoals + teamBGoals)) * 100
                        : 50
                    }%`,
                  }}
                />
              </div>
            </div>

            {/* Past Direct Matches */}
            <div className="pt-4 border-t border-white/[0.06]">
              <div className="text-xs font-black text-slate-300 uppercase tracking-wider mb-3 font-mono">
                Direct Fixture Logs ({h2hMatches.length})
              </div>

              {h2hMatches.length > 0 ? (
                <div className="space-y-2">
                  {h2hMatches.map((m) => (
                    <Link
                      key={m.id}
                      href={`/matches/${m.id}`}
                      className="flex items-center justify-between p-3.5 rounded-2xl bg-surface border border-white/[0.06] hover:border-pitch/40 hover:bg-surface-hover transition-all text-xs group"
                    >
                      <span className="text-slate-400 w-24 font-mono">{formatDate(m.date)}</span>
                      <div className="font-bold text-white flex-1 text-center">
                        {m.homeTeam.name}{" "}
                        <span className="text-pitch font-mono font-black mx-1.5">
                          {m.homeScore} - {m.awayScore}
                        </span>{" "}
                        {m.awayTeam.name}
                      </div>
                      <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-pitch transition-colors ml-2 group-hover:translate-x-1" />
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 text-center py-3">
                  These two clubs have not faced each other yet.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
