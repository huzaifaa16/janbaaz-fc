"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { createTeam, updateTeam } from "@/lib/actions";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

interface TeamFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  teamToEdit?: {
    id: string;
    name: string;
    shortName?: string | null;
    color: string;
    logoUrl?: string | null;
  } | null;
}

const COLOR_PRESETS = [
  "#24A66C", // Emerald
  "#3B82F6", // Royal Blue
  "#EF4444", // Crimson Red
  "#F59E0B", // Amber Gold
  "#8B5CF6", // Purple
  "#EC4899", // Pink
  "#06B6D4", // Cyan
  "#10B981", // Mint
  "#64748B", // Slate
  "#111827", // Pitch Black
];

export function TeamFormModal({ isOpen, onClose, teamToEdit }: TeamFormModalProps) {
  const isEditing = Boolean(teamToEdit);
  const isReadOnly = process.env.NEXT_PUBLIC_APP_READ_ONLY === "true";
  const router = useRouter();

  const [name, setName] = useState(teamToEdit?.name || "");
  const [shortName, setShortName] = useState(teamToEdit?.shortName || "");
  const [color, setColor] = useState(teamToEdit?.color || "#24A66C");
  const [logoUrl, setLogoUrl] = useState(teamToEdit?.logoUrl || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync state if teamToEdit changes
  const handleOpen = () => {
    if (teamToEdit) {
      setName(teamToEdit.name);
      setShortName(teamToEdit.shortName || "");
      setColor(teamToEdit.color || "#24A66C");
      setLogoUrl(teamToEdit.logoUrl || "");
    } else {
      setName("");
      setShortName("");
      setColor("#24A66C");
      setLogoUrl("");
    }
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Please enter a team name.");
      return;
    }

    try {
      setLoading(true);
      if (isEditing && teamToEdit) {
        await updateTeam(teamToEdit.id, {
          name,
          shortName,
          color,
          logoUrl,
        });
      } else {
        await createTeam({
          name,
          shortName,
          color,
          logoUrl,
        });
      }

      onClose();
      router.refresh();
    } catch (err: any) {
      setError(err?.message || "Failed to save team");
    } finally {
      setLoading(false);
    }
  };

  if (isReadOnly) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Football Team" : "Register New Football Team"}
      description="Enter team credentials, official colors, and crest."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl bg-red-500/15 border border-red-500/30 p-3 text-xs text-red-300">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
            Team Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!shortName && e.target.value.length >= 3) {
                setShortName(e.target.value.slice(0, 3).toUpperCase());
              }
            }}
            placeholder="e.g. Falcons FC, Real Madrid, United FC"
            className="w-full rounded-xl bg-navy-900 border border-surface-border px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-pitch transition-colors"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Short Code (3-4 chars)
            </label>
            <input
              type="text"
              maxLength={4}
              value={shortName}
              onChange={(e) => setShortName(e.target.value.toUpperCase())}
              placeholder="e.g. FAL"
              className="w-full rounded-xl bg-navy-900 border border-surface-border px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-pitch uppercase font-mono transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Team Color
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-10 w-12 rounded-xl bg-navy-900 border border-surface-border p-1 cursor-pointer"
              />
              <span className="text-xs font-mono text-slate-400">{color}</span>
            </div>
          </div>
        </div>

        {/* Color Presets */}
        <div>
          <span className="block text-[11px] font-medium text-slate-400 mb-1.5">
            Quick Color Palettes
          </span>
          <div className="flex flex-wrap gap-2">
            {COLOR_PRESETS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`h-7 w-7 rounded-lg border transition-all ${
                  color === c ? "ring-2 ring-white scale-110 border-white" : "border-transparent hover:scale-105"
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
            Logo URL (Optional)
          </label>
          <input
            type="url"
            value={logoUrl}
            onChange={(e) => setLogoUrl(e.target.value)}
            placeholder="https://example.com/logo.png"
            className="w-full rounded-xl bg-navy-900 border border-surface-border px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-pitch transition-colors"
          />
        </div>

        {/* Live Preview Card */}
        <div className="mt-4 p-3 rounded-xl bg-navy-900 border border-surface-border flex items-center gap-3">
          <div
            className="h-11 w-11 rounded-xl flex items-center justify-center font-bold text-white shadow-md text-sm shrink-0"
            style={{ backgroundColor: color }}
          >
            {shortName || (name ? name.slice(0, 3).toUpperCase() : "FC")}
          </div>
          <div>
            <div className="text-sm font-bold text-white">
              {name || "Team Name Preview"}
            </div>
            <div className="text-xs text-slate-400">
              {shortName || "CODE"} &bull; Preview Crest
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-surface-border">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-400 hover:bg-navy-900 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-pitch px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-pitch/25 hover:bg-pitch-hover disabled:opacity-60 transition-all"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{isEditing ? "Update Team" : "Create Team"}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
}
