import {
  AnalyticsMatch,
  AnalyticsPlayer,
  AnalyticsTeam,
  AnalyticsSeason,
  AnalyticsFilterState,
} from "./types";
import { formatDate } from "@/lib/utils";

// ==========================================
// MATCH FILTERING
// ==========================================

export function filterMatches(
  allMatches: AnalyticsMatch[],
  filters: AnalyticsFilterState,
  seasons: AnalyticsSeason[]
): AnalyticsMatch[] {
  // Always sort chronologically (oldest to newest)
  const sorted = [...allMatches].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  switch (filters.timeScope) {
    case "all":
      return sorted;

    case "current-season": {
      // Find latest season or one where now is between start and end
      const now = new Date().getTime();
      const current =
        seasons.find((s) => {
          const start = new Date(s.startDate).getTime();
          const end = new Date(s.endDate).getTime();
          return now >= start && now <= end;
        }) || seasons[0];

      if (!current) return sorted;
      return sorted.filter((m) => m.seasonId === current.id);
    }

    case "specific-season": {
      if (!filters.selectedSeasonId) return sorted;
      return sorted.filter((m) => m.seasonId === filters.selectedSeasonId);
    }

    case "last-5": {
      const completed = sorted.filter((m) => m.status === "COMPLETED" || !m.status);
      return completed.slice(-5);
    }

    case "last-10": {
      const completed = sorted.filter((m) => m.status === "COMPLETED" || !m.status);
      return completed.slice(-10);
    }

    case "custom": {
      return sorted.filter((m) => {
        const matchTime = new Date(m.date).getTime();
        let pass = true;
        if (filters.dateFrom) {
          const fromTime = new Date(filters.dateFrom).getTime();
          if (matchTime < fromTime) pass = false;
        }
        if (filters.dateTo) {
          const toDate = new Date(filters.dateTo);
          toDate.setHours(23, 59, 59, 999);
          if (matchTime > toDate.getTime()) pass = false;
        }
        return pass;
      });
    }

    default:
      return sorted;
  }
}

// ==========================================
// OVERVIEW STATISTICS
// ==========================================

export function getOverviewStats(matches: AnalyticsMatch[], teams: AnalyticsTeam[], players: AnalyticsPlayer[]) {
  const completed = matches.filter((m) => m.status === "COMPLETED" || !m.status);
  const totalMatches = completed.length;
  const totalGoals = completed.reduce((sum, m) => sum + m.homeScore + m.awayScore, 0);
  const avgGoalsPerMatch = totalMatches > 0 ? Number((totalGoals / totalMatches).toFixed(2)) : 0;

  let highestScoringMatch: {
    match: AnalyticsMatch | null;
    totalGoals: number;
  } = { match: null, totalGoals: 0 };

  let biggestWin: {
    match: AnalyticsMatch | null;
    margin: number;
    winnerName: string;
  } = { match: null, margin: 0, winnerName: "" };

  for (const m of completed) {
    const goals = m.homeScore + m.awayScore;
    if (goals > highestScoringMatch.totalGoals) {
      highestScoringMatch = { match: m, totalGoals: goals };
    }

    const margin = Math.abs(m.homeScore - m.awayScore);
    if (margin > biggestWin.margin) {
      const winner =
        m.homeScore > m.awayScore
          ? m.homeTeam.name
          : m.awayScore > m.homeScore
          ? m.awayTeam.name
          : "";
      biggestWin = { match: m, margin, winnerName: winner };
    }
  }

  // Goals timeline chart data
  const goalsTimelineData = completed.map((m, idx) => {
    const homeShort = m.homeTeam.shortName || m.homeTeam.name.slice(0, 3).toUpperCase();
    const awayShort = m.awayTeam.shortName || m.awayTeam.name.slice(0, 3).toUpperCase();
    const fixtureLabel = `${homeShort} vs ${awayShort}`;
    return {
      index: idx + 1,
      matchId: m.id,
      date: formatDate(m.date),
      fullDate: m.date,
      fixture: fixtureLabel,
      homeTeam: m.homeTeam.name,
      awayTeam: m.awayTeam.name,
      homeScore: m.homeScore,
      awayScore: m.awayScore,
      totalGoals: m.homeScore + m.awayScore,
      location: m.location || "Arena",
    };
  });

  // Team goals distribution
  const teamGoalsMap: Record<
    string,
    { team: AnalyticsTeam; goalsScored: number; goalsConceded: number; matches: number }
  > = {};

  for (const t of teams) {
    teamGoalsMap[t.id] = { team: t, goalsScored: 0, goalsConceded: 0, matches: 0 };
  }

  for (const m of completed) {
    if (teamGoalsMap[m.homeTeamId]) {
      teamGoalsMap[m.homeTeamId].goalsScored += m.homeScore;
      teamGoalsMap[m.homeTeamId].goalsConceded += m.awayScore;
      teamGoalsMap[m.homeTeamId].matches += 1;
    }
    if (teamGoalsMap[m.awayTeamId]) {
      teamGoalsMap[m.awayTeamId].goalsScored += m.awayScore;
      teamGoalsMap[m.awayTeamId].goalsConceded += m.homeScore;
      teamGoalsMap[m.awayTeamId].matches += 1;
    }
  }

  const teamComparisonData = Object.values(teamGoalsMap).map((item) => ({
    teamId: item.team.id,
    name: item.team.name,
    shortName: item.team.shortName || item.team.name.slice(0, 3).toUpperCase(),
    color: item.team.color,
    goalsScored: item.goalsScored,
    goalsConceded: item.goalsConceded,
    matches: item.matches,
    avgScored: item.matches > 0 ? Number((item.goalsScored / item.matches).toFixed(2)) : 0,
  }));

  // Monthly activity
  const monthlyMap: Record<string, { month: string; matches: number; goals: number }> = {};
  for (const m of completed) {
    const d = new Date(m.date);
    const key = d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
    if (!monthlyMap[key]) {
      monthlyMap[key] = { month: key, matches: 0, goals: 0 };
    }
    monthlyMap[key].matches += 1;
    monthlyMap[key].goals += m.homeScore + m.awayScore;
  }
  const monthlyActivityData = Object.values(monthlyMap);

  return {
    totalMatches,
    totalGoals,
    avgGoalsPerMatch,
    totalTeams: teams.length,
    totalPlayers: players.length,
    highestScoringMatch,
    biggestWin,
    goalsTimelineData,
    teamComparisonData,
    monthlyActivityData,
  };
}

