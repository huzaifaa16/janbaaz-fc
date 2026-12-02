import React from "react";
import { Trophy, Calendar, MapPin, Flame, Shield, Award } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { CardConfig, FORMAT_DIMENSIONS } from "../types";
import { JANBAAZ_LOGO_DATA_URL } from "@/lib/janbaaz-logo";

interface TemplateScorersProps {
  match: any;
  config: CardConfig;
}

export function TemplateScorers({ match, config }: TemplateScorersProps) {
  const { width, height } = FORMAT_DIMENSIONS[config.format];
  const isLandscape = config.format === "landscape";
  const isStory = config.format === "story";

  // Separate goals
  const homeGoals = match.goals.filter((g: any) => g.teamId === match.homeTeamId);
  const awayGoals = match.goals.filter((g: any) => g.teamId === match.awayTeamId);

  // Hat-trick calculation
  const playerGoalCount: Record<string, number> = {};
  for (const g of match.goals) {
    if (!g.isOwnGoal) {
      playerGoalCount[g.playerId] = (playerGoalCount[g.playerId] || 0) + 1;
    }
  }

  // Theme background
  const getThemeBackground = () => {
    switch (config.theme) {
      case "floodlights":
        return {
          backgroundColor: "#050B18",
          backgroundImage: `
            radial-gradient(circle at 50% 10%, rgba(56, 189, 248, 0.22) 0%, transparent 60%),
            radial-gradient(circle at 50% 90%, rgba(0, 245, 155, 0.16) 0%, transparent 60%)
          `,
        };
      case "neon":
        return {
          backgroundColor: "#03060F",
          backgroundImage: `
            radial-gradient(circle at 50% 20%, rgba(0, 245, 155, 0.25) 0%, transparent 60%),
            radial-gradient(circle at 50% 80%, rgba(56, 189, 248, 0.2) 0%, transparent 60%)
          `,
        };
      case "champions":
        return {
          backgroundColor: "#08090E",
          backgroundImage: `
            radial-gradient(circle at 50% 15%, rgba(251, 191, 36, 0.24) 0%, transparent 60%),
            radial-gradient(circle at 50% 85%, rgba(251, 191, 36, 0.1) 0%, transparent 60%)
          `,
        };
      case "obsidian":
      default:
        return {
          backgroundColor: "#040711",
          backgroundImage: `
            radial-gradient(circle at 50% 25%, rgba(0, 245, 155, 0.18) 0%, transparent 65%),
            radial-gradient(circle at 50% 85%, rgba(0, 245, 155, 0.1) 0%, transparent 50%)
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
      {/* Background Stadium Grid overlay */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.05]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect
          x="30"
          y="30"
          width={width - 60}
          height={height - 60}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="3"
        />
        <line
          x1={width / 2}
          y1="30"
          x2={width / 2}
          y2={height - 30}
          stroke="#FFFFFF"
          strokeWidth="2"
        />
      </svg>

      {/* Ambient Glows */}
      <div
        className="absolute -top-32 -left-32 w-[400px] h-[400px] rounded-full blur-[120px] pointer-events-none opacity-20"
        style={{ backgroundColor: match.homeTeam.color || "#00F59B" }}
      />
      <div
        className="absolute -bottom-32 -right-32 w-[400px] h-[400px] rounded-full blur-[120px] pointer-events-none opacity-20"
        style={{ backgroundColor: match.awayTeam.color || "#38BDF8" }}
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
                <span className="rounded-full bg-[#00F59B]/15 px-2.5 py-0.5 text-[11px] font-black text-[#00F59B] border border-[#00F59B]/40 uppercase tracking-widest font-mono">
                  MATCH STATS
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono tracking-wider uppercase">
                Goalscorers & Performance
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

      {/* SCORE HEADER STRIP */}
      <div className="relative z-10 my-4 p-5 rounded-3xl bg-[#111C35]/90 border border-white/10 shadow-2xl flex items-center justify-between">
        {/* Home Club */}
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <div
            className="h-14 w-14 rounded-2xl flex items-center justify-center font-black text-white text-xl shadow-lg border-2 border-white/20 shrink-0"
            style={{ backgroundColor: match.homeTeam.color || "#00F59B" }}
          >
            {match.homeTeam.shortName ||
              match.homeTeam.name.slice(0, 3).toUpperCase()}
          </div>
          <span className="text-xl font-black text-white uppercase truncate">
            {match.homeTeam.name}
          </span>
        </div>

        {/* Central Score */}
        <div className="flex items-center justify-center gap-3 px-6 py-2 rounded-2xl bg-[#040711] border border-white/10 mx-4 shrink-0 font-display">
          <span
            className="text-4xl font-black"
            style={{
              color:
                match.homeScore > match.awayScore
                  ? "#00F59B"
                  : match.homeScore < match.awayScore
                  ? "#94A3B8"
                  : "#FFFFFF",
            }}
          >
            {match.homeScore}
          </span>
          <span className="text-slate-600 text-3xl font-black">:</span>
          <span
            className="text-4xl font-black"
            style={{
              color:
                match.awayScore > match.homeScore
                  ? "#00F59B"
                  : match.awayScore < match.homeScore
                  ? "#94A3B8"
                  : "#FFFFFF",
            }}
          >
            {match.awayScore}
          </span>
        </div>

        {/* Away Club */}
        <div className="flex items-center justify-end gap-4 flex-1 min-w-0 text-right">
          <span className="text-xl font-black text-white uppercase truncate">
            {match.awayTeam.name}
          </span>
          <div
            className="h-14 w-14 rounded-2xl flex items-center justify-center font-black text-white text-xl shadow-lg border-2 border-white/20 shrink-0"
            style={{ backgroundColor: match.awayTeam.color || "#38BDF8" }}
          >
            {match.awayTeam.shortName ||
              match.awayTeam.name.slice(0, 3).toUpperCase()}
          </div>
        </div>
      </div>

      {/* GOALSCORERS BREAKDOWN PANELS */}
      <div className="relative z-10 flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 my-2 overflow-hidden">
        {/* HOME SCORERS */}
        <div className="rounded-3xl bg-[#111C35]/80 border border-white/10 p-6 flex flex-col justify-between overflow-hidden">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
              <span className="text-sm font-black uppercase text-slate-300 font-mono tracking-wider">
                {match.homeTeam.name} Scorers
              </span>
              <span className="text-xs font-black font-mono text-[#00F59B] px-3 py-1 rounded-full bg-[#00F59B]/10 border border-[#00F59B]/25">
                {homeGoals.length} Goals
              </span>
            </div>

            {homeGoals.length > 0 ? (
              <div className="space-y-3 overflow-y-auto max-h-[380px] pr-1">
                {homeGoals.map((g: any, i: number) => {
                  const isHatTrick = !g.isOwnGoal && (playerGoalCount[g.playerId] || 0) >= 3;
                  return (
                    <div
                      key={i}
                      className="flex items-center justify-between p-3.5 rounded-2xl bg-[#040711]/70 border border-white/10 text-sm"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-lg">⚽</span>
                        <span className="font-bold text-white truncate text-base">
                          {g.player?.name || "Player"}
                        </span>
                        {g.isOwnGoal && (
                          <span className="rounded-lg bg-rose-500/20 text-rose-300 text-xs font-bold px-2 py-0.5 border border-rose-500/30">
                            OG
                          </span>
                        )}
                        {isHatTrick && (
                          <span className="rounded-lg bg-amber-400/20 text-amber-300 text-xs font-bold px-2 py-0.5 border border-amber-400/40 flex items-center gap-1">
                            <Flame className="h-3.5 w-3.5 text-amber-400" />
                            <span>Hat-Trick</span>
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-[#00F59B] font-bold text-base shrink-0 ml-3">
                        {g.minute ? `${g.minute}'` : "Goal"}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-12 text-center text-slate-500 font-mono text-sm">
                No goals scored
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-white/5 text-[11px] text-slate-400 font-mono flex items-center justify-between">
            <span>Beneficiary: {match.homeTeam.name}</span>
            <span>Total: {homeGoals.length}</span>
          </div>
        </div>

        {/* AWAY SCORERS */}
        <div className="rounded-3xl bg-[#111C35]/80 border border-white/10 p-6 flex flex-col justify-between overflow-hidden">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
              <span className="text-sm font-black uppercase text-slate-300 font-mono tracking-wider">
                {match.awayTeam.name} Scorers
              </span>
              <span className="text-xs font-black font-mono text-[#00F59B] px-3 py-1 rounded-full bg-[#00F59B]/10 border border-[#00F59B]/25">
                {awayGoals.length} Goals
              </span>
            </div>

            {awayGoals.length > 0 ? (
              <div className="space-y-3 overflow-y-auto max-h-[380px] pr-1">
                {awayGoals.map((g: any, i: number) => {
                  const isHatTrick = !g.isOwnGoal && (playerGoalCount[g.playerId] || 0) >= 3;
                  return (
                    <div
                      key={i}
                      className="flex items-center justify-between p-3.5 rounded-2xl bg-[#040711]/70 border border-white/10 text-sm"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-lg">⚽</span>
                        <span className="font-bold text-white truncate text-base">
                          {g.player?.name || "Player"}
                        </span>
                        {g.isOwnGoal && (
                          <span className="rounded-lg bg-rose-500/20 text-rose-300 text-xs font-bold px-2 py-0.5 border border-rose-500/30">
                            OG
                          </span>
                        )}
                        {isHatTrick && (
                          <span className="rounded-lg bg-amber-400/20 text-amber-300 text-xs font-bold px-2 py-0.5 border border-amber-400/40 flex items-center gap-1">
                            <Flame className="h-3.5 w-3.5 text-amber-400" />
                            <span>Hat-Trick</span>
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-[#00F59B] font-bold text-base shrink-0 ml-3">
                        {g.minute ? `${g.minute}'` : "Goal"}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-12 text-center text-slate-500 font-mono text-sm">
                No goals scored
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-white/5 text-[11px] text-slate-400 font-mono flex items-center justify-between">
            <span>Beneficiary: {match.awayTeam.name}</span>
            <span>Total: {awayGoals.length}</span>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div className="relative z-10 pt-6 border-t border-white/10 flex items-center justify-between text-xs text-slate-400 font-mono tracking-wider">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-[#00F59B]" />
          <span>JANBAAZ FC GOAL ARCHIVE</span>
        </div>
        <div className="flex items-center gap-3">
          <span>{homeGoals.length + awayGoals.length} Total Match Goals</span>
          <span>•</span>
          <span>Verified Scorecard</span>
        </div>
      </div>
    </div>
  );
}
