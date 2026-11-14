"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  X,
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Calendar,
  Shield,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import { getUnassignedMatches, assignMatchesToSeason } from "@/lib/actions";

interface AssignMatchesModalProps {
  isOpen: boolean;
  onClose: () => void;
  seasonId: string;
  seasonName: string;
}

export function AssignMatchesModal({
  isOpen,
  onClose,
  seasonId,
  seasonName,
}: AssignMatchesModalProps) {
  const router = useRouter();
  const [unassignedMatches, setUnassignedMatches] = useState<any[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setFetching(true);
      setError(null);
      setSelectedIds([]);
      getUnassignedMatches()
        .then((matches) => {
          setUnassignedMatches(matches);
        })
        .catch((err) => {
          setError(err?.message || "Failed to load unassigned matches.");
        })
        .finally(() => {
          setFetching(false);
        });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    if (selectedIds.length === unassignedMatches.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(unassignedMatches.map((m) => m.id));
    }
  };

  const handleAssign = async () => {
    if (selectedIds.length === 0) return;
    try {
      setLoading(true);
      setError(null);
      await assignMatchesToSeason(seasonId, selectedIds);
      router.refresh();
      onClose();
    } catch (err: any) {
      setError(err?.message || "Failed to assign matches.");
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl rounded-3xl bg-surface/95 border border-white/10 p-6 sm:p-8 shadow-2xl backdrop-blur-xl flex flex-col max-h-[85vh]">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-6 shrink-0">
          <div className="h-10 w-10 rounded-2xl bg-pitch/20 border border-pitch/30 flex items-center justify-center text-pitch shadow-glow">
            <PlusCircle className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white font-display">
              Assign Matches to Season
            </h2>
            <p className="text-xs text-slate-400">
              Assign unassigned historical or new matches to <span className="text-pitch font-semibold">{seasonName}</span>.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2.5 rounded-2xl bg-rose-500/15 border border-rose-500/30 p-4 text-xs sm:text-sm text-rose-300 shrink-0">
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {fetching ? (
            <div className="py-12 flex flex-col items-center justify-center text-slate-400 space-y-3">
              <Loader2 className="h-6 w-6 animate-spin text-pitch" />
              <span className="text-xs">Loading unassigned matches...</span>
            </div>
          ) : unassignedMatches.length === 0 ? (
            <div className="py-12 text-center rounded-2xl bg-navy-950/60 border border-white/5 p-8 space-y-2">
              <CheckCircle2 className="h-8 w-8 text-pitch mx-auto mb-2" />
              <h4 className="text-sm font-bold text-white">No Unassigned Matches</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                All saved matches are already assigned to seasons or there are no match records in the database.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between pb-2 border-b border-white/5 text-xs text-slate-400">
                <span>{unassignedMatches.length} unassigned fixture(s) available</span>
                <button
                  type="button"
                  onClick={selectAll}
                  className="font-bold text-pitch hover:underline"
                >
                  {selectedIds.length === unassignedMatches.length ? "Deselect All" : "Select All"}
                </button>
              </div>

              {unassignedMatches.map((m) => {
                const isSelected = selectedIds.includes(m.id);
                return (
                  <div
                    key={m.id}
                    onClick={() => toggleSelect(m.id)}
                    className={`flex items-center justify-between gap-4 p-4 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-pitch/10 border-pitch/40 shadow-glow-sm"
                        : "bg-navy-950/70 border-white/5 hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {}}
                        className="h-4 w-4 rounded text-pitch focus:ring-pitch border-white/20 bg-navy-900 pointer-events-none"
                      />
                      <div>
                        <div className="flex items-center gap-2 text-sm font-bold text-white">
                          <span>{m.homeTeam.name}</span>
                          <span className="px-2 py-0.5 rounded-lg bg-navy-900 text-pitch font-mono font-black text-xs">
                            {m.homeScore} - {m.awayScore}
                          </span>
                          <span>{m.awayTeam.name}</span>
                        </div>
                        <div className="mt-1 flex items-center gap-2 text-xs text-slate-400 font-mono">
                          <Calendar className="h-3 w-3 text-slate-500" />
                          <span>{formatDate(m.date)}</span>
                          {m.location && <span>• {m.location}</span>}
                        </div>
                      </div>
                    </div>

                    <span className="text-[11px] font-mono font-bold text-slate-400 uppercase">
                      {m.status || "COMPLETED"}
                    </span>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between shrink-0">
          <span className="text-xs text-slate-400">
            {selectedIds.length} match{selectedIds.length === 1 ? "" : "es"} selected
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 rounded-xl border border-white/10 text-xs sm:text-sm font-bold text-slate-300 hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAssign}
              disabled={loading || selectedIds.length === 0}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-pitch text-navy-950 font-black text-xs sm:text-sm hover:bg-pitch-light transition-all shadow-glow disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Assigning...</span>
                </>
              ) : (
                <>
                  <PlusCircle className="h-4 w-4" />
                  <span>Assign ({selectedIds.length})</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
