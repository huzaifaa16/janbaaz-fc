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
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import {
  Shield,
  Trophy,
  Target,
  Flame,
  Award,
  Zap,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Percent,
} from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import { CustomChartTooltip } from "./CustomChartTooltip";
import { getTeamPerformance } from "./utils";
import { AnalyticsMatch, AnalyticsTeam } from "./types";

interface TeamAnalyticsProps {
  teams: AnalyticsTeam[];
  matches: AnalyticsMatch[];
}

export function TeamAnalytics({ teams, matches }: TeamAnalyticsProps) {
  const [mounted, setMounted] = useState(false);
  const [selectedTeamId, setSelectedTeamId] = useState<string>(
    teams.length > 0 ? teams[0].id : ""
  );

  useEffect(() => setMounted(true), []);

  const selectedTeam =
    teams.find((t) => t.id === selectedTeamId) || teams[0];

  const stats = selectedTeam
    ? getTeamPerformance(selectedTeam, matches)
    : null;

  if (!selectedTeam || !stats) {
    return (
      <div className="rounded-3xl border border-white/[0.08] bg-surface/60 p-12 text-center backdrop-blur-xl">
        <Shield className="mx-auto h-12 w-12 text-slate-600 mb-3" />
        <h3 className="text-lg font-bold text-white">No Clubs Available</h3>
        <p className="mt-1 text-xs text-slate-400">
          Create teams and record match results to explore team analytics.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* TEAM SELECTOR BAR */}
      <div className="rounded-3xl border border-white/[0.08] bg-surface/85 p-4 sm:p-6 backdrop-blur-xl shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-xl font-black text-white shadow-xl border border-white/20"
              style={{ backgroundColor: selectedTeam.color || "#00F59B" }}
            >
              {selectedTeam.shortName || selectedTeam.name.slice(0, 3).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-white font-display">
                  {selectedTeam.name}
                </h2>
                <span className="rounded-full bg-pitch/15 px-2.5 py-0.5 text-[10px] font-extrabold text-pitch border border-pitch/30 uppercase tracking-widest font-mono">
                  Club Analytics
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {stats.totalMatches} matches recorded in active filter scope
              </p>
            </div>
          </div>

          {/* Team Dropdown */}
          <select
            value={selectedTeam.id}
            onChange={(e) => setSelectedTeamId(e.target.value)}
            className="rounded-2xl border border-white/[0.1] bg-navy-950/90 px-4 py-2.5 text-xs font-semibold text-white focus:border-pitch focus:outline-none focus:ring-1 focus:ring-pitch transition-all"
          >
            {teams.map((t) => (
              <option key={t.id} value={t.id} className="bg-navy-950 text-white">
                {t.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* STATS OVERVIEW CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard
          label="Total Matches"
          value={stats.totalMatches}
          icon={Shield}
          subtext={`${stats.wins}W - ${stats.draws}D - ${stats.losses}L`}
          accentColor="pitch"
        />
        <StatCard
          label="Win Ratio"
          value={`${stats.winPercentage}%`}
          icon={Percent}
          subtext={`${stats.wins} victories from ${stats.totalMatches}`}
          accentColor="cyan"
        />
        <StatCard
          label="Goals Scored (GF)"
          value={stats.totalGF}
          icon={Target}
          subtext={`Avg ${stats.avgGF} goals / match`}
          accentColor="amber"
        />
        <StatCard
          label="Goal Difference"
          value={stats.totalGD >= 0 ? `+${stats.totalGD}` : `${stats.totalGD}`}
          icon={Flame}
          subtext={`${stats.totalGA} goals conceded (${stats.avgGA} / match)`}
          accentColor={stats.totalGD >= 0 ? "pitch" : "rose"}
        />
      </div>

      {/* GRAPH 1: Cumulative Points Progression Over Fixtures */}
      <div className="rounded-3xl border border-white/[0.08] bg-surface/85 p-6 backdrop-blur-xl shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-white/[0.06]">
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider text-white font-mono">
              Cumulative League Points Progression
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Cumulative standings points trajectory (3 for Win, 1 for Draw)
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-pitch bg-pitch/10 px-3 py-1 rounded-full border border-pitch/20">
            {stats.totalPoints} Total Points Earned
          </span>
        </div>

        <div className="h-72 sm:h-80 w-full pt-4">
          {mounted ? (
            stats.matches.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={stats.matches}
                  margin={{ top: 10, right: 10, left: -20, bottom: 20 }}
                >
                  <defs>
                    <linearGradient id="pointsGrad" x1="0" y1="0" x2="0" y2="1">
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
                    dataKey="cumulativePoints"
                    name="Cumulative Points"
                    stroke="#00F59B"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#pointsGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full flex items-center justify-center text-xs text-slate-500">
                No fixtures on record for this team.
              </div>
            )
          ) : null}
        </div>
      </div>

      {/* GRAPH 2 & 3: Goals Scored vs Conceded Over Time & Outcome Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Goals Scored vs Conceded Over Time */}
        <div className="lg:col-span-7 rounded-3xl border border-white/[0.08] bg-surface/85 p-6 backdrop-blur-xl shadow-2xl flex flex-col justify-between">
          <div className="pb-3 border-b border-white/[0.06]">
            <h3 className="text-sm font-black uppercase tracking-wider text-white font-mono">
              Goals Scored vs Conceded Over Time
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Match-by-match attack (GF) vs defensive record (GA)
            </p>
          </div>

          <div className="h-64 sm:h-72 w-full pt-4">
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
                    <Legend wrapperStyle={{ paddingTop: "10px", fontSize: "11px" }} />
                    <Line
                      type="monotone"
                      dataKey="goalsFor"
                      name="Goals Scored (GF)"
                      stroke="#00F59B"
                      strokeWidth={2.5}
                      dot={{ r: 3, fill: "#00F59B" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="goalsAgainst"
                      name="Goals Conceded (GA)"
                      stroke="#F43F5E"
                      strokeWidth={2.5}
                      dot={{ r: 3, fill: "#F43F5E" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full flex items-center justify-center text-xs text-slate-500">
                  No fixtures recorded.
                </div>
              )
            ) : null}
          </div>
        </div>

        {/* Win / Draw / Loss Distribution (Donut Chart) */}
        <div className="lg:col-span-5 rounded-3xl border border-white/[0.08] bg-surface/85 p-6 backdrop-blur-xl shadow-2xl flex flex-col justify-between">
          <div className="pb-3 border-b border-white/[0.06]">
            <h3 className="text-sm font-black uppercase tracking-wider text-white font-mono">
              Result Distribution (W / D / L)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Proportion of wins, draws, and defeats
            </p>
          </div>

          <div className="h-64 sm:h-72 w-full pt-4 flex flex-col items-center justify-center">
            {mounted ? (
              stats.totalMatches > 0 ? (
                <div className="w-full h-full relative">
                  <ResponsiveContainer width="100%" height="80%">
                    <PieChart>
                      <Pie
                        data={stats.outcomeDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {stats.outcomeDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomChartTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>

                  {/* Donut Legend */}
                  <div className="flex items-center justify-center gap-4 text-xs font-semibold">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-pitch" />
                      <span className="text-slate-300">
                        {stats.wins} Wins ({stats.winPercentage}%)
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                      <span className="text-slate-300">{stats.draws} Draws</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                      <span className="text-slate-300">{stats.losses} Defeats</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-slate-500">No match records.</div>
              )
            ) : null}
          </div>
        </div>
      </div>

      {/* GRAPH 4 & 5: Monthly Win Rate & Goal Difference Progression */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Win Percentage */}
        <div className="rounded-3xl border border-white/[0.08] bg-surface/85 p-6 backdrop-blur-xl shadow-2xl flex flex-col justify-between">
          <div className="pb-3 border-b border-white/[0.06]">
            <h3 className="text-sm font-black uppercase tracking-wider text-white font-mono">
              Monthly Win Percentage (%)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Success rate aggregated by month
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
                      unit="%"
                    />
                    <Tooltip
                      content={
                        <CustomChartTooltip
                          valueFormatter={(val) => `${val}% Win Rate`}
                        />
                      }
                    />
                    <Bar
                      dataKey="winRate"
                      name="Win Rate"
                      fill="#38BDF8"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={34}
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

        {/* Goal Difference Progression */}
        <div className="rounded-3xl border border-white/[0.08] bg-surface/85 p-6 backdrop-blur-xl shadow-2xl flex flex-col justify-between">
          <div className="pb-3 border-b border-white/[0.06]">
            <h3 className="text-sm font-black uppercase tracking-wider text-white font-mono">
              Goal Difference Progression (GD)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Net goal differential trend over time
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
                    />
                    <Tooltip content={<CustomChartTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="cumulativeGD"
                      name="Goal Difference"
                      stroke="#FBBF24"
                      strokeWidth={2.5}
                      dot={{ r: 3, fill: "#FBBF24" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full flex items-center justify-center text-xs text-slate-500">
                  No matches recorded.
                </div>
              )
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
