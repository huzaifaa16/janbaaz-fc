import React from "react";
import { Trophy, Calendar, MapPin, Award, Flame, Shield } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { CardConfig, FORMAT_DIMENSIONS } from "../types";
import { JANBAAZ_LOGO_DATA_URL } from "@/lib/janbaaz-logo";

interface TemplateResultProps {
  match: any;
  config: CardConfig;
}

export function TemplateResult({ match, config }: TemplateResultProps) {
  const { width, height } = FORMAT_DIMENSIONS[config.format];
  const isLandscape = config.format === "landscape";
  const isStory = config.format === "story";

  const isDraw = match.homeScore === match.awayScore;
  const winner = isDraw
    ? null
    : match.homeScore > match.awayScore
    ? match.homeTeam
    : match.awayTeam;

  // Background Theme Styling
  const getThemeBackground = () => {
    switch (config.theme) {
      case "floodlights":
        return {
          backgroundColor: "#050B18",
          backgroundImage: `
            radial-gradient(circle at 15% 10%, rgba(56, 189, 248, 0.28) 0%, transparent 45%),
            radial-gradient(circle at 85% 10%, rgba(0, 245, 155, 0.28) 0%, transparent 45%),
            radial-gradient(circle at 50% 60%, rgba(0, 245, 155, 0.12) 0%, transparent 60%)
          `,
        };
      case "neon":
        return {
          backgroundColor: "#03060F",
          backgroundImage: `
            radial-gradient(circle at 50% 25%, rgba(0, 245, 155, 0.22) 0%, transparent 55%),
            radial-gradient(circle at 50% 80%, rgba(56, 189, 248, 0.16) 0%, transparent 55%)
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
            radial-gradient(circle at 50% 30%, rgba(0, 245, 155, 0.18) 0%, transparent 65%),
            radial-gradient(circle at 50% 90%, rgba(0, 245, 155, 0.08) 0%, transparent 50%)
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
      {/* Background Stadium pitch markings (pure SVG, safe & crisp) */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.06]"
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
        <circle
          cx={width / 2}
          cy={height / 2}
          r="160"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2"
        />
      </svg>

      {/* Ambient team color flares */}
      <div
        className="absolute -top-32 -left-32 w-[450px] h-[450px] rounded-full blur-[120px] pointer-events-none opacity-25"
        style={{ backgroundColor: match.homeTeam.color || "#00F59B" }}
      />
      <div
        className="absolute -bottom-32 -right-32 w-[450px] h-[450px] rounded-full blur-[120px] pointer-events-none opacity-25"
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

      {/* TOP BAR: Branding, Tournament, Date, Venue */}
      <div className="relative z-10 flex items-start justify-between gap-6 pb-8 border-b border-white/10">
        {/* Left: Branding */}
        {config.showBranding ? (
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#040711] border border-white/20 shadow-[0_0_25px_rgba(0,245,155,0.4)] overflow-hidden p-1.5">
              <img src={JANBAAZ_LOGO_DATA_URL} alt="JANBAAZ FC" className="h-full w-full object-contain" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <span className="text-2xl font-black tracking-tight text-white uppercase">
                  JANBAAZ <span className="text-[#00F59B]">FC</span>
                </span>
                <span className="rounded-full bg-[#00F59B]/15 px-3 py-1 text-xs font-black text-[#00F59B] border border-[#00F59B]/40 uppercase tracking-widest font-mono">
                  PRO MATCH
                </span>
              </div>
              <p className="text-sm text-slate-400 font-mono tracking-wider uppercase mt-0.5">
                Official Match Result
              </p>
            </div>
          </div>
        ) : (
          <div />
        )}

        {/* Right: Tournament Title, Date, Venue */}
        <div className="flex flex-col items-end text-right gap-1.5">
          {config.showTitle && match.title && (
            <span className="text-lg font-black text-white uppercase tracking-wider line-clamp-1 max-w-[450px]">
              {match.title}
            </span>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 text-xs text-slate-300 font-mono">
            {config.showDate && (
              <div className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-[#00F59B]" />
                <span>{formatDate(match.date)}</span>
              </div>
            )}
            {config.showVenue && match.location && (
              <div className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-sky-400" />
                <span className="truncate max-w-[240px]">{match.location}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* CENTER ARENA: TEAMS & SCORE */}
      <div className="relative z-10 flex-1 flex flex-col justify-center my-6">
        {/* Full-Time Broadcast Ribbon */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex items-center gap-3 px-6 py-2.5 rounded-full bg-[#111C35] border border-white/15 shadow-xl">
            <span className="h-2.5 w-2.5 rounded-full bg-[#00F59B] animate-pulse" />
            <span className="text-sm font-black text-[#00F59B] tracking-[0.25em] uppercase font-mono">
              Full Time Result
            </span>
            <span className="h-2.5 w-2.5 rounded-full bg-[#00F59B] animate-pulse" />
          </div>
        </div>

        {/* Teams and Score Grid */}
        <div
          className={`grid items-center gap-6 ${
            isLandscape ? "grid-cols-7" : "grid-cols-1 md:grid-cols-7"
          }`}
        >
          {/* HOME TEAM */}
          <div
            className={`flex flex-col items-center text-center ${
              isLandscape ? "col-span-3" : "col-span-3"
            }`}
          >
            <div
              className={`rounded-3xl flex items-center justify-center font-black text-white shadow-2xl border-4 border-white/20 ${
                isStory
                  ? "h-40 w-40 text-5xl"
                  : isLandscape
                  ? "h-28 w-28 text-3xl"
                  : "h-36 w-36 text-4xl"
              }`}
              style={{
                backgroundColor: match.homeTeam.color || "#00F59B",
                boxShadow: `0 0 45px ${match.homeTeam.color || "#00F59B"}40`,
              }}
            >
              {match.homeTeam.shortName ||
                match.homeTeam.name.slice(0, 3).toUpperCase()}
            </div>
            <h2
              className={`mt-5 font-black text-white uppercase tracking-tight line-clamp-2 max-w-[360px] ${
                isStory ? "text-4xl" : isLandscape ? "text-2xl" : "text-3xl"
              }`}
            >
              {match.homeTeam.name}
            </h2>
            <span className="mt-1 text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">
              Home Club
            </span>
          </div>

          {/* SCOREBOARD DISPLAY */}
          <div
            className={`flex flex-col items-center justify-center ${
              isLandscape ? "col-span-1" : "col-span-1"
            }`}
          >
            <div
              className={`flex items-center justify-center gap-3 font-black tracking-tight ${
                isStory ? "text-9xl" : isLandscape ? "text-7xl" : "text-8xl"
              }`}
            >
              <span
                style={{
                  color:
                    match.homeScore > match.awayScore
                      ? "#00F59B"
                      : match.homeScore < match.awayScore
                      ? "#94A3B8"
                      : "#FFFFFF",
                  textShadow:
                    match.homeScore > match.awayScore
                      ? "0 0 35px rgba(0, 245, 155, 0.5)"
                      : "none",
                }}
              >
                {match.homeScore}
              </span>
              <span className="text-slate-600 text-6xl">:</span>
              <span
                style={{
                  color:
                    match.awayScore > match.homeScore
                      ? "#00F59B"
                      : match.awayScore < match.homeScore
                      ? "#94A3B8"
                      : "#FFFFFF",
                  textShadow:
                    match.awayScore > match.homeScore
                      ? "0 0 35px rgba(0, 245, 155, 0.5)"
                      : "none",
                }}
              >
                {match.awayScore}
              </span>
            </div>
          </div>

          {/* AWAY TEAM */}
          <div
            className={`flex flex-col items-center text-center ${
              isLandscape ? "col-span-3" : "col-span-3"
            }`}
          >
            <div
              className={`rounded-3xl flex items-center justify-center font-black text-white shadow-2xl border-4 border-white/20 ${
                isStory
                  ? "h-40 w-40 text-5xl"
                  : isLandscape
                  ? "h-28 w-28 text-3xl"
                  : "h-36 w-36 text-4xl"
              }`}
              style={{
                backgroundColor: match.awayTeam.color || "#38BDF8",
                boxShadow: `0 0 45px ${match.awayTeam.color || "#38BDF8"}40`,
              }}
            >
              {match.awayTeam.shortName ||
                match.awayTeam.name.slice(0, 3).toUpperCase()}
            </div>
            <h2
              className={`mt-5 font-black text-white uppercase tracking-tight line-clamp-2 max-w-[360px] ${
                isStory ? "text-4xl" : isLandscape ? "text-2xl" : "text-3xl"
              }`}
            >
              {match.awayTeam.name}
            </h2>
            <span className="mt-1 text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">
              Away Club
            </span>
          </div>
        </div>

        {/* OUTCOME VERDICT CARD */}
        <div className="mt-10 flex justify-center">
          {isDraw ? (
            <div className="inline-flex items-center gap-3 px-8 py-3 rounded-2xl bg-amber-400/15 border border-amber-400/35 text-amber-300 shadow-[0_0_25px_rgba(251,191,36,0.25)]">
              <Trophy className="h-6 w-6 text-amber-400" />
              <span className="text-base font-black uppercase tracking-wider font-mono">
                Match Concluded in a Stalemate Draw
              </span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-3 px-8 py-3 rounded-2xl bg-[#00F59B]/15 border border-[#00F59B]/40 text-[#00F59B] shadow-[0_0_30px_rgba(0,245,155,0.3)]">
              <Award className="h-6 w-6 text-[#00F59B]" />
              <span className="text-base font-black uppercase tracking-wider font-mono">
                Victory Claimed by {winner?.name}!
              </span>
            </div>
          )}
        </div>
      </div>

      {/* FOOTER: Watermark & Verification */}
      <div className="relative z-10 pt-6 border-t border-white/10 flex items-center justify-between text-xs text-slate-400 font-mono tracking-wider">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-[#00F59B]" />
          <span>JANBAAZ FC VERIFIED FIXTURE</span>
        </div>
        <div className="flex items-center gap-4">
          {match.season && (
            <span className="text-slate-400">Season: {match.season.name}</span>
          )}
          <span>Official Match Summary</span>
        </div>
      </div>
    </div>
  );
}
