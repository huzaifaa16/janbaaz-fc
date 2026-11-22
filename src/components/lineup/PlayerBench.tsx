"use client";

import React, { useState } from "react";
import {
  LineupPlayer,
  PlacedSlot,
  FormationDefinition,
} from "./types";
import { Search, Plus, Check, Trash2, User, Sparkles, Filter } from "lucide-react";

interface PlayerBenchProps {
  players: LineupPlayer[];
  placedSlots: Record<string, PlacedSlot>;
  formation: FormationDefinition;
  teamColor: string;
  onAssignPlayerToSlot: (playerId: string, slotId?: string) => void;
  onRemovePlayerFromSlot: (slotId: string) => void;
  selectedSlotId?: string | null;
}

export function PlayerBench({
  players,
  placedSlots,
  formation,
  teamColor,
  onAssignPlayerToSlot,
  onRemovePlayerFromSlot,
  selectedSlotId,
}: PlayerBenchProps) {
  const [search, setSearch] = useState("");
  const [posFilter, setPosFilter] = useState<string>("ALL");

  // Determine placed player IDs and their occupied slots
  const placedPlayerMap = new Map<string, string>(); // playerId -> slotId
  Object.values(placedSlots).forEach((slot) => {
    if (slot.playerId) {
      placedPlayerMap.set(slot.playerId, slot.slotId);
    }
  });

  const placedCount = placedPlayerMap.size;
  const totalSlots = formation.slots.length; // 7

  // Filter available players
  const filteredPlayers = players.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.jerseyNumber !== null && p.jerseyNumber.toString().includes(search));

    const matchesPos =
      posFilter === "ALL" ||
      (posFilter === "GK" && p.position === "GK") ||
      (posFilter === "DEF" && (p.position === "DEF" || p.position === "CB" || p.position === "LB" || p.position === "RB")) ||
      (posFilter === "MID" && (p.position === "MID" || p.position === "CM" || p.position === "LM" || p.position === "RM" || p.position === "CDM" || p.position === "CAM")) ||
      (posFilter === "FWD" && (p.position === "FWD" || p.position === "ST" || p.position === "LW" || p.position === "RW" || p.position === "CF"));

    return matchesSearch && matchesPos;
  });

  // Sort: bench (unassigned) first, then by jersey number
  const sortedPlayers = [...filteredPlayers].sort((a, b) => {
    const aPlaced = placedPlayerMap.has(a.id);
    const bPlaced = placedPlayerMap.has(b.id);
    if (aPlaced !== bPlaced) return aPlaced ? 1 : -1;
    return (a.jerseyNumber || 99) - (b.jerseyNumber || 99);
  });

  return (
    <div className="flex flex-col h-full rounded-3xl border border-white/[0.08] bg-surface/85 backdrop-blur-xl shadow-2xl p-4 sm:p-5">
      {/* SQUAD ROSTER HEADER */}
      <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wider text-white font-mono flex items-center gap-2">
            <span>Squad Selection Panel</span>
            <span className="text-[10px] font-bold text-pitch bg-pitch/10 px-2 py-0.5 rounded-full border border-pitch/20">
              {placedCount} / {totalSlots} Placed
            </span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Select or drag players onto pitch tactical slots
          </p>
        </div>
      </div>

      {/* SEARCH AND POSITION FILTER */}
      <div className="mt-3.5 space-y-2.5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search player or jersey #..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-white/[0.08] bg-navy-950/80 pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-pitch focus:outline-none focus:ring-1 focus:ring-pitch transition-all"
          />
        </div>

        {/* Position Filter Pills */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 text-[11px] font-bold">
          {["ALL", "GK", "DEF", "MID", "FWD"].map((pos) => (
            <button
              key={pos}
              type="button"
              onClick={() => setPosFilter(pos)}
              className={`rounded-lg px-2.5 py-1 transition-all ${
                posFilter === pos
                  ? "bg-pitch text-navy-950 shadow-glow"
                  : "bg-navy-950/60 text-slate-400 hover:text-white border border-white/[0.05]"
              }`}
            >
              {pos}
            </button>
          ))}
        </div>
      </div>

      {/* PLAYER LIST */}
      <div className="mt-3 flex-1 overflow-y-auto space-y-2 pr-1 max-h-[520px]">
        {sortedPlayers.length > 0 ? (
          sortedPlayers.map((player) => {
            const isPlaced = placedPlayerMap.has(player.id);
            const occupiedSlotId = placedPlayerMap.get(player.id);
            const slotDef = occupiedSlotId
              ? formation.slots.find((s) => s.id === occupiedSlotId)
              : null;

            const isGK = player.position === "GK";

            return (
              <div
                key={player.id}
                className={`group flex items-center justify-between p-2.5 rounded-2xl border transition-all ${
                  isPlaced
                    ? "bg-navy-950/40 border-pitch/30 opacity-90"
                    : "bg-navy-950/70 border-white/[0.06] hover:border-pitch/50 hover:bg-navy-950"
                }`}
              >
                {/* Left: Player Avatar + Details */}
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-black shadow-md border ${
                      isGK
                        ? "bg-gradient-to-tr from-amber-600 to-amber-300 text-navy-950 border-amber-200"
                        : "text-white border-white/20"
                    }`}
                    style={
                      !isGK
                        ? {
                            backgroundColor: player.teamColor || teamColor || "#00F59B",
                          }
                        : undefined
                    }
                  >
                    {player.jerseyNumber !== null ? `#${player.jerseyNumber}` : "•"}
                  </div>

                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate group-hover:text-pitch transition-colors">
                      {player.name}
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      {player.position ? (
                        <span className="rounded bg-surface px-1.5 py-0.2 text-[9px] font-mono font-bold text-slate-300 border border-white/10 uppercase">
                          {player.position}
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-500">Unspecified</span>
                      )}
                      {isPlaced && slotDef && (
                        <span className="text-[10px] font-mono font-extrabold text-pitch">
                          → {slotDef.shortRole}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Action Button */}
                <div>
                  {isPlaced && occupiedSlotId ? (
                    <button
                      type="button"
                      onClick={() => onRemovePlayerFromSlot(occupiedSlotId)}
                      className="inline-flex items-center gap-1 rounded-xl bg-surface px-2.5 py-1 text-[11px] font-bold text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 transition-all"
                      title="Bench this player"
                    >
                      <Check className="h-3 w-3 text-pitch stroke-[3]" />
                      <span>Bench</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={placedCount >= totalSlots && !selectedSlotId}
                      onClick={() =>
                        onAssignPlayerToSlot(player.id, selectedSlotId || undefined)
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-pitch/15 px-2.5 py-1 text-[11px] font-bold text-pitch border border-pitch/30 hover:bg-pitch hover:text-navy-950 disabled:opacity-40 disabled:pointer-events-none transition-all shadow-sm"
                    >
                      <Plus className="h-3 w-3 stroke-[3]" />
                      <span>Start</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="py-8 text-center text-xs text-slate-500">
            No athletes match your query.
          </div>
        )}
      </div>

      {/* FOOTER TIP */}
      <div className="mt-3 pt-3 border-t border-white/[0.06] text-[11px] text-slate-400 font-mono flex items-center justify-between">
        <span>💡 Tap a player to auto-fill</span>
        <span>Drag to reposition</span>
      </div>
    </div>
  );
}
