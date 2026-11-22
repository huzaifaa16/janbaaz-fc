"use client";

import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  MapPin,
  Clock,
  Download,
  Printer,
  Edit2,
  Trash2,
  ArrowLeft,
  Flame,
  Trophy,
  Share2,
  Check,
  Loader2,
  Award,
  Sparkles,
  Camera,
  Shirt,
} from "lucide-react";
import { deleteMatch } from "@/lib/actions";
import { formatDate } from "@/lib/utils";
import confetti from "canvas-confetti";
import { toPng } from "html-to-image";
import { MatchCardGeneratorModal } from "./cards/MatchCardGeneratorModal";
import { JANBAAZ_LOGO_DATA_URL } from "@/lib/janbaaz-logo";

interface MatchSummaryClientProps {
  match: any;
}

export function MatchSummaryClient({ match }: MatchSummaryClientProps) {
  const isReadOnly = process.env.NEXT_PUBLIC_APP_READ_ONLY === "true";
  const router = useRouter();
  const summaryRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [isCardModalOpen, setIsCardModalOpen] = useState(false);

  // Trigger celebration confetti on mount
  useEffect(() => {
    try {
      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#00F59B", "#FBBF24", "#38BDF8", "#FFFFFF"],
      });
    } catch {
      // ignore
    }
  }, []);

  // Separate goals by team
  const homeGoals = match.goals.filter((g: any) => g.teamId === match.homeTeamId);
  const awayGoals = match.goals.filter((g: any) => g.teamId === match.awayTeamId);

  // Identify hat-tricks
  const playerGoalMap: Record<string, { count: number; name: string }> = {};
  for (const g of match.goals) {
    if (!g.isOwnGoal) {
      if (!playerGoalMap[g.playerId]) {
        playerGoalMap[g.playerId] = { count: 0, name: g.player.name };
      }
      playerGoalMap[g.playerId].count++;
    }
  }
  const hatTrickPlayerIds = new Set(
    Object.entries(playerGoalMap)
      .filter(([_, data]) => data.count >= 3)
      .map(([id]) => id)
  );

  // Outcome
  const isDraw = match.homeScore === match.awayScore;
  const winner = isDraw
    ? null
    : match.homeScore > match.awayScore
    ? match.homeTeam
    : match.awayTeam;

  // PNG Export Handler
  const handleExportPNG = async () => {
    if (!summaryRef.current) return;
    try {
      setExporting(true);
      const dataUrl = await toPng(summaryRef.current, {
        cacheBust: true,
        pixelRatio: 2.5, // Ultra-sharp resolution
        backgroundColor: "#080E1E",
      });

      const link = document.createElement("a");
      const filename = `${match.homeTeam.name}_vs_${match.awayTeam.name}_match_summary.png`.replace(
        /\s+/g,
        "_"
      );
      link.download = filename;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Export error:", err);
      alert("Could not export image. Please try again or use Print.");
    } finally {
      setExporting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDelete = async () => {
    if (
      !confirm(
        `Are you sure you want to delete this match record (${match.homeTeam.name} vs ${match.awayTeam.name})?`
      )
    ) {
      return;
    }

    try {
      setDeleting(true);
      await deleteMatch(match.id);
      router.push("/matches");
      router.refresh();
    } catch (err: any) {
      alert(err?.message || "Failed to delete match");
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Top Action Bar (hidden when printing) */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          href="/matches"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Match History</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* GENERATE MATCH CARD STUDIO */}
          <button
            type="button"
            onClick={() => setIsCardModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pitch via-pitch-hover to-pitch px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-black text-navy-950 shadow-glow hover:shadow-glowLg transition-all hover:scale-105 active:scale-95"
            title="Open studio to customize, preview, and download shareable match graphics"
          >
            <Camera className="h-4 w-4 stroke-[2.5]" />
            <span>📸 Generate Match Card</span>
          </button>

          {/* Tactical Lineup Builder */}
          <Link
            href={`/lineup?matchId=${match.id}&teamId=${match.homeTeamId}`}
            className="inline-flex items-center gap-2 rounded-2xl bg-surface/90 border border-white/[0.1] px-3.5 py-2.5 text-xs font-semibold text-slate-200 hover:bg-surface hover:text-white hover:border-pitch/40 transition-colors"
            title="Build and view tactical starting 7 lineup for this fixture"
          >
            <Shirt className="h-4 w-4 text-pitch" />
            <span>Tactical Lineup</span>
          </Link>

          {/* Quick PNG Download */}
          <button
            onClick={handleExportPNG}
            disabled={exporting}
            className="inline-flex items-center gap-2 rounded-2xl bg-surface/90 border border-white/[0.1] px-3.5 py-2.5 text-xs font-semibold text-slate-200 hover:bg-surface hover:text-white transition-colors"
            title="Quick download full summary layout as PNG"
          >
            {exporting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4 text-slate-400" />
            )}
            <span>Quick PNG</span>
          </button>

          {/* Print Layout */}
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-2xl bg-surface/90 border border-white/[0.1] px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-surface hover:text-white transition-colors"
          >
            <Printer className="h-4 w-4 text-slate-400" />
            <span>Print Report</span>
          </button>

          {/* Edit Match */}
          {!isReadOnly && (<Link
            href={`/matches/${match.id}/edit`}
            className="inline-flex items-center gap-2 rounded-2xl bg-surface/90 border border-white/[0.1] px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-surface hover:text-white transition-colors"
          >
            <Edit2 className="h-4 w-4 text-slate-400" />
            <span>Edit</span>
          </Link>)}

          {/* Delete Match */}
          {!isReadOnly && (<button
            onClick={handleDelete}
            disabled={deleting}
            className="inline-flex items-center gap-2 rounded-2xl bg-rose-500/10 border border-rose-500/20 px-3.5 py-2.5 text-xs font-semibold text-rose-400 hover:bg-rose-500 hover:text-white transition-colors"
          >
            <Trash2 className="h-4 w-4" />
          </button>)}
        </div>
      </div>

      {/* EXPORTABLE MATCH SUMMARY CARD (BROADCAST QUALITY) */}
      <div
        ref={summaryRef}
        id="match-summary-card"
        className="relative overflow-hidden rounded-3xl bg-navy-950 border border-white/[0.1] p-6 sm:p-10 shadow-2xl space-y-8"
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 0%, rgba(0, 245, 155, 0.12) 0%, transparent 60%)",
        }}
      >
        {/* Glow ambient background lights */}
        <div
          className="absolute -top-32 -left-32 h-80 w-80 rounded-full blur-3xl opacity-25 pointer-events-none"
          style={{ backgroundColor: match.homeTeam.color }}
        />
        <div
          className="absolute -bottom-32 -right-32 h-80 w-80 rounded-full blur-3xl opacity-25 pointer-events-none"
          style={{ backgroundColor: match.awayTeam.color }}
        />

        {/* JANBAAZ FC Watermark Crest in Background (Subtly Blurry & Atmospheric) */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden z-0">
          <img
            src={JANBAAZ_LOGO_DATA_URL}
            alt="JANBAAZ FC Watermark"
            className="w-[340px] sm:w-[480px] md:w-[540px] aspect-square object-contain opacity-[0.14] blur-[3px] scale-105 filter mix-blend-screen transition-opacity"
          />
        </div>

        {/* Card Header: Tournament / Date / Venue */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 border-b border-white/[0.08]">
          <div>
            <div className="flex items-center gap-2.5">
              <img
                src={JANBAAZ_LOGO_DATA_URL}
                alt="JANBAAZ FC Logo"
                className="h-7 w-7 object-contain rounded-lg drop-shadow-[0_0_8px_rgba(0,245,155,0.4)]"
              />
              <span className="font-display font-black text-lg tracking-tight text-white uppercase">
                JANBAAZ <span className="text-pitch neon-text">FC</span>
              </span>
              <span className="rounded-full bg-pitch/15 px-2.5 py-0.5 text-[10px] font-extrabold text-pitch border border-pitch/30 uppercase tracking-widest font-mono">
                Official Scoreboard
              </span>
            </div>
            <h1 className="mt-1.5 text-xl sm:text-2xl font-black text-white font-display tracking-tight">
              {match.title || "Match Fixture"}
            </h1>
          </div>

          <div className="flex flex-col sm:items-end text-xs text-slate-400 space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-slate-300 font-mono">
              <Calendar className="h-3.5 w-3.5 text-pitch" />
              <span>{formatDate(match.date)}</span>
            </div>
            {match.location && (
              <div className="flex items-center gap-1.5 font-medium">
                <MapPin className="h-3.5 w-3.5 text-electric-cyan" />
                <span>{match.location}</span>
              </div>
            )}
          </div>
        </div>

        {/* BROADCAST SCOREBOARD ARENA */}
        <div className="rounded-3xl bg-surface/85 border border-white/[0.1] p-6 sm:p-8 backdrop-blur-xl shadow-glass relative overflow-hidden">
          {/* Subtle logo glow in arena */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-0">
            <img
              src={JANBAAZ_LOGO_DATA_URL}
              alt="JANBAAZ FC Arena Crest"
              className="w-48 sm:w-64 md:w-80 aspect-square object-contain opacity-[0.10] blur-[2.5px] filter mix-blend-screen"
            />
          </div>

          <div className="grid grid-cols-7 items-center text-center gap-3 relative z-10">
            {/* HOME TEAM */}
            <div className="col-span-3 flex flex-col items-center">
              <div
                className="h-16 w-16 sm:h-24 sm:w-24 rounded-2xl sm:rounded-3xl flex items-center justify-center font-black text-white shadow-2xl text-2xl sm:text-3xl border-2 border-white/20 transition-transform hover:scale-105"
                style={{ backgroundColor: match.homeTeam.color }}
              >
                {match.homeTeam.shortName || match.homeTeam.name.slice(0, 3).toUpperCase()}
              </div>
              <h2 className="mt-3 text-base sm:text-xl font-black text-white font-display line-clamp-1">
                {match.homeTeam.name}
              </h2>
              <span className="mt-1 text-xs text-slate-400 font-bold uppercase tracking-wider font-mono">
                Home Club
              </span>
            </div>

            {/* SCORE DISPLAY */}
            <div className="col-span-1 flex flex-col items-center justify-center">
              <div className="flex items-center justify-center gap-1 sm:gap-2 text-4xl sm:text-6xl font-black font-display">
                <span
                  className={
                    match.homeScore > match.awayScore
                      ? "text-pitch neon-text"
                      : match.homeScore < match.awayScore
                      ? "text-slate-400"
                      : "text-white"
                  }
                >
                  {match.homeScore}
                </span>
                <span className="text-slate-600 text-3xl sm:text-5xl">:</span>
                <span
                  className={
                    match.awayScore > match.homeScore
                      ? "text-pitch neon-text"
                      : match.awayScore < match.homeScore
                      ? "text-slate-400"
                      : "text-white"
                  }
                >
                  {match.awayScore}
                </span>
              </div>

              {/* Status Badge */}
              <div className="mt-2">
                <span className="rounded-full bg-navy-950/90 border border-pitch/30 px-3.5 py-1 text-[11px] font-black text-pitch tracking-widest uppercase font-mono shadow-inner">
                  Full Time
                </span>
              </div>
            </div>

            {/* AWAY TEAM */}
            <div className="col-span-3 flex flex-col items-center">
              <div
                className="h-16 w-16 sm:h-24 sm:w-24 rounded-2xl sm:rounded-3xl flex items-center justify-center font-black text-white shadow-2xl text-2xl sm:text-3xl border-2 border-white/20 transition-transform hover:scale-105"
                style={{ backgroundColor: match.awayTeam.color }}
              >
                {match.awayTeam.shortName || match.awayTeam.name.slice(0, 3).toUpperCase()}
              </div>
              <h2 className="mt-3 text-base sm:text-xl font-black text-white font-display line-clamp-1">
                {match.awayTeam.name}
              </h2>
              <span className="mt-1 text-xs text-slate-400 font-bold uppercase tracking-wider font-mono">
                Away Club
              </span>
            </div>
          </div>

          {/* Outcome Verdict Banner */}
          <div className="mt-6 pt-4 border-t border-white/[0.08] text-center relative z-10">
            {isDraw ? (
              <span className="inline-flex items-center gap-2 rounded-2xl bg-amber-400/15 border border-amber-400/40 px-5 py-2 text-xs font-black text-amber-300">
                <Trophy className="h-4 w-4" />
                <span>Match Concluded in a Stalemate Draw</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-2xl bg-pitch/20 border border-pitch/40 px-5 py-2 text-xs font-black text-pitch shadow-glow">
                <Award className="h-4 w-4" />
                <span>Victory Claimed by {winner?.name}!</span>
              </span>
            )}
          </div>
        </div>

        {/* DETAILED GOAL EVENTS BREAKDOWN */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* Home Team Goals */}
          <div className="rounded-3xl bg-surface/75 border border-white/[0.08] p-5 space-y-3 backdrop-blur-md">
            <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
              <span className="text-xs font-black uppercase tracking-wider text-slate-300 font-mono">
                {match.homeTeam.name}
              </span>
              <span className="text-xs font-mono font-black text-pitch">
                {homeGoals.length} Goals
              </span>
            </div>

            {homeGoals.length > 0 ? (
              <div className="space-y-2">
                {homeGoals.map((g: any, i: number) => {
                  const isHatTrick = hatTrickPlayerIds.has(g.playerId);
                  return (
                    <div
                      key={i}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-navy-950/70 border border-white/[0.06] text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">{g.player.name}</span>
                        {g.isOwnGoal && (
                          <span className="rounded bg-rose-500/20 text-rose-300 text-[10px] font-bold px-1.5 py-0.5 border border-rose-500/30">
                            Own Goal
                          </span>
                        )}
                        {isHatTrick && !g.isOwnGoal && (
                          <span className="rounded bg-amber-400/20 text-amber-300 text-[10px] font-bold px-1.5 py-0.5 border border-amber-400/40 flex items-center gap-1 shadow-glowAmber">
                            <Flame className="h-3 w-3 text-amber-400" />
                            <span>Hat-Trick</span>
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-pitch font-bold">
                        {g.minute ? `${g.minute}'` : "Goal"}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-500 py-3 text-center">No goals recorded</p>
            )}
          </div>

          {/* Away Team Goals */}
          <div className="rounded-3xl bg-surface/75 border border-white/[0.08] p-5 space-y-3 backdrop-blur-md">
            <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
              <span className="text-xs font-black uppercase tracking-wider text-slate-300 font-mono">
                {match.awayTeam.name}
              </span>
              <span className="text-xs font-mono font-black text-pitch">
                {awayGoals.length} Goals
              </span>
            </div>

            {awayGoals.length > 0 ? (
              <div className="space-y-2">
                {awayGoals.map((g: any, i: number) => {
                  const isHatTrick = hatTrickPlayerIds.has(g.playerId);
                  return (
                    <div
                      key={i}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-navy-950/70 border border-white/[0.06] text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">{g.player.name}</span>
                        {g.isOwnGoal && (
                          <span className="rounded bg-rose-500/20 text-rose-300 text-[10px] font-bold px-1.5 py-0.5 border border-rose-500/30">
                            Own Goal
                          </span>
                        )}
                        {isHatTrick && !g.isOwnGoal && (
                          <span className="rounded bg-amber-400/20 text-amber-300 text-[10px] font-bold px-1.5 py-0.5 border border-amber-400/40 flex items-center gap-1 shadow-glowAmber">
                            <Flame className="h-3 w-3 text-amber-400" />
                            <span>Hat-Trick</span>
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-pitch font-bold">
                        {g.minute ? `${g.minute}'` : "Goal"}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-500 py-3 text-center">No goals recorded</p>
            )}
          </div>
        </div>

        {/* Match Notes */}
        {(() => {
          const cleanNotes = (match.notes || "")
            .replace(/<!-- JANBAAZ_LINEUP_DATA:[\s\S]*?-->/g, "")
            .trim();
          if (!cleanNotes) return null;
          return (
            <div className="rounded-2xl bg-surface/60 border border-white/[0.06] p-4">
              <div className="text-[11px] font-bold uppercase text-slate-400 tracking-wider mb-1 font-mono">
                Post-Match Highlights & Notes
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed italic">
                &ldquo;{cleanNotes}&rdquo;
              </p>
            </div>
          );
        })()}

        {/* Watermark Footer for Instagram / WhatsApp PNG */}
        <div className="relative z-10 pt-4 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-slate-400 font-mono">
          <div className="flex items-center gap-2">
            <img
              src={JANBAAZ_LOGO_DATA_URL}
              alt="JANBAAZ FC"
              className="h-4 w-4 object-contain rounded-full"
            />
            <span>JANBAAZ FC Official Match Summary</span>
          </div>
          <span>Verified Fixture</span>
        </div>
      </div>

      {/* MATCH CARD STUDIO MODAL */}
      <MatchCardGeneratorModal
        isOpen={isCardModalOpen}
        onClose={() => setIsCardModalOpen(false)}
        match={match}
      />
    </div>
  );
}
