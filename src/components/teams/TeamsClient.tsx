"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Search, Shield, Users, Trophy, ArrowRight } from "lucide-react";
import { TeamFormModal } from "./TeamFormModal";
import { EmptyState } from "@/components/ui/EmptyState";

interface TeamItem {
  id: string;
  name: string;
  shortName: string | null;
  color: string;
  logoUrl: string | null;
  _count: {
    players: number;
    homeMatches: number;
    awayMatches: number;
  };
}

export function TeamsClient({ initialTeams }: { initialTeams: TeamItem[] }) {
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const isReadOnly = process.env.NEXT_PUBLIC_APP_READ_ONLY === "true";

  const filteredTeams = initialTeams.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      (t.shortName && t.shortName.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white font-display tracking-tight">
            Football Clubs
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            Manage clubs, colors, logos, and squad rosters.
          </p>
        </div>

        {!isReadOnly && <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pitch via-pitch-hover to-pitch px-4 sm:px-5 py-2.5 text-xs font-black text-navy-950 shadow-glow hover:shadow-glowLg transition-all hover:scale-105 active:scale-95"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          <span>Add New Club</span>
        </button>}
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search teams by name or code..."
          className="w-full rounded-2xl bg-surface border border-white/[0.08] pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none focus:border-pitch transition-colors"
        />
      </div>

      {/* Teams Grid */}
      {filteredTeams.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTeams.map((team) => {
            const totalMatches = team._count.homeMatches + team._count.awayMatches;

            return (
              <Link
                key={team.id}
                href={`/teams/${team.id}`}
                className="group relative overflow-hidden rounded-3xl bg-surface/85 border border-white/[0.08] p-6 shadow-xl hover:border-pitch/50 transition-all hover:shadow-2xl hover:-translate-y-1 flex flex-col justify-between backdrop-blur-xl"
              >
                {/* Accent stripe */}
                <div
                  className="absolute top-0 left-0 right-0 h-1.5 opacity-90 group-hover:opacity-100 transition-opacity"
                  style={{ backgroundColor: team.color }}
                />

                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div
                        className="h-14 w-14 rounded-2xl flex items-center justify-center font-black text-white shadow-xl text-lg shrink-0 group-hover:scale-105 transition-transform border border-white/20"
                        style={{ backgroundColor: team.color }}
                      >
                        {team.shortName || team.name.slice(0, 3).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="text-base font-black text-white group-hover:text-pitch transition-colors font-display">
                          {team.name}
                        </h3>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="font-mono text-xs text-slate-400 font-bold bg-navy-950 px-2 py-0.5 rounded-lg border border-white/[0.06]">
                            {team.shortName || "FC"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Stats Pill Row */}
                  <div className="grid grid-cols-2 gap-3 mt-6 pt-4 border-t border-white/[0.06]">
                    <div className="rounded-2xl bg-navy-950/70 p-3.5 border border-white/[0.06]">
                      <div className="flex items-center gap-1.5 text-slate-400 text-xs mb-1 font-semibold">
                        <Users className="h-3.5 w-3.5 text-pitch" />
                        <span>Squad</span>
                      </div>
                      <div className="text-xl font-black text-white font-display">
                        {team._count.players}
                      </div>
                    </div>

                    <div className="rounded-2xl bg-navy-950/70 p-3.5 border border-white/[0.06]">
                      <div className="flex items-center gap-1.5 text-slate-400 text-xs mb-1 font-semibold">
                        <Trophy className="h-3.5 w-3.5 text-amber-400" />
                        <span>Matches</span>
                      </div>
                      <div className="text-xl font-black text-white font-display">
                        {totalMatches}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs font-bold text-slate-400 group-hover:text-pitch transition-colors">
                  <span>View Squad & Stats</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={Shield}
          title="No Teams Found"
          description={
            search
              ? "No football teams match your search keyword."
              : "No teams have been registered yet. Create your first club to get started."
          }
          actionLabel={isReadOnly ? undefined : "Register Football Team"}
          onAction={isReadOnly ? undefined : () => setModalOpen(true)}
        />
      )}

      {/* Create Team Modal */}
      {!isReadOnly && <TeamFormModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />}
    </div>
  );
}
