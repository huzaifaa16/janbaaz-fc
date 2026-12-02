"use client";

import React from "react";
import {
  CardConfig,
  CardTemplate,
  CardFormat,
  CardTheme,
  FORMAT_DIMENSIONS,
} from "./types";
import {
  Trophy,
  Layout,
  Palette,
  Eye,
  Check,
  Download,
  Share2,
  Copy,
  MessageCircle,
  Sparkles,
  User,
  Shield,
  Layers,
  CheckCircle2,
} from "lucide-react";

interface MatchCardControlsProps {
  config: CardConfig;
  onChange: (updater: (prev: CardConfig) => CardConfig) => void;
  match: any;
  participatingPlayers: Array<{
    id: string;
    name: string;
    jerseyNumber: number | null;
    position: string | null;
    teamName: string;
    goals: number;
  }>;
  onDownload: () => void;
  onShare: () => void;
  onCopyLink: () => void;
  onWhatsAppShare: () => void;
  downloading: boolean;
  copied: boolean;
}

export function MatchCardControls({
  config,
  onChange,
  match,
  participatingPlayers,
  onDownload,
  onShare,
  onCopyLink,
  onWhatsAppShare,
  downloading,
  copied,
}: MatchCardControlsProps) {
  const templates: Array<{
    id: CardTemplate;
    name: string;
    desc: string;
    icon: any;
  }> = [
    {
      id: "result",
      name: "Match Result",
      desc: "Broadcast scoreboard with team crests & winner banner",
      icon: Trophy,
    },
    {
      id: "scorers",
      name: "Goal Scorers",
      desc: "Detailed timeline of goalscorers, minutes & hat-tricks",
      icon: Layers,
    },
    {
      id: "spotlight",
      name: "Player Spotlight",
      desc: "Individual star player showcase & match statistics",
      icon: User,
    },
  ];

  const formats: CardFormat[] = ["portrait", "story", "landscape"];

  const themes: Array<{ id: CardTheme; name: string; color: string }> = [
    { id: "obsidian", name: "Pitch Obsidian", color: "#00F59B" },
    { id: "floodlights", name: "Floodlights", color: "#38BDF8" },
    { id: "neon", name: "Electric Neon", color: "#00F59B" },
    { id: "champions", name: "Midnight Gold", color: "#FBBF24" },
  ];

  const spotlightPresets = [
    "PLAYER OF THE MATCH",
    "TOP PERFORMER",
    "STAR STRIKER",
    "CAPTAIN'S SPOTLIGHT",
  ];

  return (
    <div className="flex flex-col h-full overflow-y-auto p-5 sm:p-6 space-y-6 text-sm">
      {/* 1. TEMPLATE SELECTION */}
      <div className="space-y-3">
        <label className="text-xs font-black uppercase text-slate-400 font-mono tracking-wider flex items-center gap-1.5">
          <Layout className="h-3.5 w-3.5 text-[#00F59B]" />
          <span>Card Design Template</span>
        </label>
        <div className="grid grid-cols-1 gap-2.5">
          {templates.map((t) => {
            const isSelected = config.template === t.id;
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onChange((prev) => ({ ...prev, template: t.id }))}
                className={`flex items-start gap-3 p-3.5 rounded-2xl border text-left transition-all ${
                  isSelected
                    ? "bg-[#00F59B]/15 border-[#00F59B] text-white shadow-[0_0_20px_rgba(0,245,155,0.2)]"
                    : "bg-[#111C35]/70 border-white/10 text-slate-300 hover:border-white/20 hover:bg-[#111C35]"
                }`}
              >
                <div
                  className={`p-2 rounded-xl mt-0.5 ${
                    isSelected
                      ? "bg-[#00F59B] text-[#040711]"
                      : "bg-[#040711] text-slate-400"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-white">{t.name}</span>
                    {isSelected && (
                      <CheckCircle2 className="h-4 w-4 text-[#00F59B]" />
                    )}
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
                    {t.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. FORMAT / ASPECT RATIO */}
      <div className="space-y-3">
        <label className="text-xs font-black uppercase text-slate-400 font-mono tracking-wider flex items-center gap-1.5">
          <Palette className="h-3.5 w-3.5 text-[#00F59B]" />
          <span>Export Dimensions & Format</span>
        </label>
        <div className="grid grid-cols-3 gap-2">
          {formats.map((f) => {
            const dim = FORMAT_DIMENSIONS[f];
            const isSelected = config.format === f;
            return (
              <button
                key={f}
                type="button"
                onClick={() => onChange((prev) => ({ ...prev, format: f }))}
                className={`flex flex-col items-center text-center p-3 rounded-2xl border transition-all ${
                  isSelected
                    ? "bg-[#00F59B]/15 border-[#00F59B] text-white shadow-[0_0_15px_rgba(0,245,155,0.2)]"
                    : "bg-[#111C35]/70 border-white/10 text-slate-400 hover:border-white/20 hover:text-white"
                }`}
              >
                <span className="text-xs font-black uppercase tracking-wider">
                  {f === "portrait" ? "Feed" : f === "story" ? "Story" : "Banner"}
                </span>
                <span className="text-[10px] font-mono text-slate-400 mt-1">
                  {dim.aspectRatio}
                </span>
                <span className="text-[10px] font-mono text-[#00F59B] mt-0.5">
                  {dim.width}×{dim.height}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. THEME SELECTION */}
      <div className="space-y-3">
        <label className="text-xs font-black uppercase text-slate-400 font-mono tracking-wider flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-[#00F59B]" />
          <span>Lighting & Background Atmosphere</span>
        </label>
        <div className="grid grid-cols-2 gap-2">
          {themes.map((th) => {
            const isSelected = config.theme === th.id;
            return (
              <button
                key={th.id}
                type="button"
                onClick={() => onChange((prev) => ({ ...prev, theme: th.id }))}
                className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                  isSelected
                    ? "bg-[#111C35] border-[#00F59B] text-white"
                    : "bg-[#111C35]/50 border-white/10 text-slate-400 hover:border-white/20 hover:text-white"
                }`}
              >
                <span
                  className="h-3 w-3 rounded-full shrink-0"
                  style={{ backgroundColor: th.color }}
                />
                <span className="text-xs font-bold truncate">{th.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. TEMPLATE C SPOTLIGHT CONFIG */}
      {config.template === "spotlight" && (
        <div className="space-y-3 p-4 rounded-2xl bg-[#040711]/60 border border-white/10">
          <label className="text-xs font-black uppercase text-[#00F59B] font-mono tracking-wider flex items-center gap-1.5">
            <User className="h-3.5 w-3.5" />
            <span>Select Spotlight Player</span>
          </label>

          <select
            value={config.spotlightPlayerId || participatingPlayers[0]?.id || ""}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, spotlightPlayerId: e.target.value }))
            }
            className="w-full rounded-xl bg-[#111C35] border border-white/10 px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-[#00F59B]"
          >
            {participatingPlayers.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.teamName}) {p.goals > 0 ? `• ${p.goals} Goals` : ""}
              </option>
            ))}
          </select>

          <div className="pt-2">
            <label className="text-[11px] font-bold uppercase text-slate-400 font-mono tracking-wider block mb-1.5">
              Award Title Ribbon
            </label>
            <div className="grid grid-cols-2 gap-1.5 mb-2">
              {spotlightPresets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({ ...prev, spotlightTitle: preset }))
                  }
                  className={`px-2 py-1.5 rounded-lg text-[10px] font-black uppercase font-mono tracking-wider truncate border transition-all ${
                    config.spotlightTitle === preset
                      ? "bg-amber-400/20 text-amber-300 border-amber-400/50"
                      : "bg-[#111C35] border-white/5 text-slate-400 hover:text-white"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 5. VISIBILITY TOGGLES */}
      <div className="space-y-3">
        <label className="text-xs font-black uppercase text-slate-400 font-mono tracking-wider flex items-center gap-1.5">
          <Eye className="h-3.5 w-3.5 text-[#00F59B]" />
          <span>Card Elements & Badges</span>
        </label>
        <div className="space-y-2">
          {[
            { key: "showBranding", label: "JANBAAZ FC Official Branding" },
            { key: "showTitle", label: "Tournament / Match Title" },
            { key: "showDate", label: "Match Date" },
            { key: "showVenue", label: "Venue / Pitch Location" },
          ].map(({ key, label }) => {
            const isChecked = Boolean(config[key as keyof CardConfig]);
            return (
              <label
                key={key}
                className="flex items-center justify-between p-2.5 rounded-xl bg-[#111C35]/50 border border-white/5 hover:border-white/15 cursor-pointer text-xs"
              >
                <span className="font-semibold text-slate-300">{label}</span>
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      [key]: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-white/20 text-[#00F59B] focus:ring-[#00F59B] bg-[#040711]"
                />
              </label>
            );
          })}
        </div>
      </div>

      {/* 6. PRIMARY ACTIONS (Download & Sharing) */}
      <div className="pt-4 border-t border-white/10 space-y-3">
        {/* Download Button */}
        <button
          type="button"
          onClick={onDownload}
          disabled={downloading}
          className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 via-[#00F59B] to-emerald-400 text-[#040711] font-black text-sm tracking-wide shadow-[0_0_25px_rgba(0,245,155,0.4)] hover:shadow-[0_0_35px_rgba(0,245,155,0.6)] transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
        >
          <Download className="h-4 w-4 stroke-[2.5]" />
          <span>
            {downloading ? "Rendering High-Res PNG..." : "Download Match Card (PNG)"}
          </span>
        </button>

        {/* Share buttons row */}
        <div className="grid grid-cols-3 gap-2">
          {/* Native Share */}
          <button
            type="button"
            onClick={onShare}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#111C35] border border-white/10 text-xs font-bold text-slate-200 hover:bg-white/10 hover:text-white transition-all"
            title="Share graphic natively"
          >
            <Share2 className="h-3.5 w-3.5 text-[#00F59B]" />
            <span>Share</span>
          </button>

          {/* WhatsApp Share */}
          <button
            type="button"
            onClick={onWhatsAppShare}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#25D366]/15 border border-[#25D366]/30 text-xs font-bold text-[#25D366] hover:bg-[#25D366]/25 transition-all"
            title="Share to WhatsApp"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>WhatsApp</span>
          </button>

          {/* Copy Link */}
          <button
            type="button"
            onClick={onCopyLink}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#111C35] border border-white/10 text-xs font-bold text-slate-200 hover:bg-white/10 hover:text-white transition-all"
            title="Copy match URL"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#00F59B]" />
                <span className="text-[#00F59B]">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-slate-400" />
                <span>Copy Link</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
