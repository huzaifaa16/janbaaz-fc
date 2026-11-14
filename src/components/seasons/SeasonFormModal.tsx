"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { X, CalendarDays, AlertCircle, Loader2, Sparkles } from "lucide-react";
import { calculateSeasonEndDate, formatDate } from "@/lib/utils";
import { createSeason, updateSeason } from "@/lib/actions";

interface SeasonFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  seasonToEdit?: {
    id: string;
    name: string;
    startDate: Date | string;
    endDate: Date | string;
  } | null;
}

export function SeasonFormModal({
  isOpen,
  onClose,
  seasonToEdit,
}: SeasonFormModalProps) {
  const router = useRouter();
  const isEditing = Boolean(seasonToEdit);

  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (seasonToEdit) {
      setName(seasonToEdit.name);
      const s = new Date(seasonToEdit.startDate).toISOString().split("T")[0];
      const e = new Date(seasonToEdit.endDate).toISOString().split("T")[0];
      setStartDate(s);
      setEndDate(e);
    } else {
      setName("");
      const today = new Date().toISOString().split("T")[0];
      setStartDate(today);
      setEndDate(calculateSeasonEndDate(today));
    }
    setError(null);
  }, [seasonToEdit, isOpen]);

  // When start date changes, automatically calculate 1-month end date
  const handleStartDateChange = (val: string) => {
    setStartDate(val);
    if (val) {
      const calculated = calculateSeasonEndDate(val);
      setEndDate(calculated);
    } else {
      setEndDate("");
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Season name is required.");
      return;
    }

    if (!startDate) {
      setError("Start date is required.");
      return;
    }

    if (!endDate) {
      setError("End date is required.");
      return;
    }

    try {
      setLoading(true);
      if (isEditing && seasonToEdit) {
        await updateSeason(seasonToEdit.id, {
          name: name.trim(),
          startDate,
          endDate,
        });
      } else {
        await createSeason({
          name: name.trim(),
          startDate,
          endDate,
        });
      }

      router.refresh();
      onClose();
    } catch (err: any) {
      setError(err?.message || "Failed to save season.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-3xl bg-surface/95 border border-white/10 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 rounded-2xl bg-pitch/20 border border-pitch/30 flex items-center justify-center text-pitch shadow-glow">
            <CalendarDays className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white font-display">
              {isEditing ? "Edit Season" : "Create New Season"}
            </h2>
            <p className="text-xs text-slate-400">
              One-month championship cycle with dedicated leaderboards.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-2.5 rounded-2xl bg-rose-500/15 border border-rose-500/30 p-4 text-xs sm:text-sm text-rose-300">
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-400 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 font-mono">
              Season Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Winter Cup 2026, Season 1"
              className="w-full rounded-2xl bg-navy-950/90 border border-white/10 px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-pitch transition-colors font-medium"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 font-mono">
                Start Date *
              </label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => handleStartDateChange(e.target.value)}
                className="w-full rounded-2xl bg-navy-950/90 border border-white/10 px-3.5 py-3 text-sm text-white focus:outline-none focus:border-pitch transition-colors font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 font-mono">
                End Date (Auto 1-Month)
              </label>
              <input
                type="date"
                required
                readOnly
                value={endDate}
                className="w-full rounded-2xl bg-navy-950/50 border border-pitch/30 px-3.5 py-3 text-sm text-pitch focus:outline-none transition-colors font-mono cursor-not-allowed"
              />
            </div>
          </div>

          {startDate && endDate && (
            <div className="rounded-2xl bg-pitch/10 border border-pitch/20 p-3.5 text-xs text-slate-300 flex items-center justify-between">
              <span className="font-medium text-slate-400">Duration Preview:</span>
              <span className="font-bold text-pitch font-mono">
                {formatDate(startDate)} → {formatDate(endDate)} (1 Month)
              </span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-5 py-2.5 rounded-2xl border border-white/10 text-xs sm:text-sm font-bold text-slate-300 hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-pitch text-navy-950 text-xs sm:text-sm font-black hover:bg-pitch-light transition-all shadow-glow hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>{isEditing ? "Update Season" : "Create Season"}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
