"use client";

import React, { useState } from "react";
import {
  FormationDefinition,
  CustomPreset,
  LineupInitialMatch,
  LineupInitialTeam,
} from "./types";
import { FORMATIONS_7_A_SIDE } from "./formations";
import {
  RotateCcw,
  Trash2,
  BookmarkPlus,
  Save,
  Camera,
  FolderOpen,
  X,
  Check,
  Shield,
  Calendar,
  Layers,
  Sparkles,
  Info,
} from "lucide-react";

interface FormationControlsProps {
  currentFormation: FormationDefinition;
  onChangeFormation: (formationId: string) => void;
  onResetFormationPositions: () => void;
  onClearLineup: () => void;
  onSavePreset: (presetName: string) => void;
  onLoadPreset: (preset: CustomPreset) => void;
  onDeletePreset: (presetId: string) => void;
  customPresets: CustomPreset[];
  teams: LineupInitialTeam[];
  selectedTeamId: string;
  onChangeTeam: (teamId: string) => void;
  matches: LineupInitialMatch[];
  selectedMatchId: string | null;
  onChangeMatch: (matchId: string | null) => void;
  lineupTitle: string;
  onChangeLineupTitle: (title: string) => void;
  onSaveLineup: () => void;
  onOpenExportModal: () => void;
  isSaving: boolean;
  saveSuccess: boolean;
  readOnly?: boolean;
}

