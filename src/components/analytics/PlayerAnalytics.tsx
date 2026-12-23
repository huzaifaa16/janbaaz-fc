"use client";

import React, { useState, useEffect } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import {
  User,
  Search,
  Target,
  Trophy,
  Flame,
  Award,
  Zap,
  TrendingUp,
  TrendingDown,
  Minus,
  Sparkles,
  HelpCircle,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  Shield,
} from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import { CustomChartTooltip } from "./CustomChartTooltip";
import { getPlayerPerformance, PlayerMatchEntry } from "./utils";
import { AnalyticsMatch, AnalyticsPlayer } from "./types";
import { formatDate } from "@/lib/utils";

interface PlayerAnalyticsProps {
  players: AnalyticsPlayer[];
  matches: AnalyticsMatch[];
  includeHistoricalBase?: boolean;
}

export function PlayerAnalytics({
  players,
  matches,
  includeHistoricalBase = false,
}: PlayerAnalyticsProps) {
  const [mounted, setMounted] = useState(false);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>(
    players.length > 0 ? players[0].id : ""
  );
  const [playerSearch, setPlayerSearch] = useState("");
  const [formWindow, setFormWindow] = useState<5 | 10>(5);

  useEffect(() => setMounted(true), []);

  const selectedPlayer =
    players.find((p) => p.id === selectedPlayerId) || players[0];

  const filteredPlayers = players.filter(
    (p) =>
      p.name.toLowerCase().includes(playerSearch.toLowerCase()) ||
      p.team.name.toLowerCase().includes(playerSearch.toLowerCase()) ||
      (p.jerseyNumber && p.jerseyNumber.toString().includes(playerSearch))
  );

  const stats = selectedPlayer
    ? getPlayerPerformance(selectedPlayer, matches, undefined, includeHistoricalBase)
    : null;

  if (!selectedPlayer || !stats) {
    return (
      <div className="rounded-3xl border border-white/[0.08] bg-surface/60 p-12 text-center backdrop-blur-xl">
        <User className="mx-auto h-12 w-12 text-slate-600 mb-3" />
        <h3 className="text-lg font-bold text-white">No Athletes Available</h3>
        <p className="mt-1 text-xs text-slate-400">
          Create players and record matches to explore individual player analytics.
        </p>
      </div>
    );
  }

  const activeForm = formWindow === 5 ? stats.form5 : stats.form10;

  return (
    <div className="space-y-8">
      {/* PLAYER SELECTOR BAR */}
      <div className="rounded-3xl border border-white/[0.08] bg-surface/85 p-4 sm:p-6 backdrop-blur-xl shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Active Player Card Header */}
          <div className="flex items-center gap-3.5">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-xl font-black text-white shadow-xl border border-white/20"
              style={{ backgroundColor: selectedPlayer.team.color || "#00F59B" }}
            >
              {selectedPlayer.jerseyNumber !== null
                ? `#${selectedPlayer.jerseyNumber}`
                : selectedPlayer.name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-white font-display">
                  {selectedPlayer.name}
                </h2>
                {selectedPlayer.position && (
                  <span className="rounded-full bg-surface px-2.5 py-0.5 text-[10px] font-bold text-slate-300 border border-white/[0.1] uppercase font-mono">
                    {selectedPlayer.position}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: selectedPlayer.team.color }}
                />
                <span className="font-semibold text-slate-300">
                  {selectedPlayer.team.name}
                </span>
                <span>•</span>
                <span>{stats.totalMatches} matches in view</span>
              </div>
            </div>
          </div>

          {/* Search & Dropdown Picker */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            <div className="relative min-w-[200px]">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search athlete..."
                value={playerSearch}
                onChange={(e) => setPlayerSearch(e.target.value)}
                className="w-full rounded-2xl border border-white/[0.1] bg-navy-950/80 pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-pitch focus:outline-none focus:ring-1 focus:ring-pitch transition-all"
              />
            </div>

            <select
              value={selectedPlayer.id}
              onChange={(e) => setSelectedPlayerId(e.target.value)}
              className="rounded-2xl border border-white/[0.1] bg-navy-950/90 px-4 py-2.5 text-xs font-semibold text-white focus:border-pitch focus:outline-none focus:ring-1 focus:ring-pitch transition-all max-w-[260px] truncate"
            >
              {filteredPlayers.map((p) => (
                <option key={p.id} value={p.id} className="bg-navy-950 text-white">
                  {p.name} ({p.team.shortName || p.team.name})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* STATS OVERVIEW CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard
          label="Matches Played"
          value={stats.totalMatches}
          icon={User}
          subtext="Appearances in scope"
          accentColor="cyan"
        />
        <StatCard
          label="Career Goals"
          value={stats.totalGoals}
          icon={Target}
          subtext="Excluding own goals"
          accentColor="pitch"
        />
        <StatCard
          label="Career Assists"
          value={stats.totalAssists}
          icon={Sparkles}
          subtext="Recorded goal assists"
          accentColor="amber"
        />
        <StatCard
          label="Goals / Match"
          value={stats.goalsPerMatch}
          icon={Flame}
          subtext="Strike efficiency"
          accentColor="rose"
        />
      </div>

      {/* SECONDARY ROW: Record, Best Match & Hat-Tricks */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        {/* Win / Draw / Loss Record */}
        <div className="rounded-3xl border border-white/[0.08] bg-surface/80 p-5 backdrop-blur-xl">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
            Team Record When Playing
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-white font-display">
              {stats.wins}W - {stats.draws}D - {stats.losses}L
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
            <span>Win Ratio:</span>
            <span className="font-bold text-pitch font-mono">
              {stats.winPercentage}%
            </span>
          </div>
        </div>

        {/* Best Scoring Match */}
        <div className="rounded-3xl border border-white/[0.08] bg-surface/80 p-5 backdrop-blur-xl">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
            Best Single-Match Haul
          </div>
          {stats.bestMatch && stats.bestMatch.goals > 0 ? (
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-amber-400 font-display">
                  {stats.bestMatch.goals} Goals
                </span>
                <span className="text-xs text-slate-400">
                  vs {stats.bestMatch.opponent}
                </span>
              </div>
              <div className="mt-2 text-xs text-slate-400 font-mono">
                {stats.bestMatch.formattedDate} · ({stats.bestMatch.scoreDisplay})
              </div>
            </div>
          ) : (
            <div className="text-sm font-semibold text-slate-400 py-1">
              No scoring match recorded
            </div>
          )}
        </div>

        {/* Hat-Tricks */}
        <div className="rounded-3xl border border-white/[0.08] bg-surface/80 p-5 backdrop-blur-xl">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
            Hat-Tricks Recorded
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-pitch font-display">
              {stats.hatTricks}
            </span>
            <span className="text-xs text-slate-400">Matches with 3+ goals</span>
          </div>
          <div className="mt-2 text-xs text-slate-400">
            {stats.hatTricks > 0
              ? "Verified multi-goal performance"
              : "No hat-trick in filtered matches"}
          </div>
        </div>
      </div>

      {/* RECENT FORM SECTION (LAST 5 & LAST 10) */}
      <div className="rounded-3xl border border-white/[0.08] bg-gradient-to-r from-surface via-navy-950 to-surface p-6 backdrop-blur-xl shadow-2xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pitch/15 border border-pitch/30 text-pitch">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black uppercase tracking-wider text-white font-mono">
                  Recent Form & Trajectory
                </h3>
                {/* Trajectory Badge */}
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider font-mono border ${
                    stats.trend === "Improving"
                      ? "bg-pitch/20 text-pitch border-pitch/40"
                      : stats.trend === "Declining"
                      ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                      : stats.trend === "Stable"
                      ? "bg-electric-cyan/20 text-electric-cyan border-electric-cyan/40"
                      : "bg-slate-700/30 text-slate-400 border-slate-700"
                  }`}
                >
                  {stats.trend === "Improving" && (
                    <TrendingUp className="h-3 w-3" />
                  )}
                  {stats.trend === "Declining" && (
                    <TrendingDown className="h-3 w-3" />
                  )}
                  {stats.trend === "Stable" && <Minus className="h-3 w-3" />}
                  {stats.trend === "Insufficient Data" && (
                    <HelpCircle className="h-3 w-3" />
                  )}
                  <span>{stats.trend}</span>
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">{stats.trendDetail}</p>
            </div>
          </div>

          {/* Form Window Switcher */}
          <div className="flex items-center gap-1.5 rounded-2xl bg-navy-950/90 border border-white/[0.08] p-1 self-start sm:self-auto">
            <button
              onClick={() => setFormWindow(5)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                formWindow === 5
                  ? "bg-pitch text-navy-950 shadow-glow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Last 5 Matches
            </button>
            <button
              onClick={() => setFormWindow(10)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                formWindow === 10
                  ? "bg-pitch text-navy-950 shadow-glow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Last 10 Matches
            </button>
          </div>
        </div>

        {/* Form Metric Chips */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-white/[0.06] bg-navy-950/60 p-3.5 text-center">
            <div className="text-[10px] font-mono font-bold text-slate-400 uppercase">
              Goals (Last {formWindow})
            </div>
            <div className="text-2xl font-black text-pitch font-display mt-1">
              {activeForm.goals}
            </div>
            <div className="text-[10px] text-slate-400 font-mono mt-0.5">
              {activeForm.gpm} / match
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-navy-950/60 p-3.5 text-center">
            <div className="text-[10px] font-mono font-bold text-slate-400 uppercase">
              Assists (Last {formWindow})
            </div>
            <div className="text-2xl font-black text-amber-400 font-display mt-1">
              {activeForm.assists}
            </div>
            <div className="text-[10px] text-slate-400 font-mono mt-0.5">
              Goal setups
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-navy-950/60 p-3.5 text-center">
            <div className="text-[10px] font-mono font-bold text-slate-400 uppercase">
              Wins (Last {formWindow})
            </div>
            <div className="text-2xl font-black text-electric-cyan font-display mt-1">
              {activeForm.wins}
            </div>
            <div className="text-[10px] text-slate-400 font-mono mt-0.5">
              Victories
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-navy-950/60 p-3.5 text-center">
            <div className="text-[10px] font-mono font-bold text-slate-400 uppercase mb-2">
              Recent Sequence
            </div>
            <div className="flex items-center justify-center gap-1.5 flex-wrap">
              {activeForm.results.length > 0 ? (
                activeForm.results.map((res, i) => (
                  <span
                    key={i}
                    className={`h-6 w-6 rounded-lg flex items-center justify-center text-[10px] font-black font-mono shadow-sm ${
                      res === "W"
                        ? "bg-pitch text-navy-950 font-extrabold"
                        : res === "D"
                        ? "bg-amber-400 text-navy-950 font-extrabold"
                        : "bg-rose-500 text-white font-extrabold"
                    }`}
                  >
                    {res}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500">No matches</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* GRAPH 1 & 2: Cumulative Goals Progression & Goals Per Match Over Time */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Graph 1: Cumulative Career Goals Progression */}
        <div className="rounded-3xl border border-white/[0.08] bg-surface/85 p-6 backdrop-blur-xl shadow-2xl flex flex-col justify-between">
          <div className="pb-3 border-b border-white/[0.06]">
            <h3 className="text-sm font-black uppercase tracking-wider text-white font-mono">
              Cumulative Goals Progression
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Running total of goals scored match-by-match
            </p>
          </div>

          <div className="h-64 w-full pt-4">
            {mounted ? (
              stats.matches.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={stats.matches}
                    margin={{ top: 10, right: 10, left: -20, bottom: 10 }}
                  >
                    <defs>
                      <linearGradient id="cumulGoalsGrad" x1="0" y1="0" x2="0" y2="1">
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
                      dataKey="formattedDate"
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
                    <Area
                      type="monotone"
                      dataKey="cumulativeGoals"
                      name="Cumulative Goals"
                      stroke="#00F59B"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#cumulGoalsGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full flex items-center justify-center text-xs text-slate-500">
                  No appearances recorded for this athlete.
                </div>
              )
            ) : null}
          </div>
        </div>

        {/* Graph 2: Goals Per Match Over Time */}
        <div className="rounded-3xl border border-white/[0.08] bg-surface/85 p-6 backdrop-blur-xl shadow-2xl flex flex-col justify-between">
          <div className="pb-3 border-b border-white/[0.06]">
            <h3 className="text-sm font-black uppercase tracking-wider text-white font-mono">
              Goals Per Match Over Time
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Exact number of goals scored in each fixture
            </p>
          </div>

          <div className="h-64 w-full pt-4">
            {mounted ? (
              stats.matches.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stats.matches}
                    margin={{ top: 10, right: 10, left: -20, bottom: 10 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(255, 255, 255, 0.05)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="formattedDate"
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
                    <Bar
                      dataKey="goals"
                      name="Match Goals"
                      fill="#FBBF24"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={32}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full flex items-center justify-center text-xs text-slate-500">
                  No match goals recorded.
                </div>
              )
            ) : null}
          </div>
        </div>
      </div>

      {/* GRAPH 3 & 4: Assists Over Time & Match Results Progression */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Graph 3: Assists Per Match Over Time */}
        <div className="rounded-3xl border border-white/[0.08] bg-surface/85 p-6 backdrop-blur-xl shadow-2xl flex flex-col justify-between">
          <div className="pb-3 border-b border-white/[0.06]">
            <h3 className="text-sm font-black uppercase tracking-wider text-white font-mono">
              Assists Per Match Over Time
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Assists tracked per fixture chronologically
            </p>
          </div>

          <div className="h-64 w-full pt-4">
            {mounted ? (
              stats.matches.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stats.matches}
                    margin={{ top: 10, right: 10, left: -20, bottom: 10 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(255, 255, 255, 0.05)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="formattedDate"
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
                    <Bar
                      dataKey="assists"
                      name="Assists"
                      fill="#38BDF8"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={32}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full flex items-center justify-center text-xs text-slate-500">
                  No assists data recorded.
                </div>
              )
            ) : null}
          </div>
        </div>

        {/* Graph 4: Match Results Progression (Points/Results) */}
        <div className="rounded-3xl border border-white/[0.08] bg-surface/85 p-6 backdrop-blur-xl shadow-2xl flex flex-col justify-between">
          <div className="pb-3 border-b border-white/[0.06]">
            <h3 className="text-sm font-black uppercase tracking-wider text-white font-mono">
              Match Results Progression (W / D / L)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Cumulative team points earned while player featured (Win = 3, Draw = 1)
            </p>
          </div>

          <div className="h-64 w-full pt-4">
            {mounted ? (
              stats.matches.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={stats.matches}
                    margin={{ top: 10, right: 10, left: -20, bottom: 10 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(255, 255, 255, 0.05)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="formattedDate"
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
                    <Line
                      type="stepAfter"
                      dataKey="cumulativePoints"
                      name="Team Points with Athlete"
                      stroke="#00F59B"
                      strokeWidth={2.5}
                      dot={{ r: 3, fill: "#00F59B" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full flex items-center justify-center text-xs text-slate-500">
                  No match appearances recorded.
                </div>
              )
            ) : null}
          </div>
        </div>
      </div>

      {/* GRAPH 5 & 6: Monthly Performance & Goals vs Assists Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Graph 5: Monthly Performance */}
        <div className="rounded-3xl border border-white/[0.08] bg-surface/85 p-6 backdrop-blur-xl shadow-2xl flex flex-col justify-between">
          <div className="pb-3 border-b border-white/[0.06]">
            <h3 className="text-sm font-black uppercase tracking-wider text-white font-mono">
              Monthly Athlete Output
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Goals and appearances grouped by calendar month
            </p>
          </div>

          <div className="h-64 w-full pt-4">
            {mounted ? (
              stats.monthlyData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stats.monthlyData}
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
                    <Legend wrapperStyle={{ paddingTop: "10px", fontSize: "11px" }} />
                    <Bar
                      dataKey="goals"
                      name="Goals"
                      fill="#00F59B"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={32}
                    />
                    <Bar
                      dataKey="matches"
                      name="Matches"
                      fill="#64748B"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={32}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full flex items-center justify-center text-xs text-slate-500">
                  No monthly activity recorded.
                </div>
              )
            ) : null}
          </div>
        </div>

        {/* Graph 6: Goals and Assists Comparison */}
        <div className="rounded-3xl border border-white/[0.08] bg-surface/85 p-6 backdrop-blur-xl shadow-2xl flex flex-col justify-between">
          <div className="pb-3 border-b border-white/[0.06]">
            <h3 className="text-sm font-black uppercase tracking-wider text-white font-mono">
              Goals vs Assists Comparison
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Goal contributions across appearances
            </p>
          </div>

          <div className="h-64 w-full pt-4">
            {mounted ? (
              stats.matches.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stats.matches}
                    margin={{ top: 10, right: 10, left: -20, bottom: 10 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(255, 255, 255, 0.05)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="formattedDate"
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
                      dataKey="goals"
                      name="Goals"
                      fill="#00F59B"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={28}
                    />
                    <Bar
                      dataKey="assists"
                      name="Assists"
                      fill="#38BDF8"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={28}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full flex items-center justify-center text-xs text-slate-500">
                  No goal contributions recorded.
                </div>
              )
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
