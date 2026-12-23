"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Shield,
  Users,
  PlusCircle,
  History,
  Trophy,
  BarChart3,
  CalendarDays,
  Settings,
  X,
  Flame,
  Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/wasi-xi", label: "Wasi XI", icon: Shield },
  { href: "/sana-xi", label: "Sana XI", icon: Shield },
  { href: "/teams", label: "Teams", icon: Shield },
  { href: "/players", label: "Players", icon: Users },
  { href: "/seasons", label: "Seasons", icon: CalendarDays },
  { href: "/matches/new", label: "New Match", icon: PlusCircle, highlight: true },
  { href: "/matches", label: "Match History", icon: History },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/statistics", label: "Statistics & H2H", icon: BarChart3 },
  { href: "/analytics", label: "Analytics", icon: Activity },
  { href: "/settings", label: "Settings & Backup", icon: Settings },
];

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const isReadOnly = process.env.NEXT_PUBLIC_APP_READ_ONLY === "true";

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-md lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar container */}
      <aside
        className={cn(
          "fixed top-0 bottom-0 left-0 z-50 flex w-72 flex-col bg-navy-950/95 border-r border-white/[0.08] backdrop-blur-2xl transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 shadow-2xl",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Brand Header */}
        <div className="flex h-20 items-center justify-between px-6 border-b border-white/[0.08]">
          <Link
            href="/"
            onClick={onClose}
            className="flex items-center gap-3 group"
          >
            <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-pitch-dark via-pitch to-pitch-hover text-navy-950 shadow-glow group-hover:scale-105 transition-all">
              <Flame className="h-6 w-6 text-navy-950 fill-navy-950" />
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pitch opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-pitch"></span>
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-black text-xl tracking-tight text-white">
                  Football<span className="text-pitch neon-text">Hub</span>
                </span>
                <span className="rounded-full bg-pitch/15 px-2 py-0.5 text-[10px] font-extrabold text-pitch border border-pitch/30 uppercase tracking-widest">
                  PRO
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">Match Analytics & Squads</p>
            </div>
          </Link>

          <button
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-surface hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-4 py-6">
          <div className="px-3 pb-2 text-[11px] font-bold tracking-widest text-slate-400 uppercase">
            Menu
          </div>

          {navItems.filter((item) => !isReadOnly || (item.href !== "/matches/new" && item.href !== "/settings")).map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(item.href + "/");

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "relative group flex items-center gap-3.5 rounded-2xl px-3.5 py-3 text-sm font-semibold transition-all duration-200",
                  isActive
                    ? "bg-pitch/15 text-white border border-pitch/40 shadow-glow"
                    : item.highlight
                    ? "bg-pitch text-navy-950 font-bold hover:bg-pitch-hover shadow-glow"
                    : "text-slate-300 hover:bg-surface/80 hover:text-white"
                )}
              >
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 rounded-r-full bg-pitch shadow-glow" />
                )}

                <Icon
                  className={cn(
                    "h-5 w-5 transition-transform group-hover:scale-110",
                    isActive
                      ? "text-pitch"
                      : item.highlight
                      ? "text-navy-950"
                      : "text-slate-400 group-hover:text-pitch"
                  )}
                />
                <span className="flex-1">{item.label}</span>
                {item.highlight && !isActive && (
                  <span className="text-[10px] bg-navy-950 text-pitch px-2 py-0.5 rounded-full font-extrabold uppercase">
                    Record
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Live Engine Status */}
        <div className="p-4 border-t border-white/[0.08]">
          <div className="rounded-2xl bg-surface/60 border border-white/[0.06] p-4 backdrop-blur-md">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-pitch animate-pulse" />
                <span className="text-xs font-bold text-slate-200">PostgreSQL Engine</span>
              </div>
              <span className="text-[10px] text-pitch font-mono font-bold bg-pitch/10 px-1.5 py-0.5 rounded">
                Active
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Connected cloud database. Ready for matches & statistics.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}

