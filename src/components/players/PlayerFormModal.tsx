"use client";

import { useState, useEffect } from "react";
import { Modal } from "@/components/ui/Modal";
import { createPlayer, updatePlayer, getTeams } from "@/lib/actions";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

interface PlayerFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerToEdit?: {
    id: string;
    name: string;
    teamId: string;
    jerseyNumber?: number | null;
    position?: string | null;
  } | null;
  preselectedTeamId?: string;
}

const POSITIONS = [
  { value: "GK", label: "Goalkeeper (GK)" },
  { value: "DEF", label: "Defender (DEF)" },
  { value: "MID", label: "Midfielder (MID)" },
  { value: "FWD", label: "Forward (FWD)" },
];

export function PlayerFormModal({
  isOpen,
  onClose,
  playerToEdit,
  preselectedTeamId,
}: PlayerFormModalProps) {
  const isEditing = Boolean(playerToEdit);
  const isReadOnly = process.env.NEXT_PUBLIC_APP_READ_ONLY === "true";
  const router = useRouter();

  const [name, setName] = useState(playerToEdit?.name || "");
  const [teamId, setTeamId] = useState(
    playerToEdit?.teamId || preselectedTeamId || ""
  );
  const [jerseyNumber, setJerseyNumber] = useState(
    playerToEdit?.jerseyNumber ? String(playerToEdit.jerseyNumber) : ""
  );
  const [position, setPosition] = useState(playerToEdit?.position || "FWD");
  const [teams, setTeams] = useState<Array<{ id: string; name: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      getTeams().then((data) => {
        setTeams(data);
        if (!teamId && data.length > 0) {
          setTeamId(preselectedTeamId || data[0].id);
        }
      });
      if (playerToEdit) {
        setName(playerToEdit.name);
        setTeamId(playerToEdit.teamId);
        setJerseyNumber(playerToEdit.jerseyNumber ? String(playerToEdit.jerseyNumber) : "");
        setPosition(playerToEdit.position || "FWD");
      } else {
        setName("");
        setTeamId(preselectedTeamId || "");
        setJerseyNumber("");
        setPosition("FWD");
      }
      setError(null);
    }
  }, [isOpen, playerToEdit, preselectedTeamId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Please enter a player name.");
      return;
    }

    if (!teamId) {
      setError("Please assign the player to a football team.");
      return;
    }

    try {
      setLoading(true);
      if (isEditing && playerToEdit) {
        await updatePlayer(playerToEdit.id, {
          name,
          teamId,
          jerseyNumber: jerseyNumber ? parseInt(jerseyNumber, 10) : null,
          position,
        });
      } else {
        await createPlayer({
          name,
          teamId,
          jerseyNumber: jerseyNumber ? parseInt(jerseyNumber, 10) : null,
          position,
        });
      }

      onClose();
      router.refresh();
    } catch (err: any) {
      setError(err?.message || "Failed to save player");
    } finally {
      setLoading(false);
    }
  };

  if (isReadOnly) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Player Profile" : "Register Squad Member"}
      description="Enter player details, team affiliation, jersey number and position."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl bg-red-500/15 border border-red-500/30 p-3 text-xs text-red-300">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Ahmed Al-Mansoor, Lionel Messi"
            className="w-full rounded-xl bg-navy-900 border border-surface-border px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-pitch transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
            Team Affiliation *
          </label>
          <select
            required
            value={teamId}
            onChange={(e) => setTeamId(e.target.value)}
            className="w-full rounded-xl bg-navy-900 border border-surface-border px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-pitch transition-colors"
          >
            <option value="" disabled>
              Select a team
            </option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Jersey Number
            </label>
            <input
              type="number"
              min={1}
              max={99}
              value={jerseyNumber}
              onChange={(e) => setJerseyNumber(e.target.value)}
              placeholder="e.g. 10"
              className="w-full rounded-xl bg-navy-900 border border-surface-border px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-pitch transition-colors font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Position
            </label>
            <select
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              className="w-full rounded-xl bg-navy-900 border border-surface-border px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-pitch transition-colors"
            >
              {POSITIONS.map((pos) => (
                <option key={pos.value} value={pos.value}>
                  {pos.label}
                </option>
              ))}
            </select>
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
            <span>{isEditing ? "Update Player" : "Register Player"}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
}
