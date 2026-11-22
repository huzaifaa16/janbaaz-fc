"use client";

import Link from "next/link";
import { Menu, Plus, Shield, Users, Trophy, LineChart, Shirt } from "lucide-react";

interface NavbarProps {
  onOpenSidebar: () => void;
}

export function Navbar({ onOpenSidebar }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-20 w-full items-center justify-between border-b border-white/[0.08] bg-navy-950/80 px-4 sm:px-8 backdrop-blur-2xl">
      <div className="flex items-center gap-4">
        <button
          onClick={onOpenSidebar}
          className="rounded-2xl border border-white/[0.1] bg-surface/80 p-2.5 text-slate-300 hover:bg-surface hover:text-white lg:hidden transition-all"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="hidden sm:block">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-white tracking-wide">
              Match Command Center
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-pitch animate-ping" />
          </div>
          <div className="text-xs text-slate-400">
            Real-time football match management & career records
          </div>
        </div>
      </div>

      {/* Quick Navigation Chips */}
      <div className="flex items-center gap-3">
        <Link
          href="/teams"
          className="hidden md:flex items-center gap-2 rounded-xl border border-white/[0.08] bg-surface/60 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-surface hover:text-white transition-all hover:border-pitch/30"
        >
          <Shield className="h-3.5 w-3.5 text-pitch" />
          <span>Teams</span>
        </Link>

        <Link
          href="/players"
          className="hidden md:flex items-center gap-2 rounded-xl border border-white/[0.08] bg-surface/60 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-surface hover:text-white transition-all hover:border-pitch/30"
        >
          <Users className="h-3.5 w-3.5 text-electric-cyan" />
          <span>Players</span>
        </Link>

        <Link
          href="/leaderboard"
          className="hidden md:flex items-center gap-2 rounded-xl border border-white/[0.08] bg-surface/60 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-surface hover:text-white transition-all hover:border-amber-400/30"
        >
          <Trophy className="h-3.5 w-3.5 text-amber-400" />
          <span>Leaderboard</span>
        </Link>

        <Link
          href="/analytics"
          className="hidden lg:flex items-center gap-2 rounded-xl border border-white/[0.08] bg-surface/60 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-surface hover:text-white transition-all hover:border-pitch/30"
        >
          <LineChart className="h-3.5 w-3.5 text-pitch" />
          <span>Analytics</span>
        </Link>

        <Link
          href="/lineup"
          className="hidden xl:flex items-center gap-2 rounded-xl border border-white/[0.08] bg-surface/60 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-surface hover:text-white transition-all hover:border-pitch/30"
        >
          <Shirt className="h-3.5 w-3.5 text-pitch" />
          <span>Lineup</span>
        </Link>

        <Link
          href="/matches/new"
          className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pitch via-pitch-hover to-pitch px-4 sm:px-5 py-2.5 text-xs font-black text-navy-950 shadow-glow hover:shadow-glowLg transition-all hover:scale-105 active:scale-95"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          <span>New Match</span>
        </Link>
      </div>
    </header>
  );
}
