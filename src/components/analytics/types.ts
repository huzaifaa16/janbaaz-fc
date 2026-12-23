export interface AnalyticsGoal {
  id: string;
  teamId: string;
  playerId: string;
  minute: string | null;
  isOwnGoal: boolean;
  orderIndex: number;
  player: {
    id: string;
    name: string;
  };
}

export interface AnalyticsParticipation {
  id: string;
  teamId: string;
  playerId: string;
  player: {
    id: string;
    name: string;
    jerseyNumber: number | null;
    position: string | null;
  };
}

export interface AnalyticsTeam {
  id: string;
  name: string;
  shortName: string | null;
  color: string;
  logoUrl: string | null;
}

export interface AnalyticsMatch {
  id: string;
  title: string | null;
  location: string | null;
  date: string;
  status: string;
  notes: string | null;
  homeTeamId: string;
  awayTeamId: string;
  homeTeam: AnalyticsTeam;
  awayTeam: AnalyticsTeam;
  homeScore: number;
  awayScore: number;
  winnerTeamId: string | null;
  seasonId: string | null;
  season: {
    id: string;
    name: string;
    startDate: string;
    endDate: string;
  } | null;
  goals: AnalyticsGoal[];
  participations: AnalyticsParticipation[];
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsPlayer {
  id: string;
  name: string;
  jerseyNumber: number | null;
  position: string | null;
  baseGoals?: number;
  baseMatchesPlayed?: number;
  teamId: string;
  team: {
    id: string;
    name: string;
    shortName: string | null;
    color: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsSeason {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsDataPayload {
  matches: AnalyticsMatch[];
  players: AnalyticsPlayer[];
  teams: AnalyticsTeam[];
  seasons: AnalyticsSeason[];
}

export type TimeFilterScope =
  | "all"
  | "current-season"
  | "specific-season"
  | "last-5"
  | "last-10"
  | "custom";

export interface AnalyticsFilterState {
  timeScope: TimeFilterScope;
  selectedSeasonId: string | null;
  dateFrom: string;
  dateTo: string;
}
