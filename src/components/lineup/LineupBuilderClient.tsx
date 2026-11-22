"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import {
  LineupInitialData,
  LineupPlayer,
  PlacedSlot,
  FormationDefinition,
  CustomPreset,
} from "./types";
import { FORMATIONS_7_A_SIDE, getFormationById } from "./formations";
import { FootballPitch } from "./FootballPitch";
import { PlayerBench } from "./PlayerBench";
import { FormationControls } from "./FormationControls";
import { LineupExportModal } from "./LineupExportModal";
import { saveMatchLineup } from "@/lib/actions";
import {
  Shirt,
  Undo2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Info,
} from "lucide-react";

interface LineupBuilderClientProps {
  initialData: LineupInitialData;
}

export function LineupBuilderClient({ initialData }: LineupBuilderClientProps) {
  const searchParams = useSearchParams();
  const initialMatchId = searchParams.get("matchId");
  const initialTeamId = searchParams.get("teamId");

  // Selection states
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(
    initialMatchId || null
  );

  const [selectedTeamId, setSelectedTeamId] = useState<string>(() => {
    if (initialTeamId && initialData.teams.some((t) => t.id === initialTeamId)) {
      return initialTeamId;
    }
    if (initialMatchId) {
      const m = initialData.matches.find((match) => match.id === initialMatchId);
      if (m) return m.homeTeamId;
    }
    return initialData.teams.length > 0 ? initialData.teams[0].id : "";
  });

  const [formationId, setFormationId] = useState<string>("2-3-1");
  const currentFormation = useMemo(
    () => getFormationById(formationId),
    [formationId]
  );

  const [lineupTitle, setLineupTitle] = useState<string>("");
  const [placedSlots, setPlacedSlots] = useState<Record<string, PlacedSlot>>({});
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);

  // History stack for Undo
  const [historyStack, setHistoryStack] = useState<
    Array<{
      formationId: string;
      placedSlots: Record<string, PlacedSlot>;
    }>
  >([]);

  // Custom presets stored in localStorage
  const [customPresets, setCustomPresets] = useState<CustomPreset[]>([]);

  // Feedback states
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Active match object
  const activeMatch = useMemo(() => {
    if (!selectedMatchId) return null;
    return initialData.matches.find((m) => m.id === selectedMatchId) || null;
  }, [selectedMatchId, initialData.matches]);

  // Active team object
  const activeTeam = useMemo(() => {
    return (
      initialData.teams.find((t) => t.id === selectedTeamId) ||
      initialData.teams[0]
    );
  }, [selectedTeamId, initialData.teams]);

  // DYNAMIC MATCH SQUAD INTEGRATION
  // If associated with a match, retrieve the actual match squad participants for this team!
  const availableSquadPlayers = useMemo<LineupPlayer[]>(() => {
    if (activeMatch) {
      const matchParticipants = activeMatch.participations.filter(
        (p) => p.teamId === selectedTeamId
      );

      if (matchParticipants.length > 0) {
        return matchParticipants.map((p) => ({
          ...p.player,
          teamId: p.teamId,
          teamName: activeTeam?.name,
          teamColor: activeTeam?.color,
        }));
      }
    }

    // Default to the team's registered roster
    return (activeTeam?.players || []).map((p) => ({
      ...p,
      teamId: selectedTeamId,
      teamName: activeTeam?.name,
      teamColor: activeTeam?.color,
    }));
  }, [activeMatch, activeTeam, selectedTeamId]);

  // Map of all players across all teams for quick lookup
  const allPlayersMap = useMemo(() => {
    const map = new Map<string, LineupPlayer>();
    initialData.teams.forEach((t) => {
      t.players.forEach((p) => {
        map.set(p.id, {
          ...p,
          teamName: t.name,
          teamColor: t.color,
        });
      });
    });
    // Add match participants too in case of external guest athletes
    initialData.matches.forEach((m) => {
      m.participations.forEach((part) => {
        if (!map.has(part.player.id)) {
          map.set(part.player.id, {
            ...part.player,
            teamId: part.teamId,
          });
        }
      });
    });
    return map;
  }, [initialData]);

  // Initialize placed slots from formation defaults or saved lineup
  const initSlotsForFormation = useCallback(
    (
      formDef: FormationDefinition,
      existingSlots?: Record<string, PlacedSlot>,
      keepPlayers = true
    ) => {
      const newSlots: Record<string, PlacedSlot> = {};

      formDef.slots.forEach((slot, index) => {
        let assignedPlayerId: string | null = null;

        if (keepPlayers && existingSlots) {
          // If GK slot, look for existing GK first
          if (slot.category === "GK" && existingSlots["slot-gk"]?.playerId) {
            assignedPlayerId = existingSlots["slot-gk"].playerId;
          } else if (existingSlots[slot.id]?.playerId) {
            assignedPlayerId = existingSlots[slot.id].playerId;
          } else {
            // Remap outfield players sequentially
            const existingOutfieldPlayers = Object.entries(existingSlots)
              .filter(([k, v]) => k !== "slot-gk" && v.playerId)
              .map(([_, v]) => v.playerId);

            const outfieldIndex = index - 1; // 0-based for outfield
            if (outfieldIndex >= 0 && outfieldIndex < existingOutfieldPlayers.length) {
              assignedPlayerId = existingOutfieldPlayers[outfieldIndex];
            }
          }
        }

        newSlots[slot.id] = {
          slotId: slot.id,
          playerId: assignedPlayerId,
          x: slot.defaultX,
          y: slot.defaultY,
        };
      });

      return newSlots;
    },
    []
  );

  // Load custom presets from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("janbaaz_custom_presets");
      if (stored) {
        setCustomPresets(JSON.parse(stored));
      }
    } catch {
      // ignore
    }
  }, []);

  // Update Lineup Title and Placed Slots when Team or Match changes
  useEffect(() => {
    const defaultTitle = activeMatch
      ? `${activeTeam?.name} Starting VII vs ${
          activeMatch.homeTeamId === selectedTeamId
            ? activeMatch.awayTeam.name
            : activeMatch.homeTeam.name
        }`
      : `${activeTeam?.name || "JANBAAZ FC"} Starting VII`;

    setLineupTitle(defaultTitle);

    // Check if match has saved lineup on server
    const serverSaved = activeMatch?.savedLineups?.[selectedTeamId];
    if (serverSaved && serverSaved.slots) {
      if (serverSaved.formationId) setFormationId(serverSaved.formationId);
      if (serverSaved.lineupTitle) setLineupTitle(serverSaved.lineupTitle);
      setPlacedSlots(serverSaved.slots);
      return;
    }

    // Check local storage backup
    try {
      const localKey = `janbaaz_lineup_${selectedTeamId}_${selectedMatchId || "standalone"}`;
      const localStored = localStorage.getItem(localKey);
      if (localStored) {
        const parsed = JSON.parse(localStored);
        if (parsed.formationId) setFormationId(parsed.formationId);
        if (parsed.lineupTitle) setLineupTitle(parsed.lineupTitle);
        if (parsed.slots) {
          setPlacedSlots(parsed.slots);
          return;
        }
      }
    } catch {
      // ignore
    }

    // Otherwise initialize slots with default positions
    setPlacedSlots(initSlotsForFormation(currentFormation));
  }, [selectedTeamId, selectedMatchId, activeMatch, activeTeam, initSlotsForFormation]);

  // Push current state to undo history stack
  const pushHistory = useCallback(() => {
    setHistoryStack((prev) => [
      ...prev.slice(-15), // keep last 15 actions
      {
        formationId,
        placedSlots: { ...placedSlots },
      },
    ]);
  }, [formationId, placedSlots]);

  // UNDO Action
  const handleUndo = () => {
    if (historyStack.length === 0) return;
    const last = historyStack[historyStack.length - 1];
    setHistoryStack((prev) => prev.slice(0, -1));
    setFormationId(last.formationId);
    setPlacedSlots(last.placedSlots);
  };

  // CHANGE FORMATION
  const handleChangeFormation = (newFormId: string) => {
    pushHistory();
    const newDef = getFormationById(newFormId);
    setFormationId(newFormId);
    setPlacedSlots(initSlotsForFormation(newDef, placedSlots, true));
  };

  // RESET TO DEFAULT FORMATION GRID
  const handleResetPositions = () => {
    pushHistory();
    setPlacedSlots((prev) => {
      const reset: Record<string, PlacedSlot> = {};
      currentFormation.slots.forEach((slot) => {
        reset[slot.id] = {
          slotId: slot.id,
          playerId: prev[slot.id]?.playerId || null,
          x: slot.defaultX,
          y: slot.defaultY,
        };
      });
      return reset;
    });
  };

  // CLEAR LINEUP (Send all players back to bench)
  const handleClearLineup = () => {
    pushHistory();
    setPlacedSlots((prev) => {
      const cleared: Record<string, PlacedSlot> = {};
      currentFormation.slots.forEach((slot) => {
        cleared[slot.id] = {
          slotId: slot.id,
          playerId: null,
          x: prev[slot.id]?.x ?? slot.defaultX,
          y: prev[slot.id]?.y ?? slot.defaultY,
        };
      });
      return cleared;
    });
  };

  // UPDATE A SLOT'S POSITION (X, Y)
  const handleUpdateSlotPosition = (slotId: string, x: number, y: number) => {
    setPlacedSlots((prev) => ({
      ...prev,
      [slotId]: {
        ...(prev[slotId] || { slotId, playerId: null }),
        x,
        y,
      },
    }));
  };

  // SWAP TWO SLOTS
  const handleSwapSlots = (slotIdA: string, slotIdB: string) => {
    pushHistory();
    setPlacedSlots((prev) => {
      const playerA = prev[slotIdA]?.playerId || null;
      const playerB = prev[slotIdB]?.playerId || null;

      return {
        ...prev,
        [slotIdA]: {
          ...prev[slotIdA],
          playerId: playerB,
        },
        [slotIdB]: {
          ...prev[slotIdB],
          playerId: playerA,
        },
      };
    });
  };

  // ASSIGN PLAYER TO A SLOT
  const handleAssignPlayerToSlot = (playerId: string, targetSlotId?: string) => {
    pushHistory();

    setPlacedSlots((prev) => {
      const updated = { ...prev };

      // 1. If player is already on the pitch, free their old slot
      Object.keys(updated).forEach((key) => {
        if (updated[key].playerId === playerId) {
          updated[key] = { ...updated[key], playerId: null };
        }
      });

      // 2. Identify target slot
      let destinationSlotId = targetSlotId;

      if (!destinationSlotId) {
        // Find first empty slot
        const emptySlot = currentFormation.slots.find(
          (s) => !updated[s.id] || !updated[s.id].playerId
        );
        if (emptySlot) {
          destinationSlotId = emptySlot.id;
        } else {
          // If all full, replace selected or first outfield slot
          destinationSlotId = currentFormation.slots[1]?.id || currentFormation.slots[0].id;
        }
      }

      // If assigning to destination
      if (destinationSlotId) {
        const slotDef = currentFormation.slots.find((s) => s.id === destinationSlotId);
        updated[destinationSlotId] = {
          slotId: destinationSlotId,
          playerId,
          x: updated[destinationSlotId]?.x ?? slotDef?.defaultX ?? 50,
          y: updated[destinationSlotId]?.y ?? slotDef?.defaultY ?? 50,
        };
      }

      return updated;
    });

    setSelectedSlotId(null);
  };

  // REMOVE PLAYER FROM A SLOT
  const handleRemovePlayerFromSlot = (slotId: string) => {
    pushHistory();
    setPlacedSlots((prev) => ({
      ...prev,
      [slotId]: {
        ...prev[slotId],
        playerId: null,
      },
    }));
    if (selectedSlotId === slotId) setSelectedSlotId(null);
  };

  // SAVE CUSTOM FORMATION PRESET
  const handleSavePreset = (presetName: string) => {
    const slotCoordinates: Record<string, { x: number; y: number }> = {};
    currentFormation.slots.forEach((s) => {
      slotCoordinates[s.id] = {
        x: placedSlots[s.id]?.x ?? s.defaultX,
        y: placedSlots[s.id]?.y ?? s.defaultY,
      };
    });

    const newPreset: CustomPreset = {
      id: `preset-${Date.now()}`,
      name: presetName,
      formationId,
      slotCoordinates,
      createdAt: new Date().toISOString(),
    };

    const updated = [...customPresets, newPreset];
    setCustomPresets(updated);
    try {
      localStorage.setItem("janbaaz_custom_presets", JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  // LOAD CUSTOM FORMATION PRESET
  const handleLoadPreset = (preset: CustomPreset) => {
    pushHistory();
    setFormationId(preset.formationId);
    const formDef = getFormationById(preset.formationId);

    setPlacedSlots((prev) => {
      const loaded: Record<string, PlacedSlot> = {};
      formDef.slots.forEach((s) => {
        const customCoord = preset.slotCoordinates[s.id];
        loaded[s.id] = {
          slotId: s.id,
          playerId: prev[s.id]?.playerId || null,
          x: customCoord ? customCoord.x : s.defaultX,
          y: customCoord ? customCoord.y : s.defaultY,
        };
      });
      return loaded;
    });
  };

  // DELETE CUSTOM PRESET
  const handleDeletePreset = (presetId: string) => {
    const updated = customPresets.filter((p) => p.id !== presetId);
    setCustomPresets(updated);
    try {
      localStorage.setItem("janbaaz_custom_presets", JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  // SAVE LINEUP (Match Database + LocalStorage)
  const handleSaveLineup = async () => {
    try {
      setIsSaving(true);
      const payload = {
        formationId,
        teamId: selectedTeamId,
        matchId: selectedMatchId,
        lineupTitle,
        slots: placedSlots,
      };

      // 1. LocalStorage Cache
      const localKey = `janbaaz_lineup_${selectedTeamId}_${selectedMatchId || "standalone"}`;
      localStorage.setItem(localKey, JSON.stringify(payload));

      // 2. Server Action if associated with a match
      if (selectedMatchId) {
        await saveMatchLineup(selectedMatchId, selectedTeamId, payload);
      }

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      console.error("Save error:", err);
      alert(err.message || "Failed to save lineup.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* PAGE HEADER & CONTROLS */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-surface via-navy-850 to-surface border border-white/[0.08] p-6 sm:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-pitch/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-electric-cyan/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-2.5 w-2.5 rounded-full bg-pitch animate-ping" />
              <span className="text-xs font-black tracking-widest text-pitch uppercase font-mono">
                JANBAAZ FC Tactical Studio
              </span>
            </div>
            <h1 className="mt-2 text-2xl sm:text-4xl font-black text-white font-display tracking-tight">
              Tactical Lineup Builder
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Drag-and-drop 7-a-side football tactical board. Configure formations, customize player roles, assign match squads, and generate broadcast lineup graphics.
            </p>
          </div>

          {/* Quick Undo & Stats Chip */}
          <div className="flex items-center gap-3">
            {historyStack.length > 0 && (
              <button
                type="button"
                onClick={handleUndo}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-surface/90 border border-white/[0.1] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:text-white hover:border-pitch/40 transition-all"
                title="Undo last movement"
              >
                <Undo2 className="h-4 w-4 text-pitch" />
                <span>Undo</span>
              </button>
            )}

            <div className="rounded-2xl border border-white/[0.1] bg-surface/90 px-4 py-2 text-xs font-mono font-bold text-slate-300">
              <span className="text-pitch font-black">
                {Object.values(placedSlots).filter((s) => s.playerId).length}
              </span>{" "}
              / 7 On Pitch
            </div>
          </div>
        </div>
      </div>

      {/* FORMATION & FIXTURE CONTROLS */}
      <FormationControls
        currentFormation={currentFormation}
        onChangeFormation={handleChangeFormation}
        onResetFormationPositions={handleResetPositions}
        onClearLineup={handleClearLineup}
        onSavePreset={handleSavePreset}
        onLoadPreset={handleLoadPreset}
        onDeletePreset={handleDeletePreset}
        customPresets={customPresets}
        teams={initialData.teams}
        selectedTeamId={selectedTeamId}
        onChangeTeam={setSelectedTeamId}
        matches={initialData.matches}
        selectedMatchId={selectedMatchId}
        onChangeMatch={setSelectedMatchId}
        lineupTitle={lineupTitle}
        onChangeLineupTitle={setLineupTitle}
        onSaveLineup={handleSaveLineup}
        onOpenExportModal={() => setIsExportModalOpen(true)}
        isSaving={isSaving}
        saveSuccess={saveSuccess}
        readOnly={process.env.NEXT_PUBLIC_APP_READ_ONLY === "true"}
      />

      {/* MAIN TWO-COLUMN WORKSPACE: PITCH (LEFT) & BENCH (RIGHT) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: INTERACTIVE FOOTBALL PITCH (7 COLS) */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <FootballPitch
            formation={currentFormation}
            placedSlots={placedSlots}
            allPlayersMap={allPlayersMap}
            teamColor={activeTeam?.color || "#00F59B"}
            onUpdateSlotPosition={handleUpdateSlotPosition}
            onSwapSlots={handleSwapSlots}
            onRemovePlayerFromSlot={handleRemovePlayerFromSlot}
            onSlotClick={(slotId) =>
              setSelectedSlotId((prev) => (prev === slotId ? null : slotId))
            }
            selectedSlotId={selectedSlotId}
            readOnly={false}
          />
        </div>

        {/* RIGHT COLUMN: SQUAD BENCH SELECTION (5 COLS) */}
        <div className="lg:col-span-5 h-[620px]">
          <PlayerBench
            players={availableSquadPlayers}
            placedSlots={placedSlots}
            formation={currentFormation}
            teamColor={activeTeam?.color || "#00F59B"}
            onAssignPlayerToSlot={handleAssignPlayerToSlot}
            onRemovePlayerFromSlot={handleRemovePlayerFromSlot}
            selectedSlotId={selectedSlotId}
          />
        </div>
      </div>

      {/* LINEUP POSTER EXPORT MODAL */}
      <LineupExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        formation={currentFormation}
        placedSlots={placedSlots}
        allPlayersMap={allPlayersMap}
        team={activeTeam}
        match={activeMatch}
        lineupTitle={lineupTitle}
      />
    </div>
  );
}
