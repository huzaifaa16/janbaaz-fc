"use client";

import React, { useRef, useState, useCallback } from "react";
import {
  FormationDefinition,
  PlacedSlot,
  LineupPlayer,
} from "./types";
import { Shield, Sparkles, X, UserPlus, Move } from "lucide-react";

interface FootballPitchProps {
  formation: FormationDefinition;
  placedSlots: Record<string, PlacedSlot>;
  allPlayersMap: Map<string, LineupPlayer>;
  teamColor: string;
  onUpdateSlotPosition: (slotId: string, x: number, y: number) => void;
  onSwapSlots: (slotIdA: string, slotIdB: string) => void;
  onRemovePlayerFromSlot: (slotId: string) => void;
  onSlotClick?: (slotId: string) => void;
  selectedSlotId?: string | null;
  readOnly?: boolean;
}

export function FootballPitch({
  formation,
  placedSlots,
  allPlayersMap,
  teamColor,
  onUpdateSlotPosition,
  onSwapSlots,
  onRemovePlayerFromSlot,
  onSlotClick,
  selectedSlotId,
  readOnly = false,
}: FootballPitchProps) {
  const pitchRef = useRef<HTMLDivElement>(null);
  const [activeDragSlotId, setActiveDragSlotId] = useState<string | null>(null);
  const [dragHoverSlotId, setDragHoverSlotId] = useState<string | null>(null);
  const dragStartPosRef = useRef<{ clientX: number; clientY: number; startX: number; startY: number } | null>(null);

  // Pointer down: initiate dragging
  const handlePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    slotId: string,
    currentX: number,
    currentY: number
  ) => {
    if (readOnly) return;
    e.preventDefault();
    e.stopPropagation();

    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);

    setActiveDragSlotId(slotId);
    dragStartPosRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      startX: currentX,
      startY: currentY,
    };
  };

  // Pointer move: update position in percentage
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!activeDragSlotId || !dragStartPosRef.current || !pitchRef.current) return;
    e.preventDefault();

    const rect = pitchRef.current.getBoundingClientRect();
    const deltaXPixels = e.clientX - dragStartPosRef.current.clientX;
    const deltaYPixels = e.clientY - dragStartPosRef.current.clientY;

    const deltaXPercent = (deltaXPixels / rect.width) * 100;
    const deltaYPercent = (deltaYPixels / rect.height) * 100;

    let newX = dragStartPosRef.current.startX + deltaXPercent;
    let newY = dragStartPosRef.current.startY + deltaYPercent;

    // Clamp within pitch playable area (6% to 94%)
    newX = Math.max(6, Math.min(94, newX));
    newY = Math.max(6, Math.min(94, newY));

    onUpdateSlotPosition(activeDragSlotId, Number(newX.toFixed(1)), Number(newY.toFixed(1)));

    // Check if hovering near another slot to show swap visual indicator
    const hoverSlot = formation.slots.find((slot) => {
      if (slot.id === activeDragSlotId) return false;
      const otherSlot = placedSlots[slot.id];
      const otherX = otherSlot?.x ?? slot.defaultX;
      const otherY = otherSlot?.y ?? slot.defaultY;
      const dist = Math.hypot(newX - otherX, newY - otherY);
      return dist < 8; // within 8% threshold
    });

    setDragHoverSlotId(hoverSlot ? hoverSlot.id : null);
  };

  // Pointer up: finish drag, handle swap if dropped on another slot
  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!activeDragSlotId) return;

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already released
    }

    if (dragHoverSlotId && dragHoverSlotId !== activeDragSlotId) {
      onSwapSlots(activeDragSlotId, dragHoverSlotId);
    }

    setActiveDragSlotId(null);
    setDragHoverSlotId(null);
    dragStartPosRef.current = null;
  };

  return (
    <div className="relative w-full max-w-[580px] mx-auto select-none">
      {/* PITCH OUTER WRAPPER (Realistic turf with grass mower stripes) */}
      <div
        ref={pitchRef}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        style={{ touchAction: "none" }}
        className="relative aspect-[3/4] w-full rounded-3xl overflow-hidden shadow-2xl border-4 border-[#0c2a18] bg-[#114424] transition-all"
      >
        {/* Alternating lawn mower grass stripes (10 subtle stripes) */}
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

        {/* Stadium Floodlight Ambient Lighting Overlay */}
        <div
          className="absolute inset-0 pointer-events-none z-0 mix-blend-overlay opacity-30"
          style={{
            backgroundImage: `
              radial-gradient(circle at 50% 10%, rgba(255, 255, 255, 0.4) 0%, transparent 60%),
              radial-gradient(circle at 50% 90%, rgba(255, 255, 255, 0.3) 0%, transparent 60%)
            `,
          }}
        />

        {/* TOP GOAL FRAME (Attacking goal) */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-2.5 rounded-b-md bg-white/90 border border-slate-300 shadow-lg z-10">
          <div className="w-full h-full opacity-40 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:3px_3px]" />
        </div>

        {/* BOTTOM GOAL FRAME (Defending goal - GK area) */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-28 h-2.5 rounded-t-md bg-white/90 border border-slate-300 shadow-lg z-10">
          <div className="w-full h-full opacity-40 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:3px_3px]" />
        </div>

        {/* SVG REALISTIC PITCH MARKINGS */}
        <svg
          viewBox="0 0 100 133.33"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none z-0 stroke-white/80"
          strokeWidth="0.6"
          fill="none"
        >
          {/* Pitch Outer Boundary Line */}
          <rect x="4" y="4" width="92" height="125.33" rx="0.5" />

          {/* Halfway Line */}
          <line x1="4" y1="66.67" x2="96" y2="66.67" />

          {/* Center Circle */}
          <circle cx="50" cy="66.67" r="14" />
          <circle cx="50" cy="66.67" r="0.8" fill="white" />

          {/* TOP (Attacking) Penalty Area */}
          <rect x="22" y="4" width="56" height="22" />
          {/* Top Goal Area (6-yard) */}
          <rect x="34" y="4" width="32" height="9" />
          {/* Top Penalty Spot */}
          <circle cx="50" cy="18" r="0.8" fill="white" />
          {/* Top Penalty Arc (D-box) */}
          <path d="M 38 26 A 12 12 0 0 0 62 26" />

          {/* BOTTOM (Defending) Penalty Area */}
          <rect x="22" y="107.33" width="56" height="22" />
          {/* Bottom Goal Area (6-yard) */}
          <rect x="34" y="120.33" width="32" height="9" />
          {/* Bottom Penalty Spot */}
          <circle cx="50" cy="115.33" r="0.8" fill="white" />
          {/* Bottom Penalty Arc (D-box) */}
          <path d="M 38 107.33 A 12 12 0 0 1 62 107.33" />

          {/* 4 Corner Arcs */}
          <path d="M 4 7 A 3 3 0 0 0 7 4" />
          <path d="M 93 4 A 3 3 0 0 0 96 7" />
          <path d="M 4 126.33 A 3 3 0 0 0 7 129.33" />
          <path d="M 93 129.33 A 3 3 0 0 0 96 126.33" />
        </svg>

        {/* DRAGGABLE PLAYER SLOTS */}
        {formation.slots.map((slot) => {
          const placedData = placedSlots[slot.id];
          const posX = placedData?.x ?? slot.defaultX;
          const posY = placedData?.y ?? slot.defaultY;

          const player = placedData?.playerId
            ? allPlayersMap.get(placedData.playerId)
            : null;

          const isGK = slot.category === "GK";
          const isDragging = activeDragSlotId === slot.id;
          const isHoveredForSwap = dragHoverSlotId === slot.id;
          const isSelected = selectedSlotId === slot.id;

          return (
            <div
              key={slot.id}
              style={{
                left: `${posX}%`,
                top: `${posY}%`,
                transform: `translate(-50%, -50%) ${
                  isDragging ? "scale(1.15)" : isHoveredForSwap ? "scale(1.1)" : "scale(1)"
                }`,
              }}
              onPointerDown={(e) => handlePointerDown(e, slot.id, posX, posY)}
              onClick={() => onSlotClick && onSlotClick(slot.id)}
              className={`absolute z-20 flex flex-col items-center cursor-grab active:cursor-grabbing transition-transform duration-75 select-none ${
                isDragging ? "z-40 drop-shadow-[0_15px_20px_rgba(0,0,0,0.8)]" : ""
              }`}
            >
              {/* SWAP HIGHLIGHT RING */}
              {isHoveredForSwap && (
                <span className="absolute -inset-2.5 rounded-full border-2 border-dashed border-amber-400 animate-spin pointer-events-none" />
              )}

              {/* SELECTION RING */}
              {isSelected && (
                <span className="absolute -inset-2 rounded-full border-2 border-pitch shadow-glow pointer-events-none" />
              )}

              {/* PLAYER MARKER CHIP */}
              {player ? (
                <div className="relative group/marker">
                  {/* Circular Kit Badge */}
                  <div
                    className={`relative flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full text-xs font-black shadow-2xl border-2 transition-transform ${
                      isGK
                        ? "bg-gradient-to-tr from-amber-600 via-amber-400 to-amber-200 text-navy-950 border-amber-200 shadow-[0_0_15px_rgba(251,191,36,0.5)]"
                        : "text-white border-white/60 shadow-lg"
                    }`}
                    style={
                      !isGK
                        ? {
                            backgroundColor: player.teamColor || teamColor || "#00F59B",
                            borderColor: "#FFFFFF",
                          }
                        : undefined
                    }
                  >
                    {/* Jersey Number */}
                    <span className="font-display font-black text-xs sm:text-sm tracking-tight drop-shadow-sm">
                      {player.jerseyNumber !== null ? player.jerseyNumber : slot.shortRole}
                    </span>

                    {/* GK Gold Crown Pill */}
                    {isGK && (
                      <span className="absolute -top-1.5 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-navy-950 text-[9px] font-black text-amber-300 border border-amber-400">
                        GK
                      </span>
                    )}

                    {/* Quick Remove Button on Hover/Focus */}
                    {!readOnly && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemovePlayerFromSlot(slot.id);
                        }}
                        className="absolute -top-1.5 -left-1.5 hidden group-hover/marker:flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-white shadow-md hover:bg-rose-700 hover:scale-110 transition-all z-30"
                        title="Remove player to bench"
                      >
                        <X className="h-2.5 w-2.5 stroke-[3]" />
                      </button>
                    )}
                  </div>

                  {/* Player Name Banner Under Marker */}
                  <div className="mt-1 flex flex-col items-center">
                    <span className="max-w-[85px] sm:max-w-[105px] truncate rounded-md bg-navy-950/90 border border-white/20 px-1.5 py-0.5 text-[10px] sm:text-[11px] font-bold text-white shadow-md backdrop-blur-md text-center">
                      {player.name}
                    </span>
                    <span className="text-[9px] font-mono font-bold text-pitch/90 uppercase tracking-wider drop-shadow-sm">
                      {slot.shortRole}
                    </span>
                  </div>
                </div>
              ) : (
                /* VACANT SLOT MARKER */
                <div className="flex flex-col items-center group/empty">
                  <div
                    className={`flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border-2 border-dashed transition-all ${
                      isGK
                        ? "border-amber-400/70 bg-amber-950/40 text-amber-300 hover:bg-amber-900/50"
                        : "border-white/50 bg-black/40 text-white/80 hover:bg-black/60 hover:border-pitch hover:text-pitch"
                    }`}
                  >
                    <UserPlus className="h-4 w-4 stroke-[2]" />
                  </div>
                  <span className="mt-1 rounded bg-black/60 px-1.5 py-0.2 text-[9px] font-mono font-bold uppercase tracking-wider text-slate-300 border border-white/10">
                    {slot.shortRole}
                  </span>
                </div>
              )}
            </div>
          );
        })}

        {/* BOTTOM BRANDING WATERMARK */}
        <div className="absolute bottom-2 right-3 pointer-events-none opacity-40 text-[9px] font-mono uppercase tracking-widest text-white/90">
          JANBAAZ FC · TACTICAL 7s
        </div>
      </div>
    </div>
  );
}
