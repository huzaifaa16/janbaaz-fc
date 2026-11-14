"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  MapPin,
  Clock,
  Plus,
  Trash2,
  Trophy,
  Flame,
  AlertCircle,
  Loader2,
  Sparkles,
  Shield,
  Zap,
  ListOrdered,
} from "lucide-react";
import { createMatch, updateMatch } from "@/lib/actions";

interface TeamWithPlayers {
  id: string;
  name: string;
  shortName: string | null;
  color: string;
  players: Array<{
    id: string;
    name: string;
    jerseyNumber: number | null;
    position: string | null;
  }>;
}

interface MatchFormProps {
  teams: TeamWithPlayers[];
  initialMatch?: any; // For editing
  seasons?: Array<{ id: string; name: string }>;
}

interface GoalEventState {
  id: string;
  teamId: string;
  playerId: string;
  minute: string;
  isOwnGoal: boolean;
}

export function MatchForm({ teams, initialMatch, seasons = [] }: MatchFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialMatch);
  const isReadOnly = process.env.NEXT_PUBLIC_APP_READ_ONLY === "true";

  // Form Fields
  const [date, setDate] = useState<string>(
    initialMatch?.date
      ? new Date(initialMatch.date).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0]
  );
  const [seasonId, setSeasonId] = useState<string>(
    initialMatch?.seasonId || ""
  );
  const [title, setTitle] = useState<string>(initialMatch?.title || "");
  const [location, setLocation] = useState<string>(initialMatch?.location || "");
  const [notes, setNotes] = useState<string>(initialMatch?.notes || "");

  const [homeTeamId, setHomeTeamId] = useState<string>(
    initialMatch?.homeTeamId || (teams.length > 0 ? teams[0].id : "")
  );
  const [awayTeamId, setAwayTeamId] = useState<string>(
    initialMatch?.awayTeamId || (teams.length > 1 ? teams[1].id : "")
  );

  // Entry Mode: 'quick' (tally per player) vs 'events' (minute-by-minute)
  const [entryMode, setEntryMode] = useState<"quick" | "events">("quick");

  // Detailed Events State
  const [goals, setGoals] = useState<GoalEventState[]>(() => {
    if (initialMatch?.goals) {
      return initialMatch.goals.map((g: any, i: number) => ({
        id: g.id || String(i),
        teamId: g.teamId,
        playerId: g.playerId,
        minute: g.minute || "",
        isOwnGoal: Boolean(g.isOwnGoal),
      }));
    }
    return [];
  });

  // Quick Tally State: mapping playerId -> count
  const [quickTallies, setQuickTallies] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    if (initialMatch?.goals) {
      for (const g of initialMatch.goals) {
        if (!g.isOwnGoal) {
          map[g.playerId] = (map[g.playerId] || 0) + 1;
        }
      }
    }
    return map;
  });

  // Playing squad: preserve existing match participants when editing
  const [participatingPlayerIds, setParticipatingPlayerIds] =
    useState<string[]>(() =>
      initialMatch?.participations?.map(
        (p: { playerId: string }) => p.playerId
      ) || []
    );

  const toggleParticipation = (playerId: string) => {
    setParticipatingPlayerIds((prev) =>
      prev.includes(playerId)
        ? prev.filter((id) => id !== playerId)
        : [...prev, playerId]
    );
  };
  // DYNAMIC MATCH SQUADS V1
  const [matchSquads, setMatchSquads] = useState<Record<string, string>>(() => Object.fromEntries((initialMatch?.participations || []).map((p: { playerId: string; teamId: string }) => [p.playerId, p.teamId])));
  const allRegisteredPlayers = useMemo(() => teams.flatMap(t => t.players), [teams]);
  // SQUAD SEARCH FEATURE
  const [squadSearch, setSquadSearch] = useState<Record<string, string>>({});
  // QUICK_OWN_GOALS_V1
  const [quickOwnGoals, setQuickOwnGoals] =
    useState<Record<string, number>>(() => {
      const counts: Record<string, number> = {};
      for (const g of initialMatch?.goals || []) {
        if (g.isOwnGoal) {
          counts[g.playerId] = (counts[g.playerId] || 0) + 1;
        }
      }
      return counts;
    });

  const changeOwnGoals = (playerId: string, delta: number) => {
    setQuickOwnGoals((prev) => ({
      ...prev,
      [playerId]: Math.max(0, (prev[playerId] || 0) + delta),
    }));
  };
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Selected Team Objects
  const homeTeam = useMemo(
    () => teams.find((t) => t.id === homeTeamId),
    [teams, homeTeamId]
  );
  const awayTeam = useMemo(
    () => teams.find((t) => t.id === awayTeamId),
    [teams, awayTeamId]
  );

  const homeMatchPlayers = allRegisteredPlayers.filter(p => matchSquads[p.id] === homeTeamId);
  const awayMatchPlayers = allRegisteredPlayers.filter(p => matchSquads[p.id] === awayTeamId);

  // Derive consolidated goals list depending on active mode
  const activeGoals = useMemo<GoalEventState[]>(() => {
    if (entryMode === "events") {
      return goals;
    }

    const result: GoalEventState[] = [];

    // Home Team Players
    if (homeTeam) {
      for (const player of homeMatchPlayers) {
        const count = quickTallies[player.id] || 0;
        for (let i = 0; i < count; i++) {
          result.push({
            id: `quick-${player.id}-${i}`,
            teamId: homeTeam.id,
            playerId: player.id,
            minute: "",
            isOwnGoal: false,
          });
        }
      }
    }

    // Away Team Players
    if (awayTeam) {
      for (const player of awayMatchPlayers) {
        const count = quickTallies[player.id] || 0;
        for (let i = 0; i < count; i++) {
          result.push({
            id: `quick-${player.id}-${i}`,
            teamId: awayTeam.id,
            playerId: player.id,
            minute: "",
            isOwnGoal: false,
          });
        }
      }
    }

    // Add own goals to the opponent's score.
    for (const team of [homeTeam, awayTeam]) {
      if (!team) continue;

      const opponentId =
        team.id === homeTeamId ? awayTeamId : homeTeamId;

      for (const player of (team.id === homeTeamId ? homeMatchPlayers : awayMatchPlayers)) {
        const count = quickOwnGoals[player.id] || 0;

        for (let i = 0; i < count; i++) {
          result.push({
            id: `og-${player.id}-${i}`,
            teamId: opponentId,
            playerId: player.id,
            minute: "",
            isOwnGoal: true,
          });
        }
      }
    }
    return result;
  }, [entryMode, goals, quickTallies, quickOwnGoals, homeTeam, awayTeam, homeTeamId, awayTeamId, homeMatchPlayers, awayMatchPlayers]);

  // Calculated Live Scores
  const liveScores = useMemo(() => {
    let home = 0;
    let away = 0;

    for (const g of activeGoals) {
      if (g.teamId === homeTeamId) home++;
      else if (g.teamId === awayTeamId) away++;
    }

    return { home, away };
  }, [activeGoals, homeTeamId, awayTeamId]);

  // Hat-trick detector
  const hatTricks = useMemo(() => {
    const counts: Record<string, { count: number; name: string; team: string }> = {};

    for (const g of activeGoals) {
      if (g.isOwnGoal) continue;
      const playerObj =
        allRegisteredPlayers.find((p) => p.id === g.playerId);

      if (playerObj) {
        if (!counts[g.playerId]) {
          counts[g.playerId] = {
            count: 0,
            name: playerObj.name,
            team: g.teamId === homeTeamId ? homeTeam?.name || "" : awayTeam?.name || "",
          };
        }
        counts[g.playerId].count++;
      }
    }

    return Object.values(counts).filter((p) => p.count >= 3);
  }, [activeGoals, homeTeam, awayTeam, homeTeamId]);

  // Quick tally handler
  const handleQuickChange = (playerId: string, delta: number) => {
    setQuickTallies((prev) => {
      const current = prev[playerId] || 0;
      const next = Math.max(0, current + delta);
      return { ...prev, [playerId]: next };
    });
  };

  // Detailed events handlers
  const addGoalEvent = (defaultTeamId: string) => {
    const targetPlayers = defaultTeamId === homeTeamId
      ? homeMatchPlayers
      : awayMatchPlayers;
    const defaultPlayerId = targetPlayers[0]?.id || "";

    setGoals((prev) => [
      ...prev,
      {
        id: Math.random().toString(36).substring(7),
        teamId: defaultTeamId,
        playerId: defaultPlayerId,
        minute: "",
        isOwnGoal: false,
      },
    ]);
  };

  const updateGoalEvent = (id: string, updates: Partial<GoalEventState>) => {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;

        const updated = { ...g, ...updates };

        if ("playerId" in updates || "isOwnGoal" in updates) {
          const playerTeamId = matchSquads[updated.playerId];

          if (playerTeamId === homeTeamId || playerTeamId === awayTeamId) {
            updated.teamId = updated.isOwnGoal
              ? playerTeamId === homeTeamId
                ? awayTeamId
                : homeTeamId
              : playerTeamId;
          }
        }

        return updated;
      })
    );
  };

  const removeGoalEvent = (id: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (homeTeamId === awayTeamId) {
      setError("Home and Away teams must be different clubs.");
      return;
    }

    const finalGoals = activeGoals.map((g) => ({
      teamId: g.teamId,
      playerId: g.playerId,
      minute: g.minute ? g.minute.trim() : null,
      isOwnGoal: g.isOwnGoal,
    }));

    try {
      setLoading(true);
      if (isEditing && initialMatch) {
        await updateMatch(initialMatch.id, {
          date,
          seasonId: seasonId || null,
          title,
          location,
          notes,
          homeTeamId,
          awayTeamId,
          goals: finalGoals,
          participatingPlayerIds: Object.keys(matchSquads).filter(
            (playerId) =>
              matchSquads[playerId] === homeTeamId ||
              matchSquads[playerId] === awayTeamId
          ),
          participatingPlayers: Object.entries(matchSquads)
            .filter(
              ([, teamId]) =>
                teamId === homeTeamId || teamId === awayTeamId
            )
            .map(([playerId, teamId]) => ({ playerId, teamId })),
        });
        router.push(`/matches/${initialMatch.id}`);
      } else {
        const created = await createMatch({
          date,
          seasonId: seasonId || null,
          title,
          location,
          notes,
          homeTeamId,
          awayTeamId,
          goals: finalGoals,
          participatingPlayerIds: Object.keys(matchSquads).filter(
            (playerId) =>
              matchSquads[playerId] === homeTeamId ||
              matchSquads[playerId] === awayTeamId
          ),
          participatingPlayers: Object.entries(matchSquads)
            .filter(
              ([, teamId]) =>
                teamId === homeTeamId || teamId === awayTeamId
            )
            .map(([playerId, teamId]) => ({ playerId, teamId })),
        });
        router.push(`/matches/${created.id}`);
      }
      router.refresh();
    } catch (err: any) {
      setError(err?.message || "Failed to save match");
      setLoading(false);
    }
  };

  if (isReadOnly) return <div className="rounded-2xl bg-surface p-6 text-center text-slate-300">Match editing is disabled in public view-only mode.</div>;

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div className="flex items-center gap-2.5 rounded-2xl bg-rose-500/15 border border-rose-500/30 p-4 text-sm text-rose-300">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* LIVE BROADCAST SCOREBOARD PREVIEW */}
      <div className="relative overflow-hidden rounded-3xl bg-navy-950 border-2 border-pitch/40 p-6 sm:p-8 shadow-2xl">
        <div className="absolute top-3 left-1/2 -translate-x-1/2">
          <span className="rounded-full bg-pitch/20 border border-pitch/40 px-3.5 py-1 text-[11px] font-black text-pitch tracking-widest uppercase font-mono shadow-glow">
            Live Scoreboard Preview
          </span>
        </div>

        <div className="grid grid-cols-7 items-center text-center gap-2 mt-5">
          {/* Team A */}
          <div className="col-span-3 flex flex-col items-center">
            <div
              className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl sm:rounded-3xl flex items-center justify-center font-black text-white shadow-2xl text-xl sm:text-2xl border-2 border-white/20 transition-transform hover:scale-105"
              style={{ backgroundColor: homeTeam?.color || "#00F59B" }}
            >
              {homeTeam?.shortName || (homeTeam?.name ? homeTeam.name.slice(0, 3) : "A")}
            </div>
            <span className="mt-3 text-base sm:text-lg font-black text-white line-clamp-1">
              {homeTeam?.name || "Select Team A"}
            </span>
            <span className="text-xs text-slate-400 font-bold uppercase font-mono">Home Club</span>
          </div>

          {/* Central Score */}
          <div className="col-span-1 flex flex-col items-center justify-center">
            <div className="flex items-center justify-center gap-2 text-4xl sm:text-6xl font-black font-display">
              <span className="text-pitch neon-text">{liveScores.home}</span>
              <span className="text-slate-600 text-3xl sm:text-5xl">:</span>
              <span className="text-pitch neon-text">{liveScores.away}</span>
            </div>
            <span className="mt-2 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest font-mono">
              Auto-Calculated
            </span>
          </div>

          {/* Team B */}
          <div className="col-span-3 flex flex-col items-center">
            <div
              className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl sm:rounded-3xl flex items-center justify-center font-black text-white shadow-2xl text-xl sm:text-2xl border-2 border-white/20 transition-transform hover:scale-105"
              style={{ backgroundColor: awayTeam?.color || "#38BDF8" }}
            >
              {awayTeam?.shortName || (awayTeam?.name ? awayTeam.name.slice(0, 3) : "B")}
            </div>
            <span className="mt-3 text-base sm:text-lg font-black text-white line-clamp-1">
              {awayTeam?.name || "Select Team B"}
            </span>
            <span className="text-xs text-slate-400 font-bold uppercase font-mono">Away Club</span>
          </div>
        </div>

        {/* Hat-trick alerts banner */}
        {hatTricks.length > 0 && (
          <div className="mt-6 pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-center gap-2">
            {hatTricks.map((ht, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 rounded-xl bg-amber-400/20 border border-amber-400/40 px-3.5 py-1.5 text-xs font-black text-amber-300 shadow-glowAmber animate-pulse"
              >
                <Flame className="h-4 w-4 text-amber-400" />
                <span>
                  HAT-TRICK: {ht.name} ({ht.count} Goals for {ht.team})!
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* PLAYING SQUAD SELECTION */}
      <div className="rounded-3xl bg-surface/85 border border-white/10 p-6 space-y-5">
        <h3 className="text-lg font-black text-white">
          Dynamic Playing Squad
        </h3>
        <p className="text-sm text-slate-400">
          Assign any registered player to Home or Away for this match.
          Select Not Playing for players who did not participate.
        </p>

        <input
          type="text"
          placeholder="Search any registered player..."
          value={squadSearch.all || ""}
          onChange={(e) =>
            setSquadSearch((prev) => ({ ...prev, all: e.target.value }))
          }
          className="w-full rounded-xl bg-navy-950 border border-white/10 px-4 py-3 text-white text-sm focus:outline-none focus:border-pitch"
        />

        <div className="space-y-2 max-h-96 overflow-y-auto">
          {allRegisteredPlayers
            .filter((p) =>
              p.name.toLowerCase().includes((squadSearch.all || "").toLowerCase())
            )
            .map((player) => (
              <div
                key={player.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-navy-950/70 p-3"
              >
                <span className="text-sm font-semibold text-white">
                  {player.name}
                </span>
                <select
                  value={matchSquads[player.id] || ""}
                  onChange={(e) =>
                    setMatchSquads((prev) => ({
                      ...prev,
                      [player.id]: e.target.value,
                    }))
                  }
                  className="rounded-xl bg-surface border border-white/10 px-3 py-2 text-sm text-white"
                >
                  <option value="">Not Playing</option>
                  <option value={homeTeamId}>
                    Home: {homeTeam?.name || "Home"}
                  </option>
                  <option value={awayTeamId}>
                    Away: {awayTeam?.name || "Away"}
                  </option>
                </select>
              </div>
            ))}
        </div>
      </div>
      {/* MATCH SETTINGS CARD */}
      <div className="rounded-3xl bg-surface/85 border border-white/[0.08] p-6 sm:p-8 shadow-2xl space-y-6 backdrop-blur-xl">
        <h3 className="text-base font-black text-white flex items-center gap-2 pb-3 border-b border-white/[0.06] font-display">
          <Calendar className="h-4 w-4 text-pitch" />
          <span>Fixture & Venue Setup</span>
        </h3>

        {/* Teams Selector */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 font-mono">
              Team A (Home) *
            </label>
            <select
              required
              value={homeTeamId}
              onChange={(e) => setHomeTeamId(e.target.value)}
              className="w-full rounded-2xl bg-navy-950/90 border border-white/[0.1] px-4 py-3 text-sm text-white font-bold focus:outline-none focus:border-pitch transition-colors"
            >
              {teams.map((t) => (
                <option key={t.id} value={t.id} disabled={t.id === awayTeamId}>
                  {t.name} {t.id === awayTeamId ? "(Selected as Away)" : ""}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 font-mono">
              Team B (Away) *
            </label>
            <select
              required
              value={awayTeamId}
              onChange={(e) => setAwayTeamId(e.target.value)}
              className="w-full rounded-2xl bg-navy-950/90 border border-white/[0.1] px-4 py-3 text-sm text-white font-bold focus:outline-none focus:border-pitch transition-colors"
            >
              {teams.map((t) => (
                <option key={t.id} value={t.id} disabled={t.id === homeTeamId}>
                  {t.name} {t.id === homeTeamId ? "(Selected as Home)" : ""}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Additional Fields: Date, Season, Title, Location */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 font-mono">
              Match Date *
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-2xl bg-navy-950/90 border border-white/[0.1] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-pitch transition-colors font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 font-mono">
              Season (Optional)
            </label>
            <select
              value={seasonId}
              onChange={(e) => setSeasonId(e.target.value)}
              className="w-full rounded-2xl bg-navy-950/90 border border-white/[0.1] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-pitch transition-colors"
            >
              <option value="">No Season (All-Time Only)</option>
              {seasons.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 font-mono">
              Match Title / Tournament
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. League Final, Friendly"
              className="w-full rounded-2xl bg-navy-950/90 border border-white/[0.1] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-pitch transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 font-mono">
              Venue / Location
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Emerald Arena, Pitch 4"
              className="w-full rounded-2xl bg-navy-950/90 border border-white/[0.1] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-pitch transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 font-mono">
            Match Highlights & Notes
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Key moments, referee notes, or post-match comments..."
            className="w-full rounded-2xl bg-navy-950/90 border border-white/[0.1] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-pitch transition-colors resize-none"
          />
        </div>
      </div>

      {/* GOAL ENTRY MODE TABS */}
      <div className="rounded-3xl bg-surface/85 border border-white/[0.08] p-6 sm:p-8 shadow-2xl space-y-6 backdrop-blur-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.06]">
          <div>
            <h3 className="text-base font-black text-white flex items-center gap-2 font-display">
              <Trophy className="h-4 w-4 text-pitch" />
              <span>Record Match Goals</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Scores are calculated automatically. Choose your preferred input workflow.
            </p>
          </div>

          {/* Mode Switcher */}
          <div className="inline-flex rounded-2xl bg-navy-950 p-1 border border-white/[0.1]">
            <button
              type="button"
              onClick={() => setEntryMode("quick")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                entryMode === "quick"
                  ? "bg-pitch text-navy-950 shadow-glow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Zap className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Quick Tally</span>
            </button>
            <button
              type="button"
              onClick={() => setEntryMode("events")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                entryMode === "events"
                  ? "bg-pitch text-navy-950 shadow-glow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <ListOrdered className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Minute-by-Minute (Own Goals)</span>
            </button>
          </div>
        </div>

        {/* 1. QUICK ENTRY MODE */}
        {entryMode === "quick" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Home Team Squad Tally */}
              <div className="rounded-2xl bg-navy-950/80 border border-white/[0.08] p-5">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/[0.06]">
                  
<div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: homeTeam?.color }}
                    />
                    <span className="text-sm font-black text-white">
                      {homeTeam?.name} Squad
                    </span>
                  </div>
                  <span className="text-xs font-black text-pitch font-mono">
                    {liveScores.home} Goals
                  </span>
                </div>

                {homeTeam && homeMatchPlayers.length > 0 ? (
                  <div className="space-y-2">
                    {homeMatchPlayers.map((p) => {
                      const count = quickTallies[p.id] || 0;
                       const ogCount = quickOwnGoals[p.id] || 0;
                      return (
                        <div
                          key={p.id}
                          className="flex items-center justify-between p-3 rounded-xl bg-surface/80 border border-white/[0.06] hover:border-pitch/30 transition-colors"
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="font-mono text-xs font-black text-pitch w-7">
                              {p.jerseyNumber ? `#${p.jerseyNumber}` : "-"}
                            </span>
                            <span className="text-sm font-bold text-white">
                              {p.name}
                            </span>
                            {count >= 3 && (
                              <span className="rounded bg-amber-400/20 text-amber-300 text-[10px] font-black px-1.5 py-0.5 border border-amber-400/30">
                                Hat-Trick!
                              </span>
                            )}
                          </div>

                          
<div className="flex items-center gap-2">

                          
<div className="flex items-center gap-1 mr-2">
  <button
    type="button"
    onClick={() => changeOwnGoals(p.id, -1)}
    disabled={ogCount === 0}
    className="rounded-lg bg-red-950 px-2 py-1 text-red-300 disabled:opacity-30"
  >
    OG -
  </button>
  <span className="text-xs font-bold text-red-300">{ogCount}</span>
  <button
    type="button"
    onClick={() => changeOwnGoals(p.id, 1)}
    className="rounded-lg bg-red-800 px-2 py-1 text-white"
  >
    OG +
  </button>
</div>
                            <button
                              type="button"
                              onClick={() => handleQuickChange(p.id, -1)}
                              disabled={count === 0}
                              className="h-8 w-8 rounded-xl bg-navy-950 border border-white/[0.1] text-slate-300 hover:text-white disabled:opacity-30 text-sm font-bold flex items-center justify-center transition-colors active:scale-95"
                            >
                              -
                            </button>
                            <span className="w-6 text-center text-sm font-black font-display text-white">
                              {count}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleQuickChange(p.id, 1)}
                              className="h-8 w-8 rounded-xl bg-pitch hover:bg-pitch-hover text-navy-950 text-sm font-black flex items-center justify-center transition-all shadow-glow active:scale-95"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 py-4 text-center">
                    No players in {homeTeam?.name}. Add players from the Teams page.
                  </p>
                )}
              </div>

              {/* Away Team Squad Tally */}
              <div className="rounded-2xl bg-navy-950/80 border border-white/[0.08] p-5">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/[0.06]">
                  
<div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: awayTeam?.color }}
                    />
                    <span className="text-sm font-black text-white">
                      {awayTeam?.name} Squad
                    </span>
                  </div>
                  <span className="text-xs font-black text-pitch font-mono">
                    {liveScores.away} Goals
                  </span>
                </div>

                {awayTeam && awayMatchPlayers.length > 0 ? (
                  <div className="space-y-2">
                    {awayMatchPlayers.map((p) => {
                      const count = quickTallies[p.id] || 0;
                       const ogCount = quickOwnGoals[p.id] || 0;
                      return (
                        <div
                          key={p.id}
                          className="flex items-center justify-between p-3 rounded-xl bg-surface/80 border border-white/[0.06] hover:border-pitch/30 transition-colors"
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="font-mono text-xs font-black text-pitch w-7">
                              {p.jerseyNumber ? `#${p.jerseyNumber}` : "-"}
                            </span>
                            <span className="text-sm font-bold text-white">
                              {p.name}
                            </span>
                            {count >= 3 && (
                              <span className="rounded bg-amber-400/20 text-amber-300 text-[10px] font-black px-1.5 py-0.5 border border-amber-400/30">
                                Hat-Trick!
                              </span>
                            )}
                          </div>

                          
<div className="flex items-center gap-2">

                          
<div className="flex items-center gap-1 mr-2">
  <button
    type="button"
    onClick={() => changeOwnGoals(p.id, -1)}
    disabled={ogCount === 0}
    className="rounded-lg bg-red-950 px-2 py-1 text-red-300 disabled:opacity-30"
  >
    OG -
  </button>
  <span className="text-xs font-bold text-red-300">{ogCount}</span>
  <button
    type="button"
    onClick={() => changeOwnGoals(p.id, 1)}
    className="rounded-lg bg-red-800 px-2 py-1 text-white"
  >
    OG +
  </button>
</div>
                            <button
                              type="button"
                              onClick={() => handleQuickChange(p.id, -1)}
                              disabled={count === 0}
                              className="h-8 w-8 rounded-xl bg-navy-950 border border-white/[0.1] text-slate-300 hover:text-white disabled:opacity-30 text-sm font-bold flex items-center justify-center transition-colors active:scale-95"
                            >
                              -
                            </button>
                            <span className="w-6 text-center text-sm font-black font-display text-white">
                              {count}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleQuickChange(p.id, 1)}
                              className="h-8 w-8 rounded-xl bg-pitch hover:bg-pitch-hover text-navy-950 text-sm font-black flex items-center justify-center transition-all shadow-glow active:scale-95"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 py-4 text-center">
                    No players in {awayTeam?.name}. Add players from the Teams page.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 2. DETAILED EVENTS MODE */}
        {entryMode === "events" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
                Minute-by-Minute Goal Events
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => addGoalEvent(homeTeamId)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-surface px-3.5 py-2 text-xs font-bold text-white border border-white/[0.1] hover:bg-surface-hover transition-colors"
                >
                  <Plus className="h-3.5 w-3.5 text-pitch" />
                  <span>+ Goal for {homeTeam?.shortName || "Home"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => addGoalEvent(awayTeamId)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-surface px-3.5 py-2 text-xs font-bold text-white border border-white/[0.1] hover:bg-surface-hover transition-colors"
                >
                  <Plus className="h-3.5 w-3.5 text-electric-cyan" />
                  <span>+ Goal for {awayTeam?.shortName || "Away"}</span>
                </button>
              </div>
            </div>

            {goals.length > 0 ? (
              <div className="space-y-3">
                {goals.map((goal, idx) => {
                  const candidatePlayers = [
                    ...homeMatchPlayers,
                    ...awayMatchPlayers,
                  ];

                  return (
                    <div
                      key={goal.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-navy-950 border border-white/[0.08]"
                    >
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-surface text-xs font-black text-slate-400">
                          {idx + 1}
                        </span>

                        <select
                          value={goal.teamId}
                          onChange={(e) => updateGoalEvent(goal.id, { teamId: e.target.value })}
                          className="rounded-xl bg-surface border border-white/[0.1] px-3 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-pitch"
                        >
                          <option value={homeTeamId}>Goal For: {homeTeam?.name}</option>
                          <option value={awayTeamId}>Goal For: {awayTeam?.name}</option>
                        </select>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 flex-1 sm:justify-end">
                        <select
                          value={goal.playerId}
                          onChange={(e) => updateGoalEvent(goal.id, { playerId: e.target.value })}
                          className="rounded-xl bg-surface border border-white/[0.1] px-3 py-1.5 text-xs text-white focus:outline-none focus:border-pitch font-semibold"
                        >
                          {candidatePlayers.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} (#{p.jerseyNumber || "-"})
                            </option>
                          ))}
                        </select>

                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={goal.minute}
                            onChange={(e) => updateGoalEvent(goal.id, { minute: e.target.value })}
                            placeholder="Min (e.g. 45+2)"
                            className="w-28 rounded-xl bg-surface border border-white/[0.1] px-2 py-1.5 text-xs text-white placeholder-slate-500 font-mono text-center focus:outline-none focus:border-pitch"
                          />
                          <span className="text-xs text-slate-500">&apos;</span>
                        </div>

                        <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={goal.isOwnGoal}
                            onChange={(e) =>
                              updateGoalEvent(goal.id, { isOwnGoal: e.target.checked })
                            }
                            className="rounded border-white/[0.1] bg-surface text-pitch focus:ring-0"
                          />
                          <span className={goal.isOwnGoal ? "text-rose-400 font-bold" : ""}>
                            Own Goal
                          </span>
                        </label>

                        <button
                          type="button"
                          onClick={() => removeGoalEvent(goal.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-surface transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl bg-navy-950/60 border border-dashed border-white/[0.08] p-6 text-center text-xs text-slate-400">
                No goal events added yet. Use the buttons above or switch to Quick Tally mode.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="flex items-center justify-end gap-4 pt-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-2xl px-5 py-3 text-xs font-bold text-slate-400 hover:bg-surface hover:text-white transition-colors"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-pitch via-pitch-hover to-pitch px-8 py-3.5 text-sm font-black text-navy-950 shadow-glow hover:shadow-glowLg disabled:opacity-60 transition-all hover:scale-105 active:scale-95"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Saving Match Record...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 stroke-[2.5]" />
              <span>{isEditing ? "Update Match Record" : "Save Match & View Summary"}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}







