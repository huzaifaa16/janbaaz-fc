"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Search, Users, Target, Shield, ArrowRight } from "lucide-react";
import { PlayerFormModal } from "./PlayerFormModal";
import { EmptyState } from "@/components/ui/EmptyState";

interface PlayerItem {
  id: string;
  name: string;
  jerseyNumber: number | null;
  position: string | null;
  teamId: string;
  team: {
    id: string;
    name: string;
    shortName: string | null;
    color: string;
  };
  _count: {
    participations: number;
    goalsScored: number;
  };
}

interface TeamOption {
  id: string;
  name: string;
}

export function PlayersClient({
  initialPlayers,
  teams,
}: {
  initialPlayers: PlayerItem[];
  teams: TeamOption[];
}) {
  const [players, setPlayers] = useState<PlayerItem[]>(initialPlayers);
  const [search, setSearch] = useState("");
  const [selectedTeam, setSelectedTeam] = useState<string>("all");
  const [selectedPosition, setSelectedPosition] = useState<string>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const isReadOnly = process.env.NEXT_PUBLIC_APP_READ_ONLY === "true";

  const filteredPlayers = initialPlayers.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.team.name.toLowerCase().includes(search.toLowerCase());

    const matchesTeam = selectedTeam === "all" || p.teamId === selectedTeam;
    const matchesPos = selectedPosition === "all" || p.position === selectedPosition;

    return matchesSearch && matchesTeam && matchesPos;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white font-display tracking-tight">
            Football Players
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            Roster management, individual statistics, and career performances.
          </p>
        </div>

        {!isReadOnly && <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pitch via-pitch-hover to-pitch px-4 sm:px-5 py-2.5 text-xs font-black text-navy-950 shadow-glow hover:shadow-glowLg transition-all hover:scale-105 active:scale-95"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          <span>Register New Player</span>
        </button>}
      </div>

      {/* Filters & Search Row */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-6 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search players by name..."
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

        <div className="sm:col-span-3">
          <select
            value={selectedPosition}
            onChange={(e) => setSelectedPosition(e.target.value)}
            className="w-full rounded-2xl bg-surface border border-white/[0.08] px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-pitch transition-colors font-semibold"
          >
            <option value="all">All Positions</option>
            <option value="GK">Goalkeeper (GK)</option>
            <option value="DEF">Defender (DEF)</option>
            <option value="MID">Midfielder (MID)</option>
            <option value="FWD">Forward (FWD)</option>
          </select>
        </div>
      </div>

      {/* Players Grid */}
      {filteredPlayers.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filteredPlayers.map((player) => {
            const matchesPlayed = player._count.participations;
            const goals = player._count.goalsScored;
            const ratio = matchesPlayed > 0 ? (goals / matchesPlayed).toFixed(2) : "0.00";

            return (
              <Link
                key={player.id}
                href={`/players/${player.id}`}
                className="group relative overflow-hidden rounded-3xl bg-surface/85 border border-white/[0.08] p-5 shadow-lg hover:border-pitch/50 transition-all hover:shadow-2xl hover:-translate-y-1 flex flex-col justify-between backdrop-blur-xl"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-950 border border-white/[0.1] font-mono text-sm font-black text-pitch shadow-inner">
                        {player.jerseyNumber ? `#${player.jerseyNumber}` : "-"}
                      </span>
                      <div>
                        <h3 className="text-base font-bold text-white group-hover:text-pitch transition-colors">
                          {player.name}
                        </h3>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="rounded-md bg-navy-950 px-2 py-0.5 text-[10px] font-bold text-slate-300 border border-white/[0.06] uppercase font-mono">
                            {player.position || "PLAYER"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Team Tag */}
                    <div
                      className="px-2.5 py-1 rounded-xl text-xs font-bold text-white shadow-md flex items-center gap-1.5 shrink-0 border border-white/10"
                      style={{ backgroundColor: player.team.color }}
                    >
                      <span>{player.team.shortName || player.team.name.slice(0, 3)}</span>
                    </div>
                  </div>

                  {/* Player Stats Bar */}
                  <div className="grid grid-cols-3 gap-2 mt-5 pt-3 border-t border-white/[0.06]">
                    <div className="rounded-2xl bg-navy-950/70 p-2.5 border border-white/[0.06] text-center">
                      <div className="text-[10px] text-slate-400 font-bold uppercase font-mono">Goals</div>
                      <div className="text-lg font-black text-pitch font-display mt-0.5">
                        {goals}
                      </div>
                    </div>

                    <div className="rounded-2xl bg-navy-950/70 p-2.5 border border-white/[0.06] text-center">
                      <div className="text-[10px] text-slate-400 font-bold uppercase font-mono">Matches</div>
                      <div className="text-lg font-black text-white font-display mt-0.5">
                        {matchesPlayed}
                      </div>
                    </div>

                    <div className="rounded-2xl bg-navy-950/70 p-2.5 border border-white/[0.06] text-center">
                      <div className="text-[10px] text-slate-400 font-bold uppercase font-mono">Ratio</div>
                      <div className="text-lg font-black text-amber-400 font-display mt-0.5">
                        {ratio}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs font-bold text-slate-400 group-hover:text-pitch transition-colors">
                  <span>View Full Career Profile</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={Users}
          title="No Players Found"
          description={
            search || selectedTeam !== "all" || selectedPosition !== "all"
              ? "No players match your active filters."
              : "No players have been registered yet. Add players to teams to begin."
          }
          actionLabel={isReadOnly ? undefined : "Register Player"}
          onAction={isReadOnly ? undefined : () => setModalOpen(true)}
        />
      )}

      {/* Modal */}
      {!isReadOnly && <PlayerFormModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />}
    </div>
  );
}