// ==========================================
// PLAYER PERFORMANCE & FORM
// ==========================================

export interface PlayerMatchEntry {
  matchId: string;
  date: string;
  formattedDate: string;
  opponent: string;
  opponentColor: string;
  playerTeam: string;
  playerTeamColor: string;
  scoreDisplay: string;
  isHome: boolean;
  goals: number;
  assists: number;
  isHatTrick: boolean;
  result: "W" | "D" | "L";
  points: number; // 3, 1, 0
  cumulativeGoals: number;
  cumulativeAssists: number;
  cumulativePoints: number;
  gpmProgressive: number;
}

export function getPlayerPerformance(
  player: AnalyticsPlayer,
  matches: AnalyticsMatch[],
  allMatchesForCareer?: AnalyticsMatch[],
  includeHistoricalBase = false
) {
  // Sort chronologically
  const sorted = [...matches].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const playerMatches: PlayerMatchEntry[] = [];
  let runningGoals = 0;
  let runningAssists = 0;
  let runningPoints = 0;

  for (const m of sorted) {
    // Check if player participated or scored in this match
    const participation = m.participations.find((p) => p.playerId === player.id);
    const playerGoalsInMatch = m.goals.filter(
      (g) => g.playerId === player.id && !g.isOwnGoal
    );
    const playerOwnGoalsInMatch = m.goals.filter(
      (g) => g.playerId === player.id && g.isOwnGoal
    );

    const didParticipate =
      Boolean(participation) ||
      playerGoalsInMatch.length > 0 ||
      playerOwnGoalsInMatch.length > 0;

    if (!didParticipate) continue;

    // Determine which team the player played for in this specific match
    let playerTeamId = participation?.teamId;
    if (!playerTeamId) {
      if (playerGoalsInMatch.length > 0) {
        playerTeamId = playerGoalsInMatch[0].teamId;
      } else if (playerOwnGoalsInMatch.length > 0) {
        // Own goal beneficiary is the other team
        playerTeamId =
          playerOwnGoalsInMatch[0].teamId === m.homeTeamId
            ? m.awayTeamId
            : m.homeTeamId;
      } else {
        playerTeamId = player.teamId;
      }
    }

    const isHome = playerTeamId === m.homeTeamId;
    const myTeam = isHome ? m.homeTeam : m.awayTeam;
    const opponentTeam = isHome ? m.awayTeam : m.homeTeam;
    const myScore = isHome ? m.homeScore : m.awayScore;
    const opponentScore = isHome ? m.awayScore : m.homeScore;

    let result: "W" | "D" | "L" = "D";
    let points = 1;
    if (myScore > opponentScore) {
      result = "W";
      points = 3;
    } else if (myScore < opponentScore) {
      result = "L";
      points = 0;
    }

    const goals = playerGoalsInMatch.length;
    const assists = 0; // Recorded assists
    const isHatTrick = goals >= 3;

    runningGoals += goals;
    runningAssists += assists;
    runningPoints += points;

    const matchCount = playerMatches.length + 1;
    const gpmProgressive = Number((runningGoals / matchCount).toFixed(2));

    playerMatches.push({
      matchId: m.id,
      date: m.date,
      formattedDate: formatDate(m.date),
      opponent: opponentTeam.name,
      opponentColor: opponentTeam.color,
      playerTeam: myTeam.name,
      playerTeamColor: myTeam.color,
      scoreDisplay: `${myScore} - ${opponentScore}`,
      isHome,
      goals,
      assists,
      isHatTrick,
      result,
      points,
      cumulativeGoals: runningGoals,
      cumulativeAssists: runningAssists,
      cumulativePoints: runningPoints,
      gpmProgressive,
    });
  }

  // Aggregated player metrics
  const baseMatches = includeHistoricalBase ? player.baseMatchesPlayed || 0 : 0;
  const baseGoals = includeHistoricalBase ? player.baseGoals || 0 : 0;
  const totalMatches = playerMatches.length + baseMatches;
  const totalGoals = runningGoals + baseGoals;
  const totalAssists = runningAssists;
  const goalsPerMatch = totalMatches > 0 ? Number((totalGoals / totalMatches).toFixed(2)) : 0;

  const wins = playerMatches.filter((m) => m.result === "W").length;
  const draws = playerMatches.filter((m) => m.result === "D").length;
  const losses = playerMatches.filter((m) => m.result === "L").length;
  const winPercentage =
    playerMatches.length > 0
      ? Number(((wins / playerMatches.length) * 100).toFixed(1))
      : 0;
  const hatTricks = playerMatches.filter((m) => m.isHatTrick).length;

  // Best scoring match
  let bestMatch: PlayerMatchEntry | null = null;
  for (const m of playerMatches) {
    if (!bestMatch || m.goals > bestMatch.goals) {
      bestMatch = m;
    }
  }

  // Form Analysis (Last 5 & Last 10)
  const last5Matches = playerMatches.slice(-5);
  const last10Matches = playerMatches.slice(-10);

  const form5Goals = last5Matches.reduce((s, m) => s + m.goals, 0);
  const form5Assists = last5Matches.reduce((s, m) => s + m.assists, 0);
  const form5Wins = last5Matches.filter((m) => m.result === "W").length;
  const form5GPM = last5Matches.length > 0 ? Number((form5Goals / last5Matches.length).toFixed(2)) : 0;
  const form5Results = last5Matches.map((m) => m.result);

  const form10Goals = last10Matches.reduce((s, m) => s + m.goals, 0);
  const form10Assists = last10Matches.reduce((s, m) => s + m.assists, 0);
  const form10Wins = last10Matches.filter((m) => m.result === "W").length;
  const form10GPM = last10Matches.length > 0 ? Number((form10Goals / last10Matches.length).toFixed(2)) : 0;
  const form10Results = last10Matches.map((m) => m.result);

  // Trend determination: Compare last 5 GPM with player's overall GPM
  let trend: "Improving" | "Declining" | "Stable" | "Insufficient Data" = "Stable";
  let trendDetail = "Player performance is consistent with career baseline.";

  if (totalMatches < 2) {
    trend = "Insufficient Data";
    trendDetail = "At least 2 matches required to assess performance trajectory.";
  } else {
    const diff = form5GPM - goalsPerMatch;
    if (diff >= 0.25) {
      trend = "Improving";
      trendDetail = `Hot streak: Scoring +${diff.toFixed(2)} goals/match above career average.`;
    } else if (diff <= -0.25) {
      trend = "Declining";
      trendDetail = `Scoring dip: -${Math.abs(diff).toFixed(2)} goals/match below career average.`;
    } else {
      trend = "Stable";
      trendDetail = "Performance closely tracking historical averages.";
    }
  }

  // Monthly breakdown
  const monthlyMap: Record<
    string,
    { month: string; goals: number; assists: number; matches: number }
  > = {};

  for (const m of playerMatches) {
    const d = new Date(m.date);
    const key = d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
    if (!monthlyMap[key]) {
      monthlyMap[key] = { month: key, goals: 0, assists: 0, matches: 0 };
    }
    monthlyMap[key].goals += m.goals;
    monthlyMap[key].assists += m.assists;
    monthlyMap[key].matches += 1;
  }

  const monthlyData = Object.values(monthlyMap);

  return {
    player,
    totalMatches,
    totalGoals,
    totalAssists,
    goalsPerMatch,
    wins,
    draws,
    losses,
    winPercentage,
    hatTricks,
    bestMatch,
    matches: playerMatches,
    form5: {
      goals: form5Goals,
      assists: form5Assists,
      wins: form5Wins,
      gpm: form5GPM,
      results: form5Results,
    },
    form10: {
      goals: form10Goals,
      assists: form10Assists,
      wins: form10Wins,
      gpm: form10GPM,
      results: form10Results,
    },
    trend,
    trendDetail,
    monthlyData,
  };
}

