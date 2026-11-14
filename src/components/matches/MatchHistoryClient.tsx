"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Search,
  Filter,
  Plus,
  ArrowUpDown,
  Download,
  Trash2,
  Edit2,
  Eye,
  Trophy,
  History,
  Shield,
  ArrowRight,
} from "lucide-react";
import { deleteMatch } from "@/lib/actions";
import { formatDate } from "@/lib/utils";
import { EmptyState } from "@/components/ui/EmptyState";

interface MatchItem {
  id: string;
  title: string | null;
  location: string | null;
  date: Date | string;
  homeScore: number;
  awayScore: number;
  winnerTeamId: string | null;
  homeTeam: {
    id: string;
    name: string;
    shortName: string | null;
    color: string;
  };
  awayTeam: {
    id: string;
    name: string;
    shortName: string | null;
    color: string;
  };
  goals: Array<{
    id: string;
    playerId: string;
    teamId: string;
    minute: string | null;
    isOwnGoal: boolean;
    player: { name: string };
  }>;
}

interface MatchHistoryClientProps {
  initialMatches: MatchItem[];
  teams: Array<{ id: string; name: string }>;
}

export function MatchHistoryClient({
  initialMatches,
  teams,
}: MatchHistoryClientProps) {
  const isReadOnly = process.env.NEXT_PUBLIC_APP_READ_ONLY === "true";
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [selectedTeam, setSelectedTeam] = useState<string>("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Filtering & Sorting
  const filteredMatches = initialMatches
    .filter((m) => {
      const q = search.toLowerCase();
      const matchSearch =
        !search ||
        m.homeTeam.name.toLowerCase().includes(q) ||
        m.awayTeam.name.toLowerCase().includes(q) ||
        (m.title && m.title.toLowerCase().includes(q)) ||
        (m.location && m.location.toLowerCase().includes(q));

      const matchTeam =
        selectedTeam === "all" ||
        m.homeTeam.id === selectedTeam ||
        m.awayTeam.id === selectedTeam;

      const matchDate = new Date(m.date);
      let matchDateFilter = true;
      if (dateFrom) {
        matchDateFilter = matchDateFilter && matchDate >= new Date(dateFrom);
      }
      if (dateTo) {
        const to = new Date(dateTo);
        to.setHours(23, 59, 59, 999);
        matchDateFilter = matchDateFilter && matchDate <= to;
      }

      return matchSearch && matchTeam && matchDateFilter;
    })
    .sort((a, b) => {
      const timeA = new Date(a.date).getTime();
      const timeB = new Date(b.date).getTime();
      return sortOrder === "newest" ? timeB - timeA : timeA - timeB;
    });

  // Export to CSV
  const handleExportCSV = () => {
    if (filteredMatches.length === 0) return;

    const headers = [
      "Match ID",
      "Date",
      "Title",
      "Home Team",
      "Home Score",
      "Away Score",
      "Away Team",
      "Winner",
      "Venue",
      "Total Goals",
    ];

    const rows = filteredMatches.map((m) => {
      const winnerName =
        m.homeScore > m.awayScore
          ? m.homeTeam.name
          : m.awayScore > m.homeScore
          ? m.awayTeam.name
          : "Draw";

      return [
        m.id,
        new Date(m.date).toISOString().split("T")[0],
        `"${m.title || ""}"`,
        `"${m.homeTeam.name}"`,
        m.homeScore,
        m.awayScore,
        `"${m.awayTeam.name}"`,
        `"${winnerName}"`,
        `"${m.location || ""}"`,
        m.homeScore + m.awayScore,
      ].join(",");
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `football_hub_matches_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = async (m: MatchItem) => {
    if (
      !confirm(
        `Are you sure you want to delete ${m.homeTeam.name} vs ${m.awayTeam.name}?`
      )
    ) {
      return;
    }

    try {
      setDeletingId(m.id);
      await deleteMatch(m.id);
      router.refresh();
    } catch (err: any) {
      alert(err?.message || "Failed to delete match");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white font-display tracking-tight">
            Match History
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            Chronological records of all recorded football encounters.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            disabled={filteredMatches.length === 0}
            className="inline-flex items-center gap-2 rounded-2xl bg-surface/90 border border-white/[0.1] px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-surface hover:text-white disabled:opacity-40 transition-colors"
          >
            <Download className="h-4 w-4 text-electric-cyan" />
            <span>Export CSV</span>
          </button>

          {!isReadOnly && (<Link
            href="/matches/new"
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pitch via-pitch-hover to-pitch px-4 sm:px-5 py-2.5 text-xs font-black text-navy-950 shadow-glow hover:shadow-glowLg transition-all hover:scale-105 active:scale-95"
          >
            <Plus className="h-4 w-4 stroke-[3]" />
            <span>Create Match</span>
          </Link>)}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-4 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by team, title, or venue..."
            className="w-full rounded-2xl bg-surface border border-white/[0.08] pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none focus:border-pitch transition-colors"
          />
        </div>

        <div className="sm:col-span-3">
          <select
            value={selectedTeam}
            onChange={(e) => setSelectedTeam(e.target.value)}
            className="w-full rounded-2xl bg-surface border border-white/[0.08] px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-pitch transition-colors font-semibold"
          >
            <option value="all">All Teams</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-3 flex items-center gap-2">
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            placeholder="From"
            className="w-full rounded-2xl bg-surface border border-white/[0.08] px-3 py-2 text-xs text-white focus:outline-none focus:border-pitch font-mono"
            title="Filter from date"
          />
          <span className="text-slate-500 text-xs">-</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            placeholder="To"
            className="w-full rounded-2xl bg-surface border border-white/[0.08] px-3 py-2 text-xs text-white focus:outline-none focus:border-pitch font-mono"
            title="Filter to date"
          />
        </div>

        <div className="sm:col-span-2">
          <button
            type="button"
            onClick={() => setSortOrder(sortOrder === "newest" ? "oldest" : "newest")}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-2xl bg-surface border border-white/[0.08] py-2.5 px-3 text-xs font-bold text-slate-300 hover:text-white transition-colors"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-pitch" />
            <span>{sortOrder === "newest" ? "Newest" : "Oldest"}</span>
          </button>
        </div>
      </div>

      {/* Matches List */}
      {filteredMatches.length > 0 ? (
        <div className="space-y-3">
          {filteredMatches.map((match) => {
            const isDraw = match.homeScore === match.awayScore;
            const winner = isDraw
              ? null
              : match.homeScore > match.awayScore
              ? match.homeTeam
              : match.awayTeam;

            return (
              <div
                key={match.id}
                className="group relative overflow-hidden rounded-3xl bg-surface/85 border border-white/[0.08] p-4 sm:p-5 shadow-lg hover:border-pitch/40 hover:bg-surface transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 backdrop-blur-md"
              >
                {/* Left side: Date & Match Info */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 flex-1 min-w-0">
                  <div className="flex items-center gap-2 sm:flex-col sm:items-start shrink-0 w-28">
                    <span className="text-xs font-bold text-white font-mono">
                      {formatDate(match.date)}
                    </span>
                    {match.title && (
                      <span className="text-[11px] text-slate-400 truncate max-w-[110px]">
                        {match.title}
                      </span>
                    )}
                  </div>

                  {/* Match Teams & Scoreboard */}
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    {/* Home Team */}
                    <div className="flex items-center justify-end gap-2.5 flex-1 min-w-0">
                      <span className="text-sm sm:text-base font-bold text-white truncate text-right">
                        {match.homeTeam.name}
                      </span>
                      <div
                        className="h-8 w-8 rounded-xl flex items-center justify-center text-[10px] font-black text-white shrink-0 shadow-md border border-white/10"
                        style={{ backgroundColor: match.homeTeam.color }}
                      >
                        {match.homeTeam.shortName || match.homeTeam.name.slice(0, 3)}
                      </div>
                    </div>

                    {/* Score */}
                    <div className="px-4 py-1.5 rounded-2xl bg-navy-950 border border-white/[0.1] text-center shrink-0 shadow-inner">
                      <div className="text-base sm:text-lg font-black text-white font-display">
                        <span className={match.homeScore > match.awayScore ? "text-pitch" : ""}>
                          {match.homeScore}
                        </span>
                        <span className="text-slate-600 mx-1.5">:</span>
                        <span className={match.awayScore > match.homeScore ? "text-pitch" : ""}>
                          {match.awayScore}
                        </span>
                      </div>
                    </div>

                    {/* Away Team */}
                    <div className="flex items-center gap-2.5 flex-1 min-w-0">
                      <div
                        className="h-8 w-8 rounded-xl flex items-center justify-center text-[10px] font-black text-white shrink-0 shadow-md border border-white/10"
                        style={{ backgroundColor: match.awayTeam.color }}
                      >
                        {match.awayTeam.shortName || match.awayTeam.name.slice(0, 3)}
                      </div>
                      <span className="text-sm sm:text-base font-bold text-white truncate">
                        {match.awayTeam.name}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right side: Winner Badge & Actions */}
                <div className="flex items-center justify-between sm:justify-end gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-white/[0.06]">
                  <div className="shrink-0">
                    {isDraw ? (
                      <span className="rounded-xl bg-amber-400/15 text-amber-300 text-[11px] font-black px-2.5 py-1 border border-amber-400/30 font-mono">
                        Draw
                      </span>
                    ) : (
                      <span className="rounded-xl bg-pitch/15 text-pitch text-[11px] font-black px-2.5 py-1 border border-pitch/30 font-mono">
                        {winner?.shortName || winner?.name} Won
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Link
                      href={`/matches/${match.id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-navy-950 border border-white/[0.1] px-3.5 py-2 text-xs font-bold text-slate-200 hover:text-pitch hover:border-pitch/40 transition-colors"
                      title="View Summary"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span className="hidden md:inline">Summary</span>
                    </Link>

                    {!isReadOnly && (<Link
                      href={`/matches/${match.id}/edit`}
                      className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-navy-950 transition-colors"
                      title="Edit Match"
                    >
                      <Edit2 className="h-4 w-4" />
                    </Link>)}

                    {!isReadOnly && (<button
                      onClick={() => handleDelete(match)}
                      disabled={deletingId === match.id}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-navy-950 transition-colors"
                      title="Delete Match"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={History}
          title="No Match Records Found"
          description={
            search || selectedTeam !== "all" || dateFrom || dateTo
              ? "No recorded matches match your active search or filters."
              : "No matches have been saved yet. Record your first game."
          }
          actionLabel={isReadOnly ? undefined : "Record New Match"}
          actionHref={isReadOnly ? undefined : "/matches/new"}
        />
      )}
    </div>
  );
}
