import React from "react";
import { Trophy, Calendar, MapPin, Award, Flame, Shield, Star, Zap } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { CardConfig, FORMAT_DIMENSIONS } from "../types";
import { JANBAAZ_LOGO_DATA_URL } from "@/lib/janbaaz-logo";

interface TemplateSpotlightProps {
  match: any;
  config: CardConfig;
}

export function TemplateSpotlight({ match, config }: TemplateSpotlightProps) {
  const { width, height } = FORMAT_DIMENSIONS[config.format];
  const isLandscape = config.format === "landscape";
  const isStory = config.format === "story";

  // Identify all participants and their match performance
  const playerMap = new Map<
    string,
    {
      id: string;
      name: string;
      jerseyNumber: number | null;
      position: string | null;
      teamId: string;
      teamName: string;
      teamColor: string;
      teamShort: string;
      goals: number;
      isHatTrick: boolean;
    }
  >();

  // Participations
  for (const part of match.participations || []) {
    playerMap.set(part.playerId, {
      id: part.player.id,
      name: part.player.name,
      jerseyNumber: part.player.jerseyNumber,
      position: part.player.position,
      teamId: part.team.id,
      teamName: part.team.name,
      teamColor: part.team.color,
      teamShort: part.team.shortName || part.team.name.slice(0, 3).toUpperCase(),
      goals: 0,
      isHatTrick: false,
    });
  }

  // Goals (count valid non-own goals)
  for (const g of match.goals || []) {
    if (!playerMap.has(g.playerId) && g.player) {
      playerMap.set(g.playerId, {
        id: g.player.id,
        name: g.player.name,
        jerseyNumber: g.player.jerseyNumber,
        position: g.player.position,
        teamId: g.team.id,
        teamName: g.team.name,
        teamColor: g.team.color,
        teamShort: g.team.shortName || g.team.name.slice(0, 3).toUpperCase(),
        goals: 0,
        isHatTrick: false,
      });
    }
    if (!g.isOwnGoal && playerMap.has(g.playerId)) {
      playerMap.get(g.playerId)!.goals += 1;
    }
  }

  const allPlayers = Array.from(playerMap.values());
  for (const p of allPlayers) {
    p.isHatTrick = p.goals >= 3;
  }

  // Find target player (either selected or top goalscorer or first player)
  const sortedPlayers = [...allPlayers].sort(
    (a, b) => b.goals - a.goals || a.name.localeCompare(b.name)
  );

  const activePlayer =
    allPlayers.find((p) => p.id === config.spotlightPlayerId) ||
    sortedPlayers[0] || {
      id: "unknown",
      name: "Star Player",
      jerseyNumber: 10,
      position: "FORWARD",
      teamId: match.homeTeamId,
      teamName: match.homeTeam.name,
      teamColor: match.homeTeam.color,
      teamShort: match.homeTeam.shortName || "FC",
      goals: 0,
      isHatTrick: false,
    };

  const spotlightBadgeText = config.spotlightTitle || "PLAYER OF THE MATCH";

  // Theme background
  const getThemeBackground = () => {
    switch (config.theme) {
      case "floodlights":
        return {
          backgroundColor: "#050B18",
          backgroundImage: `
            radial-gradient(circle at 50% 15%, rgba(56, 189, 248, 0.28) 0%, transparent 60%),
            radial-gradient(circle at 50% 85%, rgba(0, 245, 155, 0.2) 0%, transparent 60%)
          `,
        };
      case "neon":
        return {
          backgroundColor: "#03060F",
          backgroundImage: `
            radial-gradient(circle at 50% 25%, rgba(0, 245, 155, 0.3) 0%, transparent 55%),
            radial-gradient(circle at 50% 80%, rgba(56, 189, 248, 0.22) 0%, transparent 60%)
          `,
        };
      case "champions":
        return {
          backgroundColor: "#08090E",
          backgroundImage: `
            radial-gradient(circle at 50% 15%, rgba(251, 191, 36, 0.3) 0%, transparent 65%),
            radial-gradient(circle at 50% 85%, rgba(251, 191, 36, 0.15) 0%, transparent 60%)
          `,
        };
      case "obsidian":
      default:
        return {
          backgroundColor: "#040711",
          backgroundImage: `
            radial-gradient(circle at 50% 20%, rgba(0, 245, 155, 0.22) 0%, transparent 65%),
            radial-gradient(circle at 50% 85%, rgba(0, 245, 155, 0.12) 0%, transparent 55%)
          `,
        };
    }
  };

  const themeStyle = getThemeBackground();

  return (
    <div
      style={{
        width: `${width}px`,
        height: `${height}px`,
        ...themeStyle,
        color: "#FFFFFF",
        fontFamily: "'Space Grotesk', 'Inter', sans-serif",
      }}
      className="relative flex flex-col justify-between overflow-hidden p-14 select-none box-border"
    >
      {/* Background Graphic Watermark */}
      <div className="absolute right-[-60px] top-[15%] text-[380px] font-black text-white/[0.03] select-none pointer-events-none leading-none font-display">
        {activePlayer.jerseyNumber !== null ? activePlayer.jerseyNumber : "10"}
      </div>

      {/* Ambient player team glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] rounded-full blur-[140px] pointer-events-none opacity-25"
        style={{ backgroundColor: activePlayer.teamColor || "#00F59B" }}
      />

      {/* JANBAAZ FC Watermark Crest in Background (Subtly Blurry & Atmospheric) */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden z-0">
        <img
          src={JANBAAZ_LOGO_DATA_URL}
          alt="JANBAAZ FC Watermark"
          className="w-[500px] h-[500px] aspect-square object-contain opacity-[0.11] blur-[3.5px] scale-110 filter mix-blend-screen"
        />
      </div>

      {/* TOP BAR */}
      <div className="relative z-10 flex items-start justify-between gap-6 pb-6 border-b border-white/10">
        {config.showBranding ? (
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#040711] border border-white/20 shadow-[0_0_20px_rgba(0,245,155,0.4)] overflow-hidden p-1.5">
              <img src={JANBAAZ_LOGO_DATA_URL} alt="JANBAAZ FC" className="h-full w-full object-contain" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black tracking-tight text-white uppercase">
                  JANBAAZ <span className="text-[#00F59B]">FC</span>
                </span>
                <span className="rounded-full bg-amber-400/20 px-3 py-1 text-xs font-black text-amber-300 border border-amber-400/40 uppercase tracking-widest font-mono flex items-center gap-1">
                  <Star className="h-3 w-3 fill-amber-300" />
                  <span>SPOTLIGHT</span>
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono tracking-wider uppercase mt-0.5">
                Player of the Match
              </p>
            </div>
          </div>
        ) : (
          <div />
        )}

        <div className="flex flex-col items-end text-right gap-1">
          {config.showTitle && match.title && (
            <span className="text-base font-black text-white uppercase tracking-wider line-clamp-1 max-w-[400px]">
              {match.title}
            </span>
          )}

          <div className="flex items-center gap-3 text-xs text-slate-300 font-mono">
            {config.showDate && (
              <div className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-[#00F59B]" />
                <span>{formatDate(match.date)}</span>
              </div>
            )}
            {config.showVenue && match.location && (
              <div className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-sky-400" />
                <span className="truncate max-w-[200px]">{match.location}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* CENTER HERO: SPOTLIGHT PLAYER CARD */}
      <div className="relative z-10 flex-1 flex flex-col justify-center my-4">
        {/* Spotlight Honor Ribbon */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center gap-2.5 px-7 py-2.5 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 shadow-[0_0_30px_rgba(251,191,36,0.3)]">
            <Trophy className="h-5 w-5 text-amber-400" />
            <span className="text-sm font-black uppercase tracking-[0.2em] font-mono">
              {spotlightBadgeText}
            </span>
          </div>
        </div>

        {/* Player Profile & Stats Card */}
        <div
          className={`rounded-3xl bg-[#111C35]/90 border border-white/10 p-8 shadow-2xl backdrop-blur-xl flex flex-col items-center text-center ${
            isLandscape ? "py-6" : "py-10"
          }`}
        >
          {/* Big Jersey Crest Circle */}
          <div className="relative mb-5">
            <div
              className={`rounded-3xl flex items-center justify-center font-black text-white shadow-2xl border-4 border-white/20 ${
                isStory
                  ? "h-44 w-44 text-7xl"
                  : isLandscape
                  ? "h-28 w-28 text-5xl"
                  : "h-36 w-36 text-6xl"
              }`}
              style={{
                backgroundColor: activePlayer.teamColor || "#00F59B",
                boxShadow: `0 0 50px ${activePlayer.teamColor || "#00F59B"}50`,
              }}
            >
              {activePlayer.jerseyNumber !== null
                ? `#${activePlayer.jerseyNumber}`
                : activePlayer.teamShort}
            </div>

            {/* Club Pill Badge attached */}
            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap px-4 py-1 rounded-full bg-[#040711] border border-white/20 text-xs font-black uppercase tracking-wider text-slate-200">
              {activePlayer.teamName}
            </div>
          </div>

          {/* Player Name */}
          <h2
            className={`font-black text-white uppercase tracking-tight line-clamp-1 max-w-[800px] mt-2 ${
              isStory ? "text-6xl" : isLandscape ? "text-4xl" : "text-5xl"
            }`}
          >
            {activePlayer.name}
          </h2>

          {/* Position & Role */}
          <div className="mt-2 flex items-center gap-2 text-sm font-bold text-slate-400 uppercase font-mono tracking-widest">
            <span>{activePlayer.position || "KEY PLAYER"}</span>
            <span>•</span>
            <span className="text-[#00F59B]">{activePlayer.teamName}</span>
          </div>

          {/* Performance Pill Badges */}
          <div className="mt-8 grid grid-cols-3 gap-4 w-full max-w-xl">
            {/* Goals scored in this match */}
            <div className="rounded-2xl bg-[#040711]/80 border border-white/10 p-4">
              <span className="text-[11px] font-bold text-slate-400 uppercase font-mono tracking-wider block">
                Match Goals
              </span>
              <span className="text-3xl font-black text-[#00F59B] font-display mt-1 block">
                {activePlayer.goals} ⚽
              </span>
            </div>

            {/* Hat-trick status or Performance */}
            <div className="rounded-2xl bg-[#040711]/80 border border-white/10 p-4">
              <span className="text-[11px] font-bold text-slate-400 uppercase font-mono tracking-wider block">
                Hat-Trick
              </span>
              <span
                className={`text-2xl font-black font-display mt-1 block ${
                  activePlayer.isHatTrick ? "text-amber-400" : "text-slate-400"
                }`}
              >
                {activePlayer.isHatTrick ? "YES 🔥" : "NO"}
              </span>
            </div>

            {/* Final Match Scoreline */}
            <div className="rounded-2xl bg-[#040711]/80 border border-white/10 p-4">
              <span className="text-[11px] font-bold text-slate-400 uppercase font-mono tracking-wider block">
                Match Score
              </span>
              <span className="text-2xl font-black text-white font-mono mt-1 block">
                {match.homeScore} : {match.awayScore}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div className="relative z-10 pt-6 border-t border-white/10 flex items-center justify-between text-xs text-slate-400 font-mono tracking-wider">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-[#00F59B]" />
          <span>JANBAAZ FC PLAYER SPOTLIGHT</span>
        </div>
        <div className="flex items-center gap-3">
          <span>{match.homeTeam.name} vs {match.awayTeam.name}</span>
          <span>•</span>
          <span>Official Award</span>
        </div>
      </div>
    </div>
  );
}