// ==========================================
// TEAM PERFORMANCE & PROGRESSION
// ==========================================

export interface TeamMatchEntry {
  matchId: string;
  date: string;
  formattedDate: string;
  opponent: string;
  opponentColor: string;
  isHome: boolean;
  goalsFor: number;
  goalsAgainst: number;
  goalDiff: number;
  result: "W" | "D" | "L";
  points: number;
  cumulativePoints: number;
  cumulativeGF: number;
  cumulativeGA: number;
  cumulativeGD: number;
  runningWinRate: number;
}

export function getTeamPerformance(team: AnalyticsTeam, matches: AnalyticsMatch[]) {
  // Filter matches involving this team, sorted chronologically
  const teamMatchesRaw = matches.filter(
    (m) =>
      (m.homeTeamId === team.id || m.awayTeamId === team.id) &&
      (m.status === "COMPLETED" || !m.status)
  );

  const sorted = [...teamMatchesRaw].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const teamMatches: TeamMatchEntry[] = [];
  let runningPoints = 0;
  let runningGF = 0;
  let runningGA = 0;
  let runningWins = 0;

  for (let idx = 0; idx < sorted.length; idx++) {
    const m = sorted[idx];
    const isHome = m.homeTeamId === team.id;
    const opponent = isHome ? m.awayTeam : m.homeTeam;
    const gf = isHome ? m.homeScore : m.awayScore;
    const ga = isHome ? m.awayScore : m.homeScore;
    const gd = gf - ga;

    let result: "W" | "D" | "L" = "D";
    let points = 1;
    if (gf > ga) {
      result = "W";
      points = 3;
      runningWins += 1;
    } else if (gf < ga) {
      result = "L";
      points = 0;
    }

    runningPoints += points;
    runningGF += gf;
    runningGA += ga;
    const runningGD = runningGF - runningGA;
    const matchCount = idx + 1;
    const runningWinRate = Number(((runningWins / matchCount) * 100).toFixed(1));

    teamMatches.push({
      matchId: m.id,
      date: m.date,
      formattedDate: formatDate(m.date),
      opponent: opponent.name,
      opponentColor: opponent.color,
      isHome,
      goalsFor: gf,
      goalsAgainst: ga,
      goalDiff: gd,
      result,
      points,
      cumulativePoints: runningPoints,
      cumulativeGF: runningGF,
      cumulativeGA: runningGA,
      cumulativeGD: runningGD,
      runningWinRate,
    });
  }

  const totalMatches = teamMatches.length;
  const wins = teamMatches.filter((m) => m.result === "W").length;
  const draws = teamMatches.filter((m) => m.result === "D").length;
  const losses = teamMatches.filter((m) => m.result === "L").length;
  const winPercentage = totalMatches > 0 ? Number(((wins / totalMatches) * 100).toFixed(1)) : 0;

  const totalGF = runningGF;
  const totalGA = runningGA;
  const totalGD = totalGF - totalGA;
  const avgGF = totalMatches > 0 ? Number((totalGF / totalMatches).toFixed(2)) : 0;
  const avgGA = totalMatches > 0 ? Number((totalGA / totalMatches).toFixed(2)) : 0;
  const totalPoints = runningPoints;

  // Donut chart distribution
  const outcomeDistribution = [
    { name: "Wins", value: wins, color: "#00F59B" },
    { name: "Draws", value: draws, color: "#FBBF24" },
    { name: "Losses", value: losses, color: "#F43F5E" },
  ];

  // Monthly win percentage
  const monthlyMap: Record<
    string,
    { month: string; matches: number; wins: number; gf: number; ga: number }
  > = {};

  for (const m of teamMatches) {
    const d = new Date(m.date);
    const key = d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
    if (!monthlyMap[key]) {
      monthlyMap[key] = { month: key, matches: 0, wins: 0, gf: 0, ga: 0 };
    }
    monthlyMap[key].matches += 1;
    if (m.result === "W") monthlyMap[key].wins += 1;
    monthlyMap[key].gf += m.goalsFor;
    monthlyMap[key].ga += m.goalsAgainst;
  }

  const monthlyData = Object.values(monthlyMap).map((item) => ({
    ...item,
    winRate: item.matches > 0 ? Number(((item.wins / item.matches) * 100).toFixed(1)) : 0,
  }));

  return {
    team,
    totalMatches,
    wins,
    draws,
    losses,
    winPercentage,
    totalGF,
    totalGA,
    totalGD,
    avgGF,
    avgGA,
    totalPoints,
    matches: teamMatches,
    outcomeDistribution,
    monthlyData,
  };
}

