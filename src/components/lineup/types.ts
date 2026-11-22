export type FormationCategory = "GK" | "DEF" | "MID" | "FWD";

export interface FormationSlot {
  id: string; // e.g. "slot-gk", "slot-1", "slot-2"
  name: string; // e.g. "Goalkeeper", "Left Center-Back", "Striker"
  shortRole: string; // "GK", "LCB", "RCB", "LM", "CM", "RM", "ST", etc.
  category: FormationCategory;
  defaultX: number; // 0 - 100%
  defaultY: number; // 0 - 100%
}

export interface FormationDefinition {
  id: string; // "2-3-1" | "3-2-1" | "2-2-2" | "1-3-2" | "3-1-2" | "2-1-3"
  name: string;
  category: "Balanced" | "Defensive" | "Attacking" | "Wide Control";
  description: string;
  slots: FormationSlot[]; // Always 7 slots for 7-a-side (1 GK + 6 outfield)
}

export interface LineupPlayer {
  id: string;
  name: string;
  jerseyNumber: number | null;
  position: string | null; // e.g. "GK", "DEF", "MID", "FWD"
  teamId?: string;
  teamName?: string;
  teamColor?: string;
}

export interface PlacedSlot {
  slotId: string;
  playerId: string | null;
  x: number; // 0 - 100%
  y: number; // 0 - 100%
}

export interface LineupState {
  formationId: string;
  teamId: string;
  matchId: string | null;
  lineupTitle: string;
  slots: Record<string, PlacedSlot>;
}

export interface CustomPreset {
  id: string;
  name: string;
  formationId: string;
  slotCoordinates: Record<string, { x: number; y: number }>;
  createdAt: string;
}

export interface LineupInitialMatch {
  id: string;
  title: string | null;
  location: string | null;
  date: string;
  status: string;
  notes: string | null;
  homeTeamId: string;
  awayTeamId: string;
  homeTeam: {
    id: string;
    name: string;
    shortName: string | null;
    color: string;
  };
  awayTeam: {
    id: string;
    name: string;
    shortName: string | null;
    color: string;
  };
  participations: Array<{
    id: string;
    teamId: string;
    playerId: string;
    player: LineupPlayer;
  }>;
  savedLineups: Record<string, any>;
}

export interface LineupInitialTeam {
  id: string;
  name: string;
  shortName: string | null;
  color: string;
  logoUrl: string | null;
  players: LineupPlayer[];
}

export interface LineupInitialData {
  teams: LineupInitialTeam[];
  matches: LineupInitialMatch[];
}
