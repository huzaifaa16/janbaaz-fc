"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Plus,
  ArrowRight,
  Trophy,
  Flame,
  CheckCircle2,
  Clock,
  Sparkles,
  Edit2,
  Calendar,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import { SeasonFormModal } from "./SeasonFormModal";

interface SeasonItem {
  id: string;
  name: string;
  startDate: Date | string;
  endDate: Date | string;
  status: "Upcoming" | "Active" | "Completed";
  totalMatches: number;
  completedMatches: number;
  totalGoals: number;
  createdAt: Date | string;
  updatedAt: Date | string;
}

interface SeasonsClientProps {
  initialSeasons: SeasonItem[];
}

export function SeasonsClient({ initialSeasons }: SeasonsClientProps) {
  const isReadOnly = process.env.NEXT_PUBLIC_APP_READ_ONLY === "true";
  const [filter, setFilter] = useState<"All" | "Active" | "Upcoming" | "Completed">("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [seasonToEdit, setSeasonToEdit] = useState<SeasonItem | null>(null);

  const filteredSeasons = initialSeasons.filter((s) => {
    if (filter === "All") return true;
    return s.status === filter;
  });

  const activeCount = initialSeasons.filter((s) => s.status === "Active").length;
  const upcomingCount = initialSeasons.filter((s) => s.status === "Upcoming").length;
  const completedCount = initialSeasons.filter((s) => s.status === "Completed").length;

  const handleEdit = (season: SeasonItem) => {
    setSeasonToEdit(season);
    setIsModalOpen(true);
  };

  const handleCreateNew = () => {
    setSeasonToEdit(null);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-8">
      {/* Header and Quick Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pitch/10 border border-pitch/30 text-pitch text-xs font-black tracking-widest uppercase font-mono mb-2">
            <CalendarDays className="h-3.5 w-3.5" />
            <span>Championship Cycles</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-display tracking-tight">
            Season Management
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            Organize matches into 1-month competitive seasons with dedicated standings and golden boot races.
          </p>
        </div>

        {!isReadOnly && <button
          type="button"
          onClick={handleCreateNew}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-pitch text-navy-950 font-black text-sm hover:bg-pitch-light transition-all shadow-glow hover:scale-[1.02] active:scale-[0.98] self-start md:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>New Season</span>
        </button>}
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-3xl bg-surface/85 border border-white/[0.08] p-5 shadow-xl backdrop-blur-xl">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase font-mono">
            <span>Total Seasons</span>
            <CalendarDays className="h-4 w-4 text-pitch" />
          </div>
          <p className="mt-3 text-2xl sm:text-3xl font-black text-white font-display">
            {initialSeasons.length}
          </p>
        </div>

        <div className="rounded-3xl bg-surface/85 border border-pitch/30 p-5 shadow-xl backdrop-blur-xl">
          <div className="flex items-center justify-between text-pitch text-xs font-bold uppercase font-mono">
            <span>Active</span>
            <Flame className="h-4 w-4 text-pitch" />
          </div>
          <p className="mt-3 text-2xl sm:text-3xl font-black text-pitch neon-text font-display">
            {activeCount}
          </p>
        </div>

        <div className="rounded-3xl bg-surface/85 border border-white/[0.08] p-5 shadow-xl backdrop-blur-xl">
          <div className="flex items-center justify-between text-amber-400 text-xs font-bold uppercase font-mono">
            <span>Upcoming</span>
            <Clock className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-3 text-2xl sm:text-3xl font-black text-amber-400 font-display">
            {upcomingCount}
          </p>
        </div>

        <div className="rounded-3xl bg-surface/85 border border-white/[0.08] p-5 shadow-xl backdrop-blur-xl">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase font-mono">
            <span>Completed</span>
            <CheckCircle2 className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-3 text-2xl sm:text-3xl font-black text-slate-200 font-display">
            {completedCount}
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-surface/85 border border-white/10 w-fit">
        {(["All", "Active", "Upcoming", "Completed"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              filter === tab
                ? "bg-pitch text-navy-950 shadow-glow"
                : "text-slate-400 hover:text-white hover:bg-white/5"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Season Cards Grid */}
      {filteredSeasons.length === 0 ? (
        <div className="rounded-3xl bg-surface/85 border border-white/[0.08] p-12 text-center backdrop-blur-xl space-y-4">
          <div className="h-14 w-14 rounded-2xl bg-pitch/10 border border-pitch/30 text-pitch flex items-center justify-center mx-auto shadow-glow">
            <CalendarDays className="h-7 w-7" />
          </div>
          <h3 className="text-lg font-black text-white font-display">
            No {filter !== "All" ? filter.toLowerCase() : ""} seasons found
          </h3>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
            {filter === "All"
              ? "Get started by creating your first 1-month competitive season to track league standings and seasonal player awards."
              : `There are currently no seasons marked as ${filter.toLowerCase()}.`}
          </p>
          <button
            type="button"
            onClick={handleCreateNew}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-pitch text-navy-950 font-black text-xs sm:text-sm hover:bg-pitch-light transition-all shadow-glow"
          >
            <Plus className="h-4 w-4" />
            <span>Create Season</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSeasons.map((season) => {
            const isCurrentActive = season.status === "Active";
            const isUpcoming = season.status === "Upcoming";

            return (
              <div
                key={season.id}
                className={`group relative overflow-hidden rounded-3xl bg-surface/85 border p-6 transition-all duration-300 hover:scale-[1.01] hover:shadow-2xl flex flex-col justify-between backdrop-blur-xl ${
                  isCurrentActive
                    ? "border-pitch/40 shadow-glow-sm"
                    : "border-white/[0.08] hover:border-white/20"
                }`}
              >
                <div>
                  {/* Top status bar */}
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase font-mono tracking-wider ${
                        isCurrentActive
                          ? "bg-pitch/20 text-pitch border border-pitch/40 shadow-glow"
                          : isUpcoming
                          ? "bg-amber-400/20 text-amber-300 border border-amber-400/30"
                          : "bg-slate-700/40 text-slate-400 border border-slate-600/40"
                      }`}
                    >
                      {isCurrentActive && <Flame className="h-3 w-3 animate-pulse" />}
                      {isUpcoming && <Clock className="h-3 w-3" />}
                      {season.status === "Completed" && <CheckCircle2 className="h-3 w-3" />}
                      <span>{season.status}</span>
                    </span>

                    {!isReadOnly && <button
                      type="button"
                      onClick={() => handleEdit(season)}
                      className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                      title="Edit Season"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>}
                  </div>

                  {/* Season Title */}
                  <h3 className="text-xl font-black text-white font-display group-hover:text-pitch transition-colors line-clamp-1">
                    {season.name}
                  </h3>

                  {/* Dates */}
                  <div className="mt-2 flex items-center gap-2 text-xs text-slate-400 font-mono">
                    <Calendar className="h-3.5 w-3.5 text-pitch shrink-0" />
                    <span>
                      {formatDate(season.startDate)} → {formatDate(season.endDate)}
                    </span>
                  </div>

                  {/* Stats Grid */}
                  <div className="mt-6 grid grid-cols-3 gap-2 rounded-2xl bg-navy-950/70 border border-white/[0.06] p-3 text-center">
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 uppercase font-mono">
                        Matches
                      </span>
                      <span className="text-lg font-black text-white font-display">
                        {season.totalMatches}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 uppercase font-mono">
                        Completed
                      </span>
                      <span className="text-lg font-black text-pitch font-display">
                        {season.completedMatches}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 uppercase font-mono">
                        Goals
                      </span>
                      <span className="text-lg font-black text-white font-display">
                        {season.totalGoals}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Dashboard Action */}
                <div className="mt-6 pt-4 border-t border-white/[0.06] flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400">
                    1 Month Duration
                  </span>

                  <Link
                    href={`/seasons/${season.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-pitch/10 text-pitch border border-pitch/30 text-xs font-black hover:bg-pitch hover:text-navy-950 transition-all group-hover:shadow-glow"
                  >
                    <span>Dashboard</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Season Modal */}
      {!isReadOnly && <SeasonFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSeasonToEdit(null);
        }}
        seasonToEdit={seasonToEdit}
      />}
    </div>
  );
}