// ==========================================
// SEASON COMPARISON
// ==========================================

export interface SeasonSummary {
  season: AnalyticsSeason;
  totalMatches: number;
  totalGoals: number;
  avgGoalsPerMatch: number;
  topScorer: {
    playerId: string;
    name: string;
    goals: number;
    teamName: string;
    teamColor: string;
  } | null;
  topAssist: {
    playerId: string;
    name: string;
    assists: number;
    teamName: string;
  } | null;
  winnerTeam: {
    teamId: string;
    name: string;
    points: number;
    winRate: number;
  } | null;
  hasMatches: boolean;
}

export function getSeasonComparison(
  seasons: AnalyticsSeason[],
  matches: AnalyticsMatch[],
  teams: AnalyticsTeam[]
): SeasonSummary[] {
  return seasons.map((season) => {
    const seasonMatches = matches.filter(
      (m) => m.seasonId === season.id && (m.status === "COMPLETED" || !m.status)
    );

    const totalMatches = seasonMatches.length;
    const totalGoals = seasonMatches.reduce((s, m) => s + m.homeScore + m.awayScore, 0);
    const avgGoalsPerMatch = totalMatches > 0 ? Number((totalGoals / totalMatches).toFixed(2)) : 0;

    // Top scorer
    const playerGoalsMap = new Map<
      string,
      { playerId: string; name: string; goals: number; teamName: string; teamColor: string }
    >();

    for (const m of seasonMatches) {
      for (const g of m.goals) {
        if (g.isOwnGoal) continue;
        if (!playerGoalsMap.has(g.playerId)) {
          const t = teams.find((team) => team.id === g.teamId);
          playerGoalsMap.set(g.playerId, {
            playerId: g.playerId,
            name: g.player?.name || "Player",
            goals: 0,
            teamName: t?.name || "Team",
            teamColor: t?.color || "#00F59B",
          });
        }
        playerGoalsMap.get(g.playerId)!.goals += 1;
      }
    }

    const sortedScorers = Array.from(playerGoalsMap.values()).sort((a, b) => b.goals - a.goals);
    const topScorer = sortedScorers.length > 0 ? sortedScorers[0] : null;

    // Best Team (Standings)
    const teamPointsMap = new Map<
      string,
      { teamId: string; name: string; points: number; matches: number; wins: number }
    >();

    for (const t of teams) {
      teamPointsMap.set(t.id, {
        teamId: t.id,
        name: t.name,
        points: 0,
        matches: 0,
        wins: 0,
      });
    }

    for (const m of seasonMatches) {
      const home = teamPointsMap.get(m.homeTeamId);
      const away = teamPointsMap.get(m.awayTeamId);
      if (home) home.matches += 1;
      if (away) away.matches += 1;

      if (m.homeScore > m.awayScore) {
        if (home) {
          home.points += 3;
          home.wins += 1;
        }
      } else if (m.homeScore < m.awayScore) {
        if (away) {
          away.points += 3;
          away.wins += 1;
        }
      } else {
        if (home) home.points += 1;
        if (away) away.points += 1;
      }
    }

    const sortedTeams = Array.from(teamPointsMap.values())
      .filter((t) => t.matches > 0)
      .sort((a, b) => b.points - a.points);

    const winnerTeam =
      sortedTeams.length > 0
        ? {
            teamId: sortedTeams[0].teamId,
            name: sortedTeams[0].name,
            points: sortedTeams[0].points,
            winRate:
              sortedTeams[0].matches > 0
                ? Number(((sortedTeams[0].wins / sortedTeams[0].matches) * 100).toFixed(1))
                : 0,
          }
        : null;

    return {
      season,
      totalMatches,
      totalGoals,
      avgGoalsPerMatch,
      topScorer,
      topAssist: null,
      winnerTeam,
      hasMatches: totalMatches > 0,
    };
  });
}
