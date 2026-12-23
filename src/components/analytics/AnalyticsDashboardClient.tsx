"use client";

import React, { useState, useMemo } from "react";
import {
  BarChart3,
  LineChart,
  User,
  Shield,
  CalendarDays,
  Filter,
  Sparkles,
  Layers,
  Calendar,
  Clock,
  RotateCcw,
} from "lucide-react";
import {
  AnalyticsDataPayload,
  AnalyticsFilterState,
  TimeFilterScope,
} from "./types";
import { filterMatches } from "./utils";
import { OverviewAnalytics } from "./OverviewAnalytics";
import { PlayerAnalytics } from "./PlayerAnalytics";
import { TeamAnalytics } from "./TeamAnalytics";
import { SeasonAnalytics } from "./SeasonAnalytics";

interface AnalyticsDashboardClientProps {
  initialData: AnalyticsDataPayload;
}

export function AnalyticsDashboardClient({
  initialData,
}: AnalyticsDashboardClientProps) {
  const [activeTab, setActiveTab] = useState<
    "overview" | "player" | "team" | "season"
  >("overview");

  const [filters, setFilters] = useState<AnalyticsFilterState>({
    timeScope: "all",
    selectedSeasonId:
      initialData.seasons.length > 0 ? initialData.seasons[0].id : null,
    dateFrom: "",
    dateTo: "",
  });

  // Dynamically filter matches based on the universal filter bar
  const filteredMatches = useMemo(() => {
    return filterMatches(initialData.matches, filters, initialData.seasons);
  }, [initialData.matches, initialData.seasons, filters]);

  const handleScopeChange = (scope: TimeFilterScope) => {
    setFilters((prev) => ({
      ...prev,
      timeScope: scope,
    }));
  };

  const handleResetFilters = () => {
    setFilters({
      timeScope: "all",
      selectedSeasonId:
        initialData.seasons.length > 0 ? initialData.seasons[0].id : null,
      dateFrom: "",
      dateTo: "",
    });
  };

  return (
    <div className="space-y-8">
      {/* PAGE HEADER */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-surface via-navy-850 to-surface border border-white/[0.08] p-6 sm:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-pitch/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-electric-cyan/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-2.5 w-2.5 rounded-full bg-pitch animate-ping" />
              <span className="text-xs font-black tracking-widest text-pitch uppercase font-mono">
                JANBAAZ FC Analytics Suite
              </span>
            </div>
            <h1 className="mt-2 text-2xl sm:text-4xl font-black text-white font-display tracking-tight">
              Performance Graphs & Analytics
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Real-time statistical modeling, player form trajectories, squad progression, and season comparisons powered by actual match records.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-2xl border border-white/[0.1] bg-surface/90 px-4 py-2.5 text-xs font-mono font-bold text-slate-300">
              <span className="text-pitch font-extrabold">{filteredMatches.length}</span>{" "}
              / {initialData.matches.length} Matches in View
            </span>
          </div>
        </div>
      </div>

      {/* NAVIGATION TABS & UNIVERSAL FILTER BAR */}
      <div className="space-y-4">
        {/* SECTION TABS */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
            <button
              onClick={() => setActiveTab("overview")}
              className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-all ${
                activeTab === "overview"
                  ? "bg-pitch text-navy-950 shadow-glow"
                  : "bg-surface/60 text-slate-300 hover:bg-surface hover:text-white border border-white/[0.06]"
              }`}
            >
              <BarChart3 className="h-4 w-4" />
              <span>Overview</span>
            </button>

            <button
              onClick={() => setActiveTab("player")}
              className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-all ${
                activeTab === "player"
                  ? "bg-pitch text-navy-950 shadow-glow"
                  : "bg-surface/60 text-slate-300 hover:bg-surface hover:text-white border border-white/[0.06]"
              }`}
            >
              <User className="h-4 w-4" />
              <span>Player Performance</span>
            </button>

            <button
              onClick={() => setActiveTab("team")}
              className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-all ${
                activeTab === "team"
                  ? "bg-pitch text-navy-950 shadow-glow"
                  : "bg-surface/60 text-slate-300 hover:bg-surface hover:text-white border border-white/[0.06]"
              }`}
            >
              <Shield className="h-4 w-4" />
              <span>Team Progression</span>
            </button>

            <button
              onClick={() => setActiveTab("season")}
              className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-all ${
                activeTab === "season"
                  ? "bg-pitch text-navy-950 shadow-glow"
                  : "bg-surface/60 text-slate-300 hover:bg-surface hover:text-white border border-white/[0.06]"
              }`}
            >
              <CalendarDays className="h-4 w-4" />
              <span>Season Comparison</span>
            </button>
          </div>

          {filters.timeScope !== "all" && (
            <button
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-pitch transition-colors font-mono"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Filter</span>
            </button>
          )}
        </div>

        {/* TIME SCOPE FILTER PILLS */}
        <div className="rounded-2xl border border-white/[0.06] bg-surface/50 p-3 sm:p-4 backdrop-blur-md">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Filter className="h-3.5 w-3.5 text-pitch shrink-0" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
                Scope Filter:
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => handleScopeChange("all")}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                  filters.timeScope === "all"
                    ? "bg-pitch/20 text-pitch border border-pitch/40 shadow-glow"
                    : "bg-navy-950/70 text-slate-400 hover:text-white border border-white/[0.06]"
                }`}
              >
                All Time
              </button>

              <button
                onClick={() => handleScopeChange("current-season")}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                  filters.timeScope === "current-season"
                    ? "bg-pitch/20 text-pitch border border-pitch/40 shadow-glow"
                    : "bg-navy-950/70 text-slate-400 hover:text-white border border-white/[0.06]"
                }`}
              >
                Current Season
              </button>

              {initialData.seasons.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleScopeChange("specific-season")}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                      filters.timeScope === "specific-season"
                        ? "bg-pitch/20 text-pitch border border-pitch/40 shadow-glow"
                        : "bg-navy-950/70 text-slate-400 hover:text-white border border-white/[0.06]"
                    }`}
                  >
                    Season:
                  </button>
                  {filters.timeScope === "specific-season" && (
                    <select
                      value={filters.selectedSeasonId || ""}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          timeScope: "specific-season",
                          selectedSeasonId: e.target.value,
                        }))
                      }
                      className="rounded-xl border border-white/[0.1] bg-navy-950 px-2.5 py-1 text-xs text-white focus:border-pitch focus:outline-none"
                    >
                      {initialData.seasons.map((s) => (
                        <option key={s.id} value={s.id} className="bg-navy-950">
                          {s.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}

              <button
                onClick={() => handleScopeChange("last-5")}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                  filters.timeScope === "last-5"
                    ? "bg-pitch/20 text-pitch border border-pitch/40 shadow-glow"
                    : "bg-navy-950/70 text-slate-400 hover:text-white border border-white/[0.06]"
                }`}
              >
                Last 5 Matches
              </button>

              <button
                onClick={() => handleScopeChange("last-10")}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                  filters.timeScope === "last-10"
                    ? "bg-pitch/20 text-pitch border border-pitch/40 shadow-glow"
                    : "bg-navy-950/70 text-slate-400 hover:text-white border border-white/[0.06]"
                }`}
              >
                Last 10 Matches
              </button>

              <button
                onClick={() => handleScopeChange("custom")}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                  filters.timeScope === "custom"
                    ? "bg-pitch/20 text-pitch border border-pitch/40 shadow-glow"
                    : "bg-navy-950/70 text-slate-400 hover:text-white border border-white/[0.06]"
                }`}
              >
                Custom Dates
              </button>
            </div>

            {/* Custom Date Pickers */}
            {filters.timeScope === "custom" && (
              <div className="flex items-center gap-2 pt-2 lg:pt-0">
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      dateFrom: e.target.value,
                    }))
                  }
                  className="rounded-xl border border-white/[0.1] bg-navy-950 px-2.5 py-1 text-xs text-white focus:border-pitch focus:outline-none"
                />
                <span className="text-slate-500 text-xs">to</span>
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      dateTo: e.target.value,
                    }))
                  }
                  className="rounded-xl border border-white/[0.1] bg-navy-950 px-2.5 py-1 text-xs text-white focus:border-pitch focus:outline-none"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ACTIVE VIEW CONTENT */}
      <div>
        {activeTab === "overview" && (
          <OverviewAnalytics
            matches={filteredMatches}
            teams={initialData.teams}
            players={initialData.players}
          />
        )}

        {activeTab === "player" && (
          <PlayerAnalytics
            players={initialData.players}
            matches={filteredMatches}
            includeHistoricalBase={filters.timeScope === "all"}
          />
        )}

        {activeTab === "team" && (
          <TeamAnalytics
            teams={initialData.teams}
            matches={filteredMatches}
          />
        )}

        {activeTab === "season" && (
          <SeasonAnalytics
            seasons={initialData.seasons}
            matches={initialData.matches}
            players={initialData.players}
            teams={initialData.teams}
          />
        )}
      </div>
    </div>
  );
}
