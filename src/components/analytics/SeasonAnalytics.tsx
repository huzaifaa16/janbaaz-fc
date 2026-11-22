"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Trophy,
  Target,
  Flame,
  Award,
  Shield,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  Medal,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { getSeasonComparison, SeasonSummary } from "./utils";
import { CustomChartTooltip } from "./CustomChartTooltip";
import { AnalyticsMatch, AnalyticsPlayer, AnalyticsSeason, AnalyticsTeam } from "./types";
import { formatDate } from "@/lib/utils";

interface SeasonAnalyticsProps {
  seasons: AnalyticsSeason[];
  matches: AnalyticsMatch[];
  players: AnalyticsPlayer[];
  teams: AnalyticsTeam[];
}

export function SeasonAnalytics({
  seasons,
  matches,
  players,
  teams,
}: SeasonAnalyticsProps) {
  const [mounted, setMounted] = useState(false);
  const [selectedSeasonId, setSelectedSeasonId] = useState<string>(
    seasons.length > 0 ? seasons[0].id : ""
  );

  useEffect(() => setMounted(true), []);

  const seasonSummaries = getSeasonComparison(seasons, matches, teams);
  const activeSeason =
    seasonSummaries.find((s) => s.season.id === selectedSeasonId) ||
    seasonSummaries[0];

  // Chart data comparing seasons
  const seasonComparisonChartData = seasonSummaries.map((s) => ({
    name: s.season.name,
    matches: s.totalMatches,
    goals: s.totalGoals,
    avgGoals: s.avgGoalsPerMatch,
  }));

  if (seasons.length === 0) {
    return (
      <div className="rounded-3xl border border-white/[0.08] bg-surface/60 p-12 text-center backdrop-blur-xl">
        <CalendarDays className="mx-auto h-12 w-12 text-slate-600 mb-3" />
        <h3 className="text-lg font-bold text-white">No Seasons Created Yet</h3>
        <p className="mt-1 text-xs text-slate-400 max-w-md mx-auto">
          Create seasons under the Seasons tab to start tracking seasonal performance comparisons.
        </p>
        <Link
          href="/seasons"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-pitch px-4 py-2 text-xs font-bold text-navy-950 hover:bg-pitch-hover transition-colors"
        >
          <span>Go to Seasons Manager</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* SEASON SELECTOR & COMPARISON HEADER */}
      <div className="rounded-3xl border border-white/[0.08] bg-surface/85 p-4 sm:p-6 backdrop-blur-xl shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-300 text-navy-950 shadow-glowAmber">
              <Trophy className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-white font-display">
                  {activeSeason.season.name}
                </h2>
                <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-black text-amber-300 border border-amber-400/40 uppercase font-mono">
                  Seasonal Overview
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 font-mono">
                {formatDate(activeSeason.season.startDate)} —{" "}
                {formatDate(activeSeason.season.endDate)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={activeSeason.season.id}
              onChange={(e) => setSelectedSeasonId(e.target.value)}
              className="rounded-2xl border border-white/[0.1] bg-navy-950/90 px-4 py-2.5 text-xs font-semibold text-white focus:border-pitch focus:outline-none focus:ring-1 focus:ring-pitch transition-all"
            >
              {seasons.map((s) => (
                <option key={s.id} value={s.id} className="bg-navy-950 text-white">
                  {s.name}
                </option>
              ))}
            </select>

            <Link
              href={`/seasons/${activeSeason.season.id}`}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-surface px-4 py-2.5 text-xs font-bold text-pitch border border-pitch/30 hover:bg-pitch hover:text-navy-950 transition-all"
            >
              <span>Full Season Dashboard</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* ACTIVE SEASON METRIC CARDS */}
      {activeSeason.hasMatches ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="rounded-3xl border border-white/[0.08] bg-surface/80 p-5 backdrop-blur-xl">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
              Matches Played
            </div>
            <div className="text-3xl font-black text-white font-display mt-2">
              {activeSeason.totalMatches}
            </div>
            <div className="text-xs text-slate-400 mt-1">Completed in season</div>
          </div>

          <div className="rounded-3xl border border-white/[0.08] bg-surface/80 p-5 backdrop-blur-xl">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
              Goals Scored
            </div>
            <div className="text-3xl font-black text-pitch font-display mt-2">
              {activeSeason.totalGoals}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              {activeSeason.avgGoalsPerMatch} goals / fixture
            </div>
          </div>

          <div className="rounded-3xl border border-white/[0.08] bg-surface/80 p-5 backdrop-blur-xl">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
              Golden Boot Leader
            </div>
            {activeSeason.topScorer ? (
              <div>
                <div className="text-xl font-black text-amber-300 font-display mt-2 truncate">
                  {activeSeason.topScorer.name}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  {activeSeason.topScorer.goals} goals ({activeSeason.topScorer.teamName})
                </div>
              </div>
            ) : (
              <div className="text-sm font-semibold text-slate-500 mt-2">
                No goals recorded
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-white/[0.08] bg-surface/80 p-5 backdrop-blur-xl">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
              Leading Club
            </div>
            {activeSeason.winnerTeam ? (
              <div>
                <div className="text-xl font-black text-electric-cyan font-display mt-2 truncate">
                  {activeSeason.winnerTeam.name}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  {activeSeason.winnerTeam.points} pts ({activeSeason.winnerTeam.winRate}% Win Rate)
                </div>
              </div>
            ) : (
              <div className="text-sm font-semibold text-slate-500 mt-2">
                No matches played
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-3xl border border-white/[0.08] bg-surface/60 p-8 text-center backdrop-blur-xl">
          <AlertCircle className="mx-auto h-8 w-8 text-amber-400 mb-2" />
          <h4 className="text-base font-bold text-white">
            No Fixtures In {activeSeason.season.name} Yet
          </h4>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Assign matches to this season or record new season fixtures to display performance metrics.
          </p>
        </div>
      )}

      {/* MULTI-SEASON COMPARISON CHART */}
      <div className="rounded-3xl border border-white/[0.08] bg-surface/85 p-6 backdrop-blur-xl shadow-2xl">
        <div className="pb-3 border-b border-white/[0.06]">
          <h3 className="text-sm font-black uppercase tracking-wider text-white font-mono">
            Historical Season-by-Season Comparison
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Total matches and total goals across all recorded seasons
          </p>
        </div>

        <div className="h-72 w-full pt-4">
          {mounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={seasonComparisonChartData}
                margin={{ top: 10, right: 10, left: -20, bottom: 10 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255, 255, 255, 0.05)"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: "rgba(255, 255, 255, 0.08)" }}
                />
                <YAxis
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: "rgba(255, 255, 255, 0.08)" }}
                  allowDecimals={false}
                />
                <Tooltip content={<CustomChartTooltip />} />
                <Legend wrapperStyle={{ paddingTop: "10px", fontSize: "11px" }} />
                <Bar
                  dataKey="matches"
                  name="Total Matches"
                  fill="#38BDF8"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={36}
                />
                <Bar
                  dataKey="goals"
                  name="Total Goals"
                  fill="#00F59B"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : null}
        </div>
      </div>

      {/* ALL SEASONS COMPARATIVE TABLE */}
      <div className="rounded-3xl border border-white/[0.08] bg-surface/85 p-6 backdrop-blur-xl shadow-2xl overflow-hidden">
        <div className="pb-4 border-b border-white/[0.06]">
          <h3 className="text-sm font-black uppercase tracking-wider text-white font-mono">
            Seasons League Index
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Comprehensive breakdown of all historical and current seasons
          </p>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/[0.08] text-[11px] font-mono uppercase tracking-wider text-slate-400">
                <th className="py-3 px-3">Season Name</th>
                <th className="py-3 px-3">Timeframe</th>
                <th className="py-3 px-3 text-center">Matches</th>
                <th className="py-3 px-3 text-center">Goals</th>
                <th className="py-3 px-3 text-center">Avg Goals</th>
                <th className="py-3 px-3">Top Scorer</th>
                <th className="py-3 px-3">Champion / Leader</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {seasonSummaries.map((s) => (
                <tr
                  key={s.season.id}
                  className="hover:bg-white/[0.02] transition-colors"
                >
                  <td className="py-3.5 px-3 font-bold text-white">
                    {s.season.name}
                  </td>
                  <td className="py-3.5 px-3 text-slate-400 font-mono">
                    {formatDate(s.season.startDate)} - {formatDate(s.season.endDate)}
                  </td>
                  <td className="py-3.5 px-3 text-center font-bold text-white font-mono">
                    {s.totalMatches}
                  </td>
                  <td className="py-3.5 px-3 text-center font-bold text-pitch font-mono">
                    {s.totalGoals}
                  </td>
                  <td className="py-3.5 px-3 text-center text-slate-300 font-mono">
                    {s.avgGoalsPerMatch}
                  </td>
                  <td className="py-3.5 px-3">
                    {s.topScorer ? (
                      <span className="font-semibold text-amber-300">
                        {s.topScorer.name} ({s.topScorer.goals})
                      </span>
                    ) : (
                      <span className="text-slate-500">—</span>
                    )}
                  </td>
                  <td className="py-3.5 px-3">
                    {s.winnerTeam ? (
                      <span className="font-semibold text-electric-cyan">
                        {s.winnerTeam.name} ({s.winnerTeam.points} pts)
                      </span>
                    ) : (
                      <span className="text-slate-500">—</span>
                    )}
                  </td>
                  <td className="py-3.5 px-3 text-right">
                    <Link
                      href={`/seasons/${s.season.id}`}
                      className="text-pitch hover:underline font-bold"
                    >
                      View &rarr;
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