export function FormationControls({
  currentFormation,
  onChangeFormation,
  onResetFormationPositions,
  onClearLineup,
  onSavePreset,
  onLoadPreset,
  onDeletePreset,
  customPresets,
  teams,
  selectedTeamId,
  onChangeTeam,
  matches,
  selectedMatchId,
  onChangeMatch,
  lineupTitle,
  onChangeLineupTitle,
  onSaveLineup,
  onOpenExportModal,
  isSaving,
  saveSuccess,
  readOnly = false,
}: FormationControlsProps) {
  const [isPresetModalOpen, setIsPresetModalOpen] = useState(false);
  const [newPresetName, setNewPresetName] = useState("");

  const handleSavePresetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPresetName.trim()) return;
    onSavePreset(newPresetName.trim());
    setNewPresetName("");
    setIsPresetModalOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* TOP CONTROLS BAR: MATCH & TEAM SELECTION */}
      <div className="rounded-3xl border border-white/[0.08] bg-surface/85 p-4 sm:p-6 backdrop-blur-xl shadow-2xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          {/* 1. Fixture Match Selector */}
          <div>
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-pitch" />
              <span>Fixture Association (Optional)</span>
            </label>
            <select
              value={selectedMatchId || ""}
              onChange={(e) => onChangeMatch(e.target.value ? e.target.value : null)}
              className="w-full rounded-2xl border border-white/[0.1] bg-navy-950/90 px-3.5 py-2 text-xs font-semibold text-white focus:border-pitch focus:outline-none focus:ring-1 focus:ring-pitch transition-all truncate"
            >
              <option value="">Standalone Custom Lineup</option>
              {matches.map((m) => (
                <option key={m.id} value={m.id} className="bg-navy-950">
                  {m.homeTeam.name} vs {m.awayTeam.name}
                  {m.title ? ` (${m.title})` : ""}
                </option>
              ))}
            </select>
          </div>

          {/* 2. Team Selector */}
          <div>
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-electric-cyan" />
              <span>Club / Squad</span>
            </label>
            <select
              value={selectedTeamId}
              onChange={(e) => onChangeTeam(e.target.value)}
              className="w-full rounded-2xl border border-white/[0.1] bg-navy-950/90 px-3.5 py-2 text-xs font-semibold text-white focus:border-pitch focus:outline-none focus:ring-1 focus:ring-pitch transition-all"
            >
              {teams.map((t) => (
                <option key={t.id} value={t.id} className="bg-navy-950">
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Lineup Title */}
          <div>
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              <span>Tactical Sheet Title</span>
            </label>
            <input
              type="text"
              value={lineupTitle}
              onChange={(e) => onChangeLineupTitle(e.target.value)}
              placeholder="e.g. JANBAAZ Starting VII"
              className="w-full rounded-2xl border border-white/[0.1] bg-navy-950/90 px-3.5 py-2 text-xs font-semibold text-white placeholder-slate-500 focus:border-pitch focus:outline-none focus:ring-1 focus:ring-pitch transition-all"
            />
          </div>
        </div>
      </div>

      {/* FORMATION SWITCHER & ACTION BUTTONS */}
      <div className="rounded-3xl border border-white/[0.08] bg-surface/85 p-4 sm:p-5 backdrop-blur-xl shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Formation Quick Pills */}
          <div>
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-pitch" />
              <span>7-a-Side Formations</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {FORMATIONS_7_A_SIDE.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onChangeFormation(f.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-black font-mono transition-all ${
                    currentFormation.id === f.id
                      ? "bg-pitch text-navy-950 shadow-glow"
                      : "bg-navy-950/80 text-slate-300 hover:text-white border border-white/[0.06] hover:border-pitch/40"
                  }`}
                >
                  {f.id}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-xs text-slate-400 max-w-xl italic">
              {currentFormation.description}
            </p>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2 pt-2 lg:pt-0">
            {/* Reset to formation grid */}
            <button
              type="button"
              onClick={onResetFormationPositions}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-surface/80 px-3 py-2 text-xs font-bold text-slate-300 hover:bg-surface hover:text-white transition-all"
              title="Reset player markers to default formation coordinates"
            >
              <RotateCcw className="h-3.5 w-3.5 text-pitch" />
              <span>Reset Grid</span>
            </button>

            {/* Clear Lineup */}
            <button
              type="button"
              onClick={onClearLineup}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-surface/80 px-3 py-2 text-xs font-bold text-slate-300 hover:bg-rose-500/20 hover:text-rose-300 transition-all"
              title="Remove all placed players from pitch back to bench"
            >
              <Trash2 className="h-3.5 w-3.5 text-rose-400" />
              <span>Clear</span>
            </button>

            {/* Custom Preset Save */}
            <button
              type="button"
              onClick={() => setIsPresetModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-surface/80 px-3 py-2 text-xs font-bold text-slate-300 hover:bg-surface hover:text-white transition-all"
              title="Save current custom X/Y formation layout"
            >
              <BookmarkPlus className="h-3.5 w-3.5 text-amber-400" />
              <span>Save Preset</span>
            </button>

            {/* Save Lineup (Server / DB + LocalStorage) */}
            {!readOnly && (
              <button
                type="button"
                onClick={onSaveLineup}
                disabled={isSaving}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all shadow-md ${
                  saveSuccess
                    ? "bg-pitch text-navy-950 font-black shadow-glow"
                    : "bg-gradient-to-r from-emerald-600 to-pitch text-navy-950 hover:brightness-110"
                }`}
              >
                {saveSuccess ? (
                  <>
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                    <span>Saved!</span>
                  </>
                ) : (
                  <>
                    <Save className="h-3.5 w-3.5" />
                    <span>{isSaving ? "Saving..." : "Save Lineup"}</span>
                  </>
                )}
              </button>
            )}

            {/* Export PNG */}
            <button
              type="button"
              onClick={onOpenExportModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-pitch via-pitch-hover to-pitch px-4 py-2 text-xs font-black text-navy-950 shadow-glow hover:shadow-glowLg hover:scale-105 active:scale-95 transition-all"
            >
              <Camera className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Export Poster (PNG)</span>
            </button>
          </div>
        </div>

        {/* CUSTOM PRESETS BAR (IF ANY EXIST) */}
        {customPresets.length > 0 && (
          <div className="mt-3.5 pt-3 border-t border-white/[0.06] flex items-center gap-2 flex-wrap text-xs">
            <span className="text-[11px] font-mono font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
              <FolderOpen className="h-3 w-3" />
              <span>Saved Presets:</span>
            </span>
            {customPresets.map((preset) => (
              <div
                key={preset.id}
                className="inline-flex items-center gap-1.5 rounded-lg bg-navy-950/80 border border-white/[0.1] px-2.5 py-1 text-xs text-slate-200"
              >
                <button
                  type="button"
                  onClick={() => onLoadPreset(preset)}
                  className="hover:text-pitch font-semibold"
                >
                  {preset.name} ({preset.formationId})
                </button>
                <button
                  type="button"
                  onClick={() => onDeletePreset(preset.id)}
                  className="text-slate-500 hover:text-rose-400"
                  title="Delete preset"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MODAL: SAVE CUSTOM PRESET */}
      {isPresetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="w-full max-w-sm rounded-3xl border border-white/[0.1] bg-navy-950 p-6 shadow-2xl">
            <h4 className="text-base font-bold text-white mb-1">
              Save Custom Formation Preset
            </h4>
            <p className="text-xs text-slate-400 mb-4">
              Give your customized tactical setup a name to load it anytime.
            </p>
            <form onSubmit={handleSavePresetSubmit} className="space-y-4">
              <input
                type="text"
                autoFocus
                placeholder="e.g. High Press Aggressive"
                value={newPresetName}
                onChange={(e) => setNewPresetName(e.target.value)}
                className="w-full rounded-2xl border border-white/[0.15] bg-surface px-4 py-2.5 text-xs text-white focus:border-pitch focus:outline-none"
              />
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPresetModalOpen(false)}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newPresetName.trim()}
                  className="rounded-xl bg-pitch px-4 py-2 text-xs font-bold text-navy-950 disabled:opacity-50"
                >
                  Save Preset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
