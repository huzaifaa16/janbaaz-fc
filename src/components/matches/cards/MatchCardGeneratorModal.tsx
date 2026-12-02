"use client";

import React, { useState, useRef, useMemo } from "react";
import { X, Sparkles, Camera, Check, AlertCircle } from "lucide-react";
import { toPng } from "html-to-image";
import { CardConfig, FORMAT_DIMENSIONS } from "./types";
import { MatchCardPreview } from "./MatchCardPreview";
import { MatchCardControls } from "./MatchCardControls";
import { formatDate } from "@/lib/utils";

interface MatchCardGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  match: any;
}

export function MatchCardGeneratorModal({
  isOpen,
  onClose,
  match,
}: MatchCardGeneratorModalProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  // Extract participating players for Spotlight template
  const participatingPlayers = useMemo(() => {
    const map = new Map<
      string,
      {
        id: string;
        name: string;
        jerseyNumber: number | null;
        position: string | null;
        teamName: string;
        goals: number;
      }
    >();

    for (const part of match.participations || []) {
      map.set(part.playerId, {
        id: part.player.id,
        name: part.player.name,
        jerseyNumber: part.player.jerseyNumber,
        position: part.player.position,
        teamName: part.team.name,
        goals: 0,
      });
    }

    for (const g of match.goals || []) {
      if (!map.has(g.playerId) && g.player) {
        map.set(g.playerId, {
          id: g.player.id,
          name: g.player.name,
          jerseyNumber: g.player.jerseyNumber,
          position: g.player.position,
          teamName: g.team.name,
          goals: 0,
        });
      }
      if (!g.isOwnGoal && map.has(g.playerId)) {
        map.get(g.playerId)!.goals += 1;
      }
    }

    return Array.from(map.values()).sort(
      (a, b) => b.goals - a.goals || a.name.localeCompare(b.name)
    );
  }, [match]);

  const [config, setConfig] = useState<CardConfig>(() => ({
    template: "result",
    format: "portrait",
    theme: "obsidian",
    showScorers: true,
    showDate: true,
    showVenue: true,
    showBranding: true,
    showTitle: true,
    spotlightPlayerId: participatingPlayers[0]?.id || "",
    spotlightTitle: "PLAYER OF THE MATCH",
  }));

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  if (!isOpen) return null;

  // Download high-resolution PNG
  const handleDownload = async () => {
    if (!cardRef.current) return;
    try {
      setDownloading(true);
      const dimensions = FORMAT_DIMENSIONS[config.format];
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 1,
        width: dimensions.width,
        height: dimensions.height,
      });

      const link = document.createElement("a");
      const safeHome = match.homeTeam.name.replace(/\s+/g, "_");
      const safeAway = match.awayTeam.name.replace(/\s+/g, "_");
      link.download = `JANBAAZ_FC_${safeHome}_vs_${safeAway}_${config.template}_${config.format}.png`;
      link.href = dataUrl;
      link.click();
      showToast("Match card downloaded in high resolution!");
    } catch (err) {
      console.error("Export error:", err);
      showToast("Could not export image. Please try again.", "error");
    } finally {
      setDownloading(false);
    }
  };

  // Native Share API
  const handleShare = async () => {
    if (!cardRef.current) return;
    try {
      setDownloading(true);
      const dimensions = FORMAT_DIMENSIONS[config.format];
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 1,
        width: dimensions.width,
        height: dimensions.height,
      });

      const blob = await (await fetch(dataUrl)).blob();
      const safeHome = match.homeTeam.name.replace(/\s+/g, "_");
      const safeAway = match.awayTeam.name.replace(/\s+/g, "_");
      const filename = `JANBAAZ_FC_${safeHome}_vs_${safeAway}.png`;
      const file = new File([blob], filename, { type: "image/png" });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `${match.homeTeam.name} vs ${match.awayTeam.name}`,
          text: `⚽ JANBAAZ FC Match Result: ${match.homeTeam.name} ${match.homeScore} - ${match.awayScore} ${match.awayTeam.name}`,
        });
        showToast("Match card shared successfully!");
      } else if (navigator.share) {
        await navigator.share({
          title: `${match.homeTeam.name} vs ${match.awayTeam.name}`,
          text: `⚽ JANBAAZ FC Match Result: ${match.homeTeam.name} ${match.homeScore} - ${match.awayScore} ${match.awayTeam.name}`,
          url: window.location.href,
        });
        showToast("Match link shared successfully!");
      } else {
        await navigator.clipboard.writeText(window.location.href);
        showToast("Sharing not supported on this device. Link copied to clipboard!");
      }
    } catch (err: any) {
      if (err?.name !== "AbortError") {
        console.error("Share error:", err);
        try {
          await navigator.clipboard.writeText(window.location.href);
          showToast("Match link copied to clipboard!");
        } catch {
          showToast("Could not share card.", "error");
        }
      }
    } finally {
      setDownloading(false);
    }
  };

  // WhatsApp Share
  const handleWhatsAppShare = () => {
    const matchUrl = typeof window !== "undefined" ? window.location.href : "";
    const text = `⚽ *JANBAAZ FC Match Result!*

*${match.homeTeam.name}* ${match.homeScore} - ${match.awayScore} *${match.awayTeam.name}*
📅 Date: ${formatDate(match.date)}${match.location ? `\n🏟️ Venue: ${match.location}` : ""}

View full match details:
${matchUrl}`;

    const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  // Copy Match URL
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      showToast("Match link copied to clipboard!");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast("Could not copy link.", "error");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-5 py-3 rounded-2xl shadow-2xl text-xs sm:text-sm font-bold border transition-all animate-in slide-in-from-top-4 duration-300 ${
            toast.type === "error"
              ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
              : "bg-[#00F59B]/20 text-[#00F59B] border-[#00F59B]/40 shadow-[0_0_25px_rgba(0,245,155,0.3)]"
          }`}
        >
          {toast.type === "error" ? (
            <AlertCircle className="h-4 w-4 text-rose-400" />
          ) : (
            <Check className="h-4 w-4 text-[#00F59B]" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Main Studio Modal Window */}
      <div className="relative w-full max-w-6xl h-[92vh] max-h-[950px] rounded-3xl bg-[#080E1E] border border-white/10 shadow-2xl flex flex-col overflow-hidden backdrop-blur-2xl">
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#111C35]/80 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#00F59B]/15 border border-[#00F59B]/30 text-[#00F59B] shadow-[0_0_15px_rgba(0,245,155,0.3)]">
              <Camera className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-white font-display">
                  Match Card Studio
                </h2>
                <span className="rounded-full bg-[#00F59B]/15 px-2.5 py-0.5 text-[10px] font-black text-[#00F59B] uppercase font-mono">
                  JANBAAZ FC
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Generate, download, and share professional graphics for WhatsApp and Instagram.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-2xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            title="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body: Split View (Controls on Left, Live Canvas on Right) */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          {/* Controls Panel (Desktop: 5 cols, Mobile: bottom) */}
          <div className="lg:col-span-5 border-r border-white/10 bg-[#080E1E] overflow-y-auto">
            <MatchCardControls
              config={config}
              onChange={setConfig}
              match={match}
              participatingPlayers={participatingPlayers}
              onDownload={handleDownload}
              onShare={handleShare}
              onCopyLink={handleCopyLink}
              onWhatsAppShare={handleWhatsAppShare}
              downloading={downloading}
              copied={copied}
            />
          </div>

          {/* Live Preview Canvas (Desktop: 7 cols) */}
          <div className="lg:col-span-7 bg-[#040711] overflow-hidden flex flex-col">
            <MatchCardPreview
              match={match}
              config={config}
              cardRef={cardRef}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
