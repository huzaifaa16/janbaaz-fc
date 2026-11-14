import Link from "next/link";
import {
  Trophy,
  Shield,
  Users,
  Target,
  Plus,
  ArrowRight,
  Flame,
  Calendar,
  MapPin,
  Sparkles,
  Zap,
} from "lucide-react";
import { getDashboardStats } from "@/lib/actions";
import { StatCard } from "@/components/ui/StatCard";
import { GoalsChart } from "@/components/dashboard/GoalsChart";
import { DemoDataBanner } from "@/components/ui/DemoDataBanner";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div className="space-y-8">
      {/* Welcome & Action Header with Stadium Lighting Effect */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-surface via-navy-850 to-surface border border-white/[0.08] p-6 sm:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-pitch/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-electric-cyan/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-2.5 w-2.5 rounded-full bg-pitch animate-ping" />
              <span className="text-xs font-black tracking-widest text-pitch uppercase font-mono">
                Football Analytics Engine
              </span>
            </div>
            <h1 className="mt-2 text-2xl sm:text-4xl font-black text-white font-display tracking-tight">
              Match Command Dashboard
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
              Real-time squad rosters, dynamic hat-trick tracking, league standings, and broadcast match summaries.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/matches/new"
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pitch via-pitch-hover to-pitch px-5 py-3 text-xs sm:text-sm font-black text-navy-950 shadow-glow hover:shadow-glowLg transition-all hover:scale-105 active:scale-95"
            >
              <Plus className="h-4 w-4 stroke-[3]" />
              <span>Record New Match</span>
            </Link>

            <Link
              href="/statistics"
              className="inline-flex items-center gap-2 rounded-2xl bg-surface/90 border border-white/[0.1] px-4 py-3 text-xs sm:text-sm font-semibold text-slate-200 hover:text-white hover:bg-surface hover:border-pitch/40 transition-all"
            >
              <Zap className="h-4 w-4 text-pitch" />
              <span>Head-to-Head</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Demo Banner if zero matches */}
      {stats.totalMatches === 0 && <DemoDataBanner />}

      {/* 4 Primary Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard
          label="Total Matches"
          value={stats.totalMatches}
          icon={Trophy}
          subtext="Saved fixtures"
          accentColor="pitch"
        />
        <StatCard
          label="Registered Teams"
          value={stats.totalTeams}
          icon={Shield}
          subtext="Active clubs"
          accentColor="cyan"
        />
        <StatCard
          label="Squad Players"
          value={stats.totalPlayers}
          icon={Users}
          subtext="Roster athletes"
          accentColor="amber"
        />
        <StatCard
          label="Career Goals"
          value={stats.totalGoals}
          icon={Target}
          subtext="Total strikes"
          accentColor="rose"
        />
      </div>

      {/* Latest Match Highlight & Goals Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Latest Match Spotlight */}
        <div className="lg:col-span-5 flex flex-col rounded-3xl bg-surface/85 border border-white/[0.08] p-6 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/[0.06]">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-pitch animate-pulse" />
              <h2 className="text-xs font-black uppercase tracking-widest text-slate-300 font-mono">
                Latest Encounter
              </h2>
            </div>
            {stats.latestMatch && (
              <span className="text-xs font-semibold text-pitch font-mono">
                {formatDate(stats.latestMatch.date)}
              </span>
            )}
          </div>

          {stats.latestMatch ? (
            <div className="flex-1 flex flex-col justify-between">
              <div>
                {/* Scoreboard Widget */}
                <div className="rounded-2xl bg-navy-950/90 border border-white/[0.08] p-5 my-2 shadow-inner">
                  <div className="grid grid-cols-7 items-center text-center gap-2">
                    {/* Home Team */}
                    <div className="col-span-3 flex flex-col items-center">
                      <div
                        className="h-14 w-14 rounded-2xl flex items-center justify-center font-black text-white shadow-xl text-lg border border-white/20"
                        style={{ backgroundColor: stats.latestMatch.homeTeam.color || "#00F59B" }}
                      >
                        {stats.latestMatch.homeTeam.shortName ||
                          stats.latestMatch.homeTeam.name.slice(0, 3)}
                      </div>
                      <span className="mt-2 text-sm font-bold text-white line-clamp-1">
                        {stats.latestMatch.homeTeam.name}
                      </span>
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">
                        Home
                      </span>
                    </div>

                    {/* Score */}
                    <div className="col-span-1 flex flex-col items-center justify-center">
                      <div className="flex items-center gap-1.5 text-3xl sm:text-4xl font-black text-white font-display">
                        <span className="text-pitch">{stats.latestMatch.homeScore}</span>
                        <span className="text-slate-600">:</span>
                        <span className="text-pitch">{stats.latestMatch.awayScore}</span>
                      </div>
                      <span className="mt-1 rounded-full bg-surface px-2 py-0.5 text-[10px] font-bold text-pitch border border-pitch/20 font-mono">
                        FT
                      </span>
                    </div>

                    {/* Away Team */}
                    <div className="col-span-3 flex flex-col items-center">
                      <div
                        className="h-14 w-14 rounded-2xl flex items-center justify-center font-black text-white shadow-xl text-lg border border-white/20"
                        style={{ backgroundColor: stats.latestMatch.awayTeam.color || "#38BDF8" }}
                      >
                        {stats.latestMatch.awayTeam.shortName ||
                          stats.latestMatch.awayTeam.name.slice(0, 3)}
                      </div>
                      <span className="mt-2 text-sm font-bold text-white line-clamp-1">
                        {stats.latestMatch.awayTeam.name}
                      </span>
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">
                        Away
                      </span>
                    </div>
                  </div>

                  {/* Automatic Match Leader */}
                  <div className="mt-4 rounded-xl border border-white/[0.08] bg-surface/70 px-4 py-3 text-center">
                    {stats.latestMatch.homeScore === stats.latestMatch.awayScore ? (
                      <span className="text-sm font-black text-amber-400">
                        Match Drawn ? Both Teams Level
                      </span>
                    ) : (
                      <>
                        <div className="text-sm font-black text-pitch">
                          {stats.latestMatch.homeScore > stats.latestMatch.awayScore
                            ? stats.latestMatch.homeTeam.name
                            : stats.latestMatch.awayTeam.name} Leading
                        </div>
                        <div className="mt-1 text-xs font-semibold text-slate-400">
                          Leading by {Math.abs(stats.latestMatch.homeScore - stats.latestMatch.awayScore)} {Math.abs(stats.latestMatch.homeScore - stats.latestMatch.awayScore) === 1 ? "goal" : "goals"}
                        </div>
                      </>
                    )}
                  </div>

                  {/* Head-to-Head Record */}
                  {stats.latestMatch && (
                    <div className="mt-4 rounded-xl border border-white/[0.08] bg-surface/70 p-4">
                      <div className="mb-3 text-center text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                        Head-to-Head Record · Total Clashes
                      </div>
                      <div className="grid grid-cols-3 items-center gap-2 text-center">
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold text-white">{stats.latestMatch.homeTeam.name}</div>
                          <div className="mt-1 text-2xl font-black text-pitch font-display">{stats.headToHead.homeTeamWins}</div>
                          <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Wins</div>
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-400">Draws</div>
                          <div className="mt-1 text-2xl font-black text-amber-400 font-display">{stats.headToHead.draws}</div>
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold text-white">{stats.latestMatch.awayTeam.name}</div>
                          <div className="mt-1 text-2xl font-black text-pitch font-display">{stats.headToHead.awayTeamWins}</div>
                          <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Wins</div>
                        </div>
                      </div>
                      <div className="mt-3 border-t border-white/[0.08] pt-2 text-center text-xs font-bold text-slate-400">
                        {stats.headToHead.totalClashes} Total Clashes
                      </div>
                    </div>
                  )}

                  {/* Goalscorers brief list */}
                  {stats.latestMatch.goals.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-white/[0.06]">
                      <div className="text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider">
                        Goalscorers
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {stats.latestMatch.goals.map((g, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 rounded-lg bg-surface/90 px-2 py-1 text-xs text-slate-300 border border-white/[0.08]"
                          >
                            <span className="font-semibold text-white">{g.player.name}</span>
                            {g.minute && (
                              <span className="text-pitch font-mono font-bold text-[11px]">
                                {g.minute}&apos;
                              </span>
                            )}
                            {g.isOwnGoal && (
                              <span className="text-rose-400 text-[10px] font-bold">(OG)</span>
                            )}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {stats.latestMatch.location && (
                  <div className="flex items-center gap-2 mt-3 text-xs text-slate-400">
                    <MapPin className="h-3.5 w-3.5 text-pitch" />
                    <span>{stats.latestMatch.location}</span>
                  </div>
                )}
              </div>

              <div className="mt-5 pt-3 border-t border-white/[0.06]">
                <Link
                  href={`/matches/${stats.latestMatch.id}`}
                  className="flex items-center justify-between text-xs font-bold text-pitch hover:text-pitch-hover transition-colors group"
                >
                  <span>Broadcast Summary & Export PNG Card</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
              <Trophy className="h-10 w-10 text-slate-600 mb-2" />
              <p className="text-xs text-slate-400">No match records yet.</p>
              <Link
                href="/matches/new"
                className="mt-3 text-xs font-bold text-pitch hover:underline"
              >
                Record your first match &rarr;
              </Link>
            </div>
          )}
        </div>

        {/* Goals Scored Distribution Chart */}
        <div className="lg:col-span-7 rounded-3xl bg-surface/85 border border-white/[0.08] p-6 shadow-2xl backdrop-blur-xl flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
            <div>
              <h2 className="text-xs font-black uppercase tracking-widest text-slate-300 font-mono">
                Goals Per Fixture
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Total goals recorded over latest fixtures
              </p>
            </div>
            <Link
              href="/statistics"
              className="text-xs font-bold text-pitch hover:underline flex items-center gap-1 group"
            >
              <span>Full Standings</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <GoalsChart data={stats.chartData} />
        </div>
      </div>

      {/* Top 5 Goal Scorers & Recent Matches Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Top 5 Goal Scorers */}
        <div className="lg:col-span-5 rounded-3xl bg-surface/85 border border-white/[0.08] p-6 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/[0.06]">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-amber-400" />
              <h2 className="text-xs font-black uppercase tracking-widest text-slate-300 font-mono">
                Golden Boot Race
              </h2>
            </div>
            <Link
              href="/leaderboard"
              className="text-xs font-bold text-pitch hover:underline flex items-center gap-1 group"
            >
              <span>Podium</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {stats.topScorers.length > 0 ? (
            <div className="space-y-2.5">
              {stats.topScorers.map((scorer, index) => {
                const rankColor =
                  index === 0
                    ? "bg-amber-400/20 text-amber-300 border-amber-400/40 shadow-glowAmber"
                    : index === 1
                    ? "bg-slate-300/20 text-slate-200 border-slate-300/40"
                    : index === 2
                    ? "bg-amber-700/20 text-amber-400 border-amber-700/40"
                    : "bg-surface text-slate-400 border-white/[0.08]";

                return (
                  <Link
                    key={scorer.id}
                    href={`/players/${scorer.id}`}
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-navy-950/60 border border-white/[0.06] hover:border-pitch/40 hover:bg-navy-950 transition-all group"
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-xl text-xs font-black border ${rankColor}`}
                      >
                        {index + 1}
                      </span>
                      <div>
                        <div className="text-sm font-bold text-white group-hover:text-pitch transition-colors">
                          {scorer.name}
                        </div>
                        <div className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                          <span
                            className="inline-block h-2 w-2 rounded-full"
                            style={{ backgroundColor: scorer.teamColor }}
                          />
                          <span>{scorer.teamName}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-base font-black text-pitch font-display">
                        {scorer.goals}{" "}
                        <span className="text-xs font-normal text-slate-400">goals</span>
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {scorer.goalsPerMatch} / match
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-slate-400">
              No goal records available yet.
            </div>
          )}
        </div>

        {/* Recent Match History */}
        <div className="lg:col-span-7 rounded-3xl bg-surface/85 border border-white/[0.08] p-6 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/[0.06]">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-electric-cyan" />
              <h2 className="text-xs font-black uppercase tracking-widest text-slate-300 font-mono">
                Match Timeline
              </h2>
            </div>
            <Link
              href="/matches"
              className="text-xs font-bold text-pitch hover:underline flex items-center gap-1 group"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {stats.recentMatches.length > 0 ? (
            <div className="space-y-2.5">
              {stats.recentMatches.map((m) => (
                <Link
                  key={m.id}
                  href={`/matches/${m.id}`}
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-navy-950/60 border border-white/[0.06] hover:border-pitch/40 hover:bg-navy-950 transition-all group"
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <span className="text-xs font-semibold text-slate-400 w-20 shrink-0 font-mono">
                      {formatDate(m.date)}
                    </span>

                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <span className="text-sm font-bold text-white truncate max-w-[140px] text-right">
                        {m.homeTeam.name}
                      </span>
                      <div className="flex flex-col items-center gap-1 shrink-0">
                        <span className="px-3 py-1 rounded-xl bg-surface text-xs font-black text-pitch font-display border border-white/[0.1] shadow-inner">
                          {m.homeScore} - {m.awayScore}
                        </span>
                        {m.homeScore === m.awayScore ? (
                          <span className="text-[9px] font-bold text-amber-400">Match Drawn</span>
                        ) : (
                          <span className="text-[9px] font-bold text-pitch text-center">
                            {m.homeScore > m.awayScore ? m.homeTeam.name : m.awayTeam.name} Leading · By {Math.abs(m.homeScore - m.awayScore)} {Math.abs(m.homeScore - m.awayScore) === 1 ? "Goal" : "Goals"}
                          </span>
                        )}
                      </div>
                      <span className="text-sm font-bold text-white truncate max-w-[140px]">
                        {m.awayTeam.name}
                      </span>
                    </div>
                  </div>

                  <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-pitch transition-colors ml-3 group-hover:translate-x-1" />
                </Link>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-slate-400">
              No recent matches recorded.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
