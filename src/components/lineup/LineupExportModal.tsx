"use client";

import React, { useRef, useState } from "react";
import {
  FormationDefinition,
  PlacedSlot,
  LineupPlayer,
  LineupInitialMatch,
  LineupInitialTeam,
} from "./types";
import { JANBAAZ_LOGO_DATA_URL } from "@/lib/janbaaz-logo";
import { formatDate } from "@/lib/utils";
import { toPng } from "html-to-image";
import {
  X,
  Download,
  Share2,
  Check,
  Loader2,
  Calendar,
  MapPin,
  Shield,
  Layers,
} from "lucide-react";

interface LineupExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  formation: FormationDefinition;
  placedSlots: Record<string, PlacedSlot>;
  allPlayersMap: Map<string, LineupPlayer>;
  team: LineupInitialTeam;
  match: LineupInitialMatch | null;
  lineupTitle: string;
}

export function LineupExportModal({
  isOpen,
  onClose,
  formation,
  placedSlots,
  allPlayersMap,
  team,
  match,
  lineupTitle,
}: LineupExportModalProps) {
  const posterRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  // Identify starting XI / VII vs reserves (bench)
  const startingPlayerIds = new Set<string>();
  Object.values(placedSlots).forEach((slot) => {
    if (slot.playerId) startingPlayerIds.add(slot.playerId);
  });

  const startingPlayers = Array.from(startingPlayerIds).map((id) =>
    allPlayersMap.get(id)
  ).filter(Boolean) as LineupPlayer[];

  const benchPlayers = team.players.filter((p) => !startingPlayerIds.has(p.id));

  // Download high-resolution PNG
  const handleDownload = async () => {
    if (!posterRef.current) return;
    try {
      setDownloading(true);
      const dataUrl = await toPng(posterRef.current, {
        cacheBust: true,
        pixelRatio: 2.5,
        backgroundColor: "#050B18",
      });

      const link = document.createElement("a");
      const filename = `${team.name}_${formation.id}_lineup.png`.replace(/\s+/g, "_");
      link.download = filename;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Export error:", err);
    } finally {
      setDownloading(false);
    }
  };

  // Web Share or copy image/link
  const handleShare = async () => {
    if (!posterRef.current) return;
    try {
      if (navigator.share) {
        const dataUrl = await toPng(posterRef.current, { pixelRatio: 2.0 });
        const blob = await (await fetch(dataUrl)).blob();
        const file = new File([blob], `${team.name}_lineup.png`, { type: "image/png" });
        await navigator.share({
          title: `${team.name} Starting VII - ${formation.id}`,
          text: `Tactical starting lineup for ${team.name} (${formation.id}) on JANBAAZ FC`,
          files: [file],
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      // Ignore user cancellation
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-xl overflow-y-auto">
      <div className="relative w-full max-w-4xl rounded-3xl border border-white/[0.12] bg-navy-950 p-4 sm:p-6 shadow-2xl my-auto">
        {/* MODAL HEADER */}
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-pitch animate-pulse" />
            <h3 className="text-sm font-black uppercase tracking-wider text-white font-mono">
              Tactical Lineup Poster Export
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-surface hover:text-white transition-all"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* POSTER PREVIEW CANVAS */}
        <div className="my-5 overflow-auto max-h-[70vh] flex justify-center rounded-2xl bg-black/60 p-2 sm:p-4 border border-white/[0.06]">
          <div
            ref={posterRef}
            style={{ width: "960px", backgroundColor: "#050B18" }}
            className="p-8 rounded-3xl relative overflow-hidden text-white flex flex-col justify-between select-none box-border shadow-2xl"
          >
            {/* Ambient team glow flares */}
            <div
              className="absolute -top-32 -left-32 w-[450px] h-[450px] rounded-full blur-[140px] pointer-events-none opacity-25"
              style={{ backgroundColor: team.color || "#00F59B" }}
            />
            <div className="absolute -bottom-32 -right-32 w-[450px] h-[450px] rounded-full blur-[140px] pointer-events-none opacity-20 bg-pitch" />

            {/* Subtle blurry crest watermark in background */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden z-0">
              <img
                src={JANBAAZ_LOGO_DATA_URL}
                alt="JANBAAZ FC Watermark"
                className="w-[520px] h-[520px] aspect-square object-contain opacity-[0.11] blur-[3px] scale-105 filter mix-blend-screen"
              />
            </div>

            {/* TOP BAR: BRANDING, TITLE, FIXTURE */}
            <div className="relative z-10 flex items-start justify-between pb-6 border-b border-white/10">
              <div className="flex items-center gap-3.5">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#040711] border border-white/20 shadow-[0_0_20px_rgba(0,245,155,0.4)] overflow-hidden p-1.5">
                  <img
                    src={JANBAAZ_LOGO_DATA_URL}
                    alt="JANBAAZ FC"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-black tracking-tight text-white uppercase font-display">
                      JANBAAZ <span className="text-pitch">FC</span>
                    </span>
                    <span className="rounded-full bg-pitch/20 px-2.5 py-0.5 text-[10px] font-black text-pitch border border-pitch/40 uppercase font-mono tracking-widest">
                      STARTING VII
                    </span>
                  </div>
                  <h2 className="text-sm font-bold text-slate-300 mt-0.5">
                    {lineupTitle || `${team.name} Tactical Lineup`}
                  </h2>
                </div>
              </div>

              <div className="text-right">
                <div className="text-xl font-black font-mono text-pitch">
                  FORMATION {formation.id}
                </div>
                <div className="text-xs text-slate-400 font-mono mt-0.5">
                  {formation.name}
                </div>
                {match && (
                  <div className="text-[11px] text-amber-400 font-mono mt-1">
                    Fixture: {match.homeTeam.name} vs {match.awayTeam.name} · {formatDate(match.date)}
                  </div>
                )}
              </div>
            </div>

            {/* MIDDLE SECTION: PITCH & SQUAD INFO */}
            <div className="relative z-10 grid grid-cols-12 gap-8 my-6 items-center">
              {/* Left / Center: Pitch (7 Cols) */}
              <div className="col-span-7 flex justify-center">
                <div className="relative aspect-[3/4] w-full max-w-[460px] rounded-3xl overflow-hidden shadow-2xl border-4 border-[#0c2a18] bg-[#114424]">
                  {/* Alternating lawn stripes */}
                  <div className="absolute inset-0 flex flex-col pointer-events-none z-0">
                    {[...Array(10)].map((_, i) => (
                      <div
                        key={i}
                        className={`flex-1 w-full ${
                          i % 2 === 0 ? "bg-[#144d29]/90" : "bg-[#114223]/90"
                        }`}
                      />
                    ))}
                  </div>

                  {/* Pitch markings */}
                  <svg
                    viewBox="0 0 100 133.33"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full pointer-events-none z-0 stroke-white/80"
                    strokeWidth="0.6"
                    fill="none"
                  >
                    <rect x="4" y="4" width="92" height="125.33" />
                    <line x1="4" y1="66.67" x2="96" y2="66.67" />
                    <circle cx="50" cy="66.67" r="14" />
                    <circle cx="50" cy="66.67" r="0.8" fill="white" />
                    <rect x="22" y="4" width="56" height="22" />
                    <rect x="34" y="4" width="32" height="9" />
                    <circle cx="50" cy="18" r="0.8" fill="white" />
                    <rect x="22" y="107.33" width="56" height="22" />
                    <rect x="34" y="120.33" width="32" height="9" />
                    <circle cx="50" cy="115.33" r="0.8" fill="white" />
                  </svg>

                  {/* Render markers */}
                  {formation.slots.map((slot) => {
                    const placed = placedSlots[slot.id];
                    const posX = placed?.x ?? slot.defaultX;
                    const posY = placed?.y ?? slot.defaultY;
                    const player = placed?.playerId ? allPlayersMap.get(placed.playerId) : null;
                    const isGK = slot.category === "GK";

                    return (
                      <div
                        key={slot.id}
                        style={{
                          left: `${posX}%`,
                          top: `${posY}%`,
                          transform: "translate(-50%, -50%)",
                        }}
                        className="absolute z-20 flex flex-col items-center"
                      >
                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-full text-xs font-black shadow-xl border-2 ${
                            isGK
                              ? "bg-gradient-to-tr from-amber-600 via-amber-400 to-amber-200 text-navy-950 border-amber-200"
                              : "text-white border-white"
                          }`}
                          style={
                            !isGK
                              ? { backgroundColor: player?.teamColor || team.color || "#00F59B" }
                              : undefined
                          }
                        >
                          {player?.jerseyNumber !== null && player?.jerseyNumber !== undefined
                            ? player.jerseyNumber
                            : slot.shortRole}
                        </div>
                        <span className="mt-1 max-w-[90px] truncate rounded bg-navy-950/95 border border-white/20 px-1.5 py-0.5 text-[9px] font-bold text-white text-center">
                          {player?.name || slot.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right: Squad Lists (5 Cols) */}
              <div className="col-span-5 space-y-4">
                {/* Starting VII List */}
                <div className="rounded-2xl border border-white/[0.08] bg-surface/70 p-4">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-pitch mb-2 pb-1 border-b border-white/[0.06]">
                    Starting Lineup (7)
                  </div>
                  <div className="space-y-1.5">
                    {formation.slots.map((slot) => {
                      const placed = placedSlots[slot.id];
                      const player = placed?.playerId ? allPlayersMap.get(placed.playerId) : null;
                      return (
                        <div
                          key={slot.id}
                          className="flex items-center justify-between text-xs py-1 px-2 rounded-lg bg-navy-950/50"
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-pitch font-bold w-7">
                              {slot.shortRole}
                            </span>
                            <span className="font-semibold text-white truncate max-w-[150px]">
                              {player ? player.name : "— Unassigned —"}
                            </span>
                          </div>
                          {player?.jerseyNumber !== null && player?.jerseyNumber !== undefined && (
                            <span className="font-mono text-slate-400 font-bold">
                              #{player.jerseyNumber}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Reserves Bench */}
                {benchPlayers.length > 0 && (
                  <div className="rounded-2xl border border-white/[0.08] bg-surface/70 p-4">
                    <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-2 pb-1 border-b border-white/[0.06]">
                      Substitutes & Reserves ({benchPlayers.length})
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {benchPlayers.slice(0, 10).map((p) => (
                        <span
                          key={p.id}
                          className="rounded-lg bg-navy-950/60 border border-white/[0.06] px-2 py-1 text-[11px] text-slate-300 font-semibold"
                        >
                          {p.name} {p.jerseyNumber !== null ? `(#${p.jerseyNumber})` : ""}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* FOOTER */}
            <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400 font-mono">
              <div className="flex items-center gap-2">
                <img
                  src={JANBAAZ_LOGO_DATA_URL}
                  alt="JANBAAZ FC"
                  className="h-4 w-4 object-contain rounded-full"
                />
                <span>JANBAAZ FC Tactical Command · 7-a-Side System</span>
              </div>
              <span>Official Squad Card</span>
            </div>
          </div>
        </div>

        {/* MODAL ACTIONS */}
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-slate-400 font-mono">
            High-resolution PNG ready for WhatsApp, Instagram, or printing.
          </p>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 rounded-2xl bg-surface/90 border border-white/[0.1] px-4 py-2.5 text-xs font-semibold text-slate-200 hover:text-white transition-all"
            >
              <Share2 className="h-4 w-4" />
              <span>{copied ? "Link Copied!" : "Share Lineup"}</span>
            </button>

            <button
              type="button"
              disabled={downloading}
              onClick={handleDownload}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pitch via-pitch-hover to-pitch px-5 py-2.5 text-xs font-black text-navy-950 shadow-glow hover:shadow-glowLg hover:scale-105 active:scale-95 disabled:opacity-50 transition-all"
            >
              {downloading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4 stroke-[2.5]" />
              )}
              <span>Download PNG Poster</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
