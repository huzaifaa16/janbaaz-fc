"use client";

import React, { useState, useEffect } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import {
  Trophy,
  Target,
  Flame,
  Shield,
  Zap,
  Activity,
  ArrowUpRight,
  TrendingUp,
  Calendar,
} from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import { CustomChartTooltip } from "./CustomChartTooltip";
import { getOverviewStats } from "./utils";
import { AnalyticsMatch, AnalyticsPlayer, AnalyticsTeam } from "./types";
import { formatDate } from "@/lib/utils";

interface OverviewAnalyticsProps {
  matches: AnalyticsMatch[];
  teams: AnalyticsTeam[];
  players: AnalyticsPlayer[];
}

export function OverviewAnalytics({
  matches,
  teams,
  players,
}: OverviewAnalyticsProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const stats = getOverviewStats(matches, teams, players);

  if (matches.length === 0) {
    return (
      <div className="rounded-3xl border border-white/[0.08] bg-surface/60 p-12 text-center backdrop-blur-xl">
        <Activity className="mx-auto h-12 w-12 text-slate-600 mb-3" />
        <h3 className="text-lg font-bold text-white">No Matches In This Filter Range</h3>
        <p className="mt-1 text-xs text-slate-400 max-w-md mx-auto">
          Try switching your filter to &quot;All Time&quot; or selecting a different season to view overall statistics.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard
          label="Filtered Matches"
          value={stats.totalMatches}
          icon={Trophy}
          subtext="Completed fixtures"
          accentColor="pitch"
        />
        <StatCard
          label="Total Goals"
          value={stats.totalGoals}
          icon={Target}
          subtext="Strikes recorded"
          accentColor="rose"
        />
        <StatCard
          label="Scoring Pace"
          value={stats.avgGoalsPerMatch}
          icon={Flame}
          subtext="Goals per match"
          accentColor="amber"
        />
        <StatCard
          label="Active Squads"
          value={`${teams.length} Teams`}
          icon={Shield}
          subtext={`${players.length} registered players`}
          accentColor="cyan"
        />
      </div>

      {/* Record Highlights: Highest Scoring Match & Biggest Win */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {stats.highestScoringMatch.match ? (
          <div className="rounded-3xl border border-white/[0.08] bg-surface/80 p-5 sm:p-6 backdrop-blur-xl relative overflow-hidden group hover:border-pitch/40 transition-all">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-amber-400" />
                <span className="text-xs font-mono font-bold uppercase tracking-widest text-slate-300">
                  Highest Scoring Fixture
                </span>
              </div>
              <span className="text-xs font-mono font-bold text-pitch">
                {formatDate(stats.highestScoringMatch.match.date)}
              </span>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div>
                <div className="text-sm font-bold text-white">
                  {stats.highestScoringMatch.match.homeTeam.name} vs{" "}
                  {stats.highestScoringMatch.match.awayTeam.name}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  Location: {stats.highestScoringMatch.match.location || "Club Ground"}
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-black font-display text-pitch">
                  {stats.highestScoringMatch.match.homeScore} :{" "}
                  {stats.highestScoringMatch.match.awayScore}
                </div>
                <span className="text-[10px] uppercase font-bold text-amber-400 font-mono">
                  {stats.highestScoringMatch.totalGoals} Goals Total
                </span>
              </div>
            </div>
          </div>
        ) : null}

        {stats.biggestWin.match ? (
          <div className="rounded-3xl border border-white/[0.08] bg-surface/80 p-5 sm:p-6 backdrop-blur-xl relative overflow-hidden group hover:border-electric-cyan/40 transition-all">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-electric-cyan" />
                <span className="text-xs font-mono font-bold uppercase tracking-widest text-slate-300">
                  Biggest Victory Margin
                </span>
              </div>
              <span className="text-xs font-mono font-bold text-electric-cyan">
                {formatDate(stats.biggestWin.match.date)}
              </span>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div>
                <div className="text-sm font-bold text-white">
                  {stats.biggestWin.winnerName} Victory
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  {stats.biggestWin.match.homeTeam.name} vs{" "}
                  {stats.biggestWin.match.awayTeam.name}
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-black font-display text-electric-cyan">
                  +{stats.biggestWin.margin}
                </div>
                <span className="text-[10px] uppercase font-bold text-slate-400 font-mono">
                  Goal Differential
                </span>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Main Timeline Chart: Goals Per Fixture */}
      <div className="rounded-3xl border border-white/[0.08] bg-surface/85 p-6 backdrop-blur-xl shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-white/[0.06]">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-pitch animate-pulse" />
              <h3 className="text-sm font-black uppercase tracking-wider text-white font-mono">
                Match Scoring Velocity Over Time
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Cumulative total goals per match in chronological sequence
            </p>
          </div>
          <span className="text-xs font-mono font-semibold text-pitch bg-pitch/10 px-2.5 py-1 rounded-full border border-pitch/20">
            {stats.goalsTimelineData.length} Fixtures Tracked
          </span>
        </div>

        <div className="h-72 sm:h-80 w-full pt-4">
          {mounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={stats.goalsTimelineData}
                margin={{ top: 10, right: 10, left: -20, bottom: 20 }}
              >
                <defs>
                  <linearGradient id="velocityGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00F59B" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="#00F59B" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255, 255, 255, 0.05)"
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: "rgba(255, 255, 255, 0.08)" }}
                  angle={-20}
                  textAnchor="end"
                />
                <YAxis
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: "rgba(255, 255, 255, 0.08)" }}
                  allowDecimals={false}
                />
                <Tooltip content={<CustomChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="totalGoals"
                  name="Total Goals"
                  stroke="#00F59B"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#velocityGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full flex items-center justify-center text-xs text-slate-500">
              Loading interactive graphs...
            </div>
          )}
        </div>
      </div>

      {/* Two Column Grid: Team Goals Comparison & Monthly Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Team Goals Scored vs Conceded */}
        <div className="rounded-3xl border border-white/[0.08] bg-surface/85 p-6 backdrop-blur-xl shadow-2xl flex flex-col justify-between">
          <div className="pb-3 border-b border-white/[0.06]">
            <h3 className="text-sm font-black uppercase tracking-wider text-white font-mono">
              Team Attack vs Defense Comparison
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Goals scored (GF) and conceded (GA) by club
            </p>
          </div>

          <div className="h-64 w-full pt-4">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={stats.teamComparisonData}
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
                  <Legend
                    wrapperStyle={{ paddingTop: "10px", fontSize: "11px" }}
                  />
                  <Bar
                    dataKey="goalsScored"
                    name="Goals Scored"
                    fill="#00F59B"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={38}
                  />
                  <Bar
                    dataKey="goalsConceded"
                    name="Goals Conceded"
                    fill="#F43F5E"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={38}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full flex items-center justify-center text-xs text-slate-500">
                Loading comparison chart...
              </div>
            )}
          </div>
        </div>

        {/* Monthly Activity Breakdown */}
        <div className="rounded-3xl border border-white/[0.08] bg-surface/85 p-6 backdrop-blur-xl shadow-2xl flex flex-col justify-between">
          <div className="pb-3 border-b border-white/[0.06]">
            <h3 className="text-sm font-black uppercase tracking-wider text-white font-mono">
              Monthly Match Cadence & Output
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Total fixtures and goals distributed by calendar month
            </p>
          </div>

          <div className="h-64 w-full pt-4">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={stats.monthlyActivityData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 10 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(255, 255, 255, 0.05)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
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
                  <Legend
                    wrapperStyle={{ paddingTop: "10px", fontSize: "11px" }}
                  />
                  <Bar
                    dataKey="matches"
                    name="Matches Played"
                    fill="#38BDF8"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={34}
                  />
                  <Bar
                    dataKey="goals"
                    name="Goals Scored"
                    fill="#FBBF24"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={34}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full flex items-center justify-center text-xs text-slate-500">
                Loading monthly activity...
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
