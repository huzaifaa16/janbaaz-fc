"use server";

import prisma from "./prisma";
import { revalidatePath } from "next/cache";
import { calculateSeasonEndDate, getSeasonStatus, formatDate } from "./utils";
import { DEDICATED_TEAMS, type DedicatedTeamSlug } from "./dedicated-teams";

async function assertWritable() {
  if (process.env.APP_READ_ONLY === "true") {
    throw new Error("This JANBAAZ FC app is view-only.");
  }
}


// ==========================================
// TEAMS
// ==========================================

export async function getTeams() {
  return await prisma.team.findMany({
    include: {
      players: true,
      _count: {
        select: {
          players: true,
          homeMatches: true,
          awayMatches: true,
        },
      },
    },
    orderBy: { name: "asc" },
  });
}

export async function getTeam(id: string) {
  const team = await prisma.team.findUnique({
    where: { id },
    include: {
      players: {
        include: {
          _count: {
            select: {
              goalsScored: {
                where: { isOwnGoal: false },
              },
            },
          },
        },
        orderBy: [{ jerseyNumber: "asc" }, { name: "asc" }],
      },
      homeMatches: {
        include: {
          homeTeam: true,
          awayTeam: true,
          goals: {
            include: { player: true, team: true },
          },
        },
        orderBy: { date: "desc" },
      },
      awayMatches: {
        include: {
          homeTeam: true,
          awayTeam: true,
          goals: {
            include: { player: true, team: true },
          },
        },
        orderBy: { date: "desc" },
      },
    },
  });

  if (!team) return null;

  // Combine and sort all matches
  const allMatches = [...team.homeMatches, ...team.awayMatches].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  let wins = 0;
  let draws = 0;
  let losses = 0;
  let goalsFor = 0;
  let goalsAgainst = 0;

  for (const match of allMatches) {
    const isHome = match.homeTeamId === team.id;
    const teamScore = isHome ? match.homeScore : match.awayScore;
    const opponentScore = isHome ? match.awayScore : match.homeScore;

    goalsFor += teamScore;
    goalsAgainst += opponentScore;

    if (teamScore > opponentScore) wins++;
    else if (teamScore === opponentScore) draws++;
    else losses++;
  }

  return {
    ...team,
    players: team.players.map((p) => ({
      ...p,
      _count: {
        ...p._count,
        goalsScored: p._count.goalsScored + (p.baseGoals || 0),
      },
    })),
    allMatches,
    stats: {
      played: allMatches.length,
      wins,
      draws,
      losses,
      goalsFor,
      goalsAgainst,
      goalDifference: goalsFor - goalsAgainst,
      winRate: allMatches.length > 0 ? Math.round((wins / allMatches.length) * 100) : 0,
    },
  };
}

export async function createTeam(data: {
  name: string;
  shortName?: string;
  color?: string;
  logoUrl?: string;
}) {
  await assertWritable();
  const trimmedName = data.name.trim();
  if (!trimmedName) {
    throw new Error("Team name is required");
  }

  // Check duplicate
  const existing = await prisma.team.findUnique({
    where: { name: trimmedName },
  });

  if (existing) {
    throw new Error(`Team with name "${trimmedName}" already exists`);
  }

  const team = await prisma.team.create({
    data: {
      name: trimmedName,
      shortName: data.shortName?.trim() || trimmedName.slice(0, 3).toUpperCase(),
      color: data.color || "#24A66C",
      logoUrl: data.logoUrl?.trim() || null,
    },
  });

  revalidatePath("/teams");
  revalidatePath("/matches/new");
  revalidatePath("/");
  return team;
}

export async function updateTeam(
  id: string,
  data: {
    name: string;
    shortName?: string;
    color?: string;
    logoUrl?: string;
  }
) {
  await assertWritable();
  const trimmedName = data.name.trim();
  if (!trimmedName) throw new Error("Team name is required");

  // Check duplicate for different ID
  const existing = await prisma.team.findFirst({
    where: {
      name: trimmedName,
      NOT: { id },
    },
  });

  if (existing) {
    throw new Error(`Another team with name "${trimmedName}" already exists`);
  }

  const updated = await prisma.team.update({
    where: { id },
    data: {
      name: trimmedName,
      shortName: data.shortName?.trim() || trimmedName.slice(0, 3).toUpperCase(),
      color: data.color || "#24A66C",
      logoUrl: data.logoUrl?.trim() || null,
    },
  });

  revalidatePath("/teams");
  revalidatePath(`/teams/${id}`);
  revalidatePath("/matches");
  revalidatePath("/");
  return updated;
}

export async function deleteTeam(id: string) {
  await assertWritable();
  await prisma.team.delete({
    where: { id },
  });

  revalidatePath("/teams");
  revalidatePath("/players");
  revalidatePath("/matches");
  revalidatePath("/");
  return { success: true };
}



// ==========================================
// PLAYERS
// ==========================================

export async function getPlayers(teamId?: string) {
  const players = await prisma.player.findMany({
    where: teamId ? { teamId } : undefined,
    include: {
      team: true,
      _count: {
        select: {
          participations: true,
          goalsScored: {
            where: { isOwnGoal: false },
          },
        },
      },
    },
    orderBy: { name: "asc" },
  });

  return players.map((p) => ({
    ...p,
    _count: {
      participations: p._count.participations + (p.baseMatchesPlayed || 0),
      goalsScored: p._count.goalsScored + (p.baseGoals || 0),
    },
  }));
}

export async function getPlayer(id: string) {
  const player = await prisma.player.findUnique({
    where: { id },
    include: {
      team: true,
      goalsScored: {
        include: {
          match: {
            include: {
              homeTeam: true,
              awayTeam: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      },
      participations: {
        include: {
          match: {
            include: {
              homeTeam: true,
              awayTeam: true,
              goals: {
                where: { playerId: id },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!player) return null;

  const validGoals = player.goalsScored.filter((g) => !g.isOwnGoal);
  const ownGoals = player.goalsScored.filter((g) => g.isOwnGoal);
  const totalGoals = validGoals.length + (player.baseGoals || 0);
  const matchesPlayed = player.participations.length + (player.baseMatchesPlayed || 0);
  const goalsPerMatch = matchesPlayed > 0 ? Number((totalGoals / matchesPlayed).toFixed(2)) : 0;

  // Calculate hat tricks (matches where player scored >= 3 valid goals)
  const matchGoalCountMap: Record<string, number> = {};
  for (const goal of validGoals) {
    matchGoalCountMap[goal.matchId] = (matchGoalCountMap[goal.matchId] || 0) + 1;
  }
  const hatTricks = Object.values(matchGoalCountMap).filter((count) => count >= 3).length;

  return {
    ...player,
    stats: {
      totalGoals,
      ownGoals: ownGoals.length,
      matchesPlayed,
      goalsPerMatch,
      hatTricks,
    },
  };
}

export async function createPlayer(data: {
  name: string;
  teamId: string;
  jerseyNumber?: number | null;
  position?: string | null;
}) {
  await assertWritable();
  const trimmedName = data.name.trim();
  if (!trimmedName) throw new Error("Player name is required");
  if (!data.teamId) throw new Error("Team selection is required");

  const player = await prisma.player.create({
    data: {
      name: trimmedName,
      teamId: data.teamId,
      jerseyNumber: data.jerseyNumber ? Number(data.jerseyNumber) : null,
      position: data.position?.trim() || null,
    },
  });

  revalidatePath("/players");
  revalidatePath(`/teams/${data.teamId}`);
  revalidatePath("/matches/new");
  revalidatePath("/");
  return player;
}

export async function updatePlayer(
  id: string,
  data: {
    name: string;
    teamId: string;
    jerseyNumber?: number | null;
    position?: string | null;
  }
) {
  await assertWritable();
  const trimmedName = data.name.trim();
  if (!trimmedName) throw new Error("Player name is required");

  const updated = await prisma.player.update({
    where: { id },
    data: {
      name: trimmedName,
      teamId: data.teamId,
      jerseyNumber: data.jerseyNumber ? Number(data.jerseyNumber) : null,
      position: data.position?.trim() || null,
    },
  });

  revalidatePath("/players");
  revalidatePath(`/players/${id}`);
  revalidatePath(`/teams/${data.teamId}`);
  revalidatePath("/");
  return updated;
}

export async function deletePlayer(id: string) {
  await assertWritable();
  await prisma.player.delete({
    where: { id },
  });

  revalidatePath("/players");
  revalidatePath("/teams");
  revalidatePath("/leaderboard");
  revalidatePath("/");
  return { success: true };
}



// ==========================================
// MATCHES
// ==========================================

export interface GoalInput {
  teamId: string; // Beneficiary team
  playerId: string; // Scorer (or own-goal maker)
  minute?: string | null;
  isOwnGoal?: boolean;
}

export async function getMatches(filters?: {
  teamId?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  sort?: "newest" | "oldest";
}) {
  const where: any = {};

  if (filters?.teamId && filters.teamId !== "all") {
    where.OR = [
      { homeTeamId: filters.teamId },
      { awayTeamId: filters.teamId },
    ];
  }

  if (filters?.dateFrom || filters?.dateTo) {
    where.date = {};
    if (filters?.dateFrom) {
      where.date.gte = new Date(filters.dateFrom);
    }
    if (filters?.dateTo) {
      const d = new Date(filters.dateTo);
      d.setHours(23, 59, 59, 999);
      where.date.lte = d;
    }
  }

  if (filters?.search && filters.search.trim()) {
    const q = filters.search.trim();
    where.OR = [
      { homeTeam: { name: { contains: q } } },
      { awayTeam: { name: { contains: q } } },
      { title: { contains: q } },
      { location: { contains: q } },
    ];
  }

  const matches = await prisma.match.findMany({
    where,
    include: {
      homeTeam: true,
      awayTeam: true,
      goals: {
        include: {
          player: true,
          team: true,
        },
        orderBy: { orderIndex: "asc" },
      },
    },
    orderBy: {
      date: filters?.sort === "oldest" ? "asc" : "desc",
    },
  });

  return matches;
}

export async function getMatch(id: string) {
  return await prisma.match.findUnique({
    where: { id },
    include: {
      homeTeam: {
        include: {
          players: true,
        },
      },
      awayTeam: {
        include: {
          players: true,
        },
      },
      goals: {
        include: {
          player: true,
          team: true,
        },
        orderBy: { orderIndex: "asc" },
      },
      participations: {
        include: {
          player: true,
          team: true,
        },
      },
    },
  });
}

// DYNAMIC SQUAD GOAL VALIDATION V1
function validateMatchSquads(data: {
  homeTeamId: string;
  awayTeamId: string;
  goals: GoalInput[];
  participatingPlayers?: { playerId: string; teamId: string }[];
}) {
  if (!data.participatingPlayers) {
    throw new Error("Match squad assignments are required.");
  }

  const assignments = new Map<string, string>();

  for (const player of data.participatingPlayers) {
    if (
      player.teamId !== data.homeTeamId &&
      player.teamId !== data.awayTeamId
    ) {
      throw new Error("Invalid player team assignment.");
    }

    if (assignments.has(player.playerId)) {
      throw new Error("A player cannot join two teams in one match.");
    }

    assignments.set(player.playerId, player.teamId);
  }

  for (const goal of data.goals) {
    const playerTeam = assignments.get(goal.playerId);

    if (!playerTeam) {
      throw new Error("Every goal scorer must be in the playing squad.");
    }

    const expectedTeam = goal.isOwnGoal
      ? playerTeam === data.homeTeamId
        ? data.awayTeamId
        : data.homeTeamId
      : playerTeam;

    if (goal.teamId !== expectedTeam) {
      throw new Error(
        "Goal team does not match the player's match squad."
      );
    }
  }
}

export async function createMatch(data: {
  date: string;
  title?: string;
  location?: string;
  notes?: string;
  homeTeamId: string;
  awayTeamId: string;
  goals: GoalInput[];
  participatingPlayerIds?: string[];
  participatingPlayers?: { playerId: string; teamId: string }[];
  seasonId?: string | null;
}) {
  await assertWritable();
  validateMatchSquads(data);
  if (!data.homeTeamId || !data.awayTeamId) {
    throw new Error("Both teams must be selected");
  }
  if (data.homeTeamId === data.awayTeamId) {
    throw new Error("Home and Away teams must be different");
  }

  // Calculate scores based on beneficiary team
  let homeScore = 0;
  let awayScore = 0;

  for (const goal of data.goals) {
    if (goal.teamId === data.homeTeamId) {
      homeScore++;
    } else if (goal.teamId === data.awayTeamId) {
      awayScore++;
    }
  }

  let winnerTeamId: string | null = null;
  if (homeScore > awayScore) {
    winnerTeamId = data.homeTeamId;
  } else if (awayScore > homeScore) {
    winnerTeamId = data.awayTeamId;
  }

  // Determine participations: all players involved in goals + any explicitly passed
  const playerSet = new Set<string>(data.participatingPlayerIds || []);
  data.goals.forEach((g) => {
    if (g.playerId) playerSet.add(g.playerId);
  });

  // Query players to get their respective teams
  const playerList = await prisma.player.findMany({
    where: { id: { in: Array.from(playerSet) } },
  });

  const match = await prisma.$transaction(async (tx) => {
    const createdMatch = await tx.match.create({
      data: {
        title: data.title?.trim() || null,
        location: data.location?.trim() || null,
        notes: data.notes?.trim() || null,
        date: new Date(data.date),
        homeTeamId: data.homeTeamId,
        awayTeamId: data.awayTeamId,
        homeScore,
        awayScore,
        winnerTeamId,
        seasonId: data.seasonId ? data.seasonId : null,
      },
    });

    // Create GoalEvents
    if (data.goals.length > 0) {
      for (let i = 0; i < data.goals.length; i++) {
        const g = data.goals[i];
        await tx.goalEvent.create({
          data: {
            matchId: createdMatch.id,
            teamId: g.teamId,
            playerId: g.playerId,
            minute: g.minute?.trim() || null,
            isOwnGoal: Boolean(g.isOwnGoal),
            orderIndex: i + 1,
          },
        });
      }
    }

    // Create MatchParticipations
    for (const player of playerList) {
      await tx.matchParticipation.create({
        data: {
          matchId: createdMatch.id,
          teamId: data.participatingPlayers!.find(p => p.playerId === player.id)!.teamId,
          playerId: player.id,
        },
      });
    }

    return createdMatch;
  });

  revalidatePath("/");
  revalidatePath("/matches");
  revalidatePath("/teams");
  revalidatePath("/players");
  revalidatePath("/leaderboard");
  revalidatePath("/statistics");
  revalidatePath("/seasons");

  return match;
}

export async function updateMatch(
  id: string,
  data: {
    date: string;
    title?: string;
    location?: string;
    notes?: string;
    homeTeamId: string;
    awayTeamId: string;
    goals: GoalInput[];
    participatingPlayerIds?: string[];
    participatingPlayers?: { playerId: string; teamId: string }[];
    seasonId?: string | null;
  }
) {
  await assertWritable();
  validateMatchSquads(data);
  if (!data.homeTeamId || !data.awayTeamId) {
    throw new Error("Both teams must be selected");
  }
  if (data.homeTeamId === data.awayTeamId) {
    throw new Error("Home and Away teams must be different");
  }

  let homeScore = 0;
  let awayScore = 0;

  for (const goal of data.goals) {
    if (goal.teamId === data.homeTeamId) {
      homeScore++;
    } else if (goal.teamId === data.awayTeamId) {
      awayScore++;
    }
  }

  let winnerTeamId: string | null = null;
  if (homeScore > awayScore) {
    winnerTeamId = data.homeTeamId;
  } else if (awayScore > homeScore) {
    winnerTeamId = data.awayTeamId;
  }

  const playerSet = new Set<string>(data.participatingPlayerIds || []);
  data.goals.forEach((g) => {
    if (g.playerId) playerSet.add(g.playerId);
  });

  const playerList = await prisma.player.findMany({
    where: { id: { in: Array.from(playerSet) } },
  });

  const updatedMatch = await prisma.$transaction(async (tx) => {
    // Delete existing goals and participations
    await tx.goalEvent.deleteMany({ where: { matchId: id } });
    await tx.matchParticipation.deleteMany({ where: { matchId: id } });

    // Update match
    const match = await tx.match.update({
      where: { id },
      data: {
        title: data.title?.trim() || null,
        location: data.location?.trim() || null,
        notes: data.notes?.trim() || null,
        date: new Date(data.date),
        homeTeamId: data.homeTeamId,
        awayTeamId: data.awayTeamId,
        homeScore,
        awayScore,
        winnerTeamId,
        seasonId:
          data.seasonId !== undefined
            ? data.seasonId
              ? data.seasonId
              : null
            : undefined,
      },
    });

    // Re-create goals
    for (let i = 0; i < data.goals.length; i++) {
      const g = data.goals[i];
      await tx.goalEvent.create({
        data: {
          matchId: match.id,
          teamId: g.teamId,
          playerId: g.playerId,
          minute: g.minute?.trim() || null,
          isOwnGoal: Boolean(g.isOwnGoal),
          orderIndex: i + 1,
        },
      });
    }

    // Re-create participations
    for (const player of playerList) {
      await tx.matchParticipation.create({
        data: {
          matchId: match.id,
          teamId: data.participatingPlayers!.find(p => p.playerId === player.id)!.teamId,
          playerId: player.id,
        },
      });
    }

    return match;
  });

  revalidatePath("/");
  revalidatePath("/matches");
  revalidatePath(`/matches/${id}`);
  revalidatePath("/teams");
  revalidatePath("/players");
  revalidatePath("/leaderboard");
  revalidatePath("/statistics");
  revalidatePath("/seasons");

  return updatedMatch;
}

export async function deleteMatch(id: string) {
  await assertWritable();
  await prisma.match.delete({
    where: { id },
  });

  revalidatePath("/");
  revalidatePath("/matches");
  revalidatePath("/teams");
  revalidatePath("/players");
  revalidatePath("/leaderboard");
  revalidatePath("/statistics");
  revalidatePath("/seasons");

  return { success: true };
}



// ==========================================
// DASHBOARD & STATISTICS
// ==========================================

export async function getDashboardStats() {
  const [totalMatches, totalTeams, totalPlayers, allGoals] = await Promise.all([
    prisma.match.count(),
    prisma.team.count(),
    prisma.player.count(),
    prisma.goalEvent.count(),
  ]);

  // Latest match
  const latestMatch = await prisma.match.findFirst({
    include: {
      homeTeam: true,
      awayTeam: true,
      goals: {
        include: {
          player: true,
          team: true,
        },
        orderBy: { orderIndex: "asc" },
      },
    },
    orderBy: { date: "desc" },
  });

  // Head-to-head record for the two teams in the latest encounter
  const headToHead = {
    homeTeamWins: 0,
    awayTeamWins: 0,
    draws: 0,
    totalClashes: 0,
  };

  if (latestMatch) {
    const clashes = await prisma.match.findMany({
      where: {
        OR: [
          { homeTeamId: latestMatch.homeTeamId, awayTeamId: latestMatch.awayTeamId },
          { homeTeamId: latestMatch.awayTeamId, awayTeamId: latestMatch.homeTeamId },
        ],
      },
      select: {
        homeTeamId: true,
        awayTeamId: true,
        homeScore: true,
        awayScore: true,
      },
    });

    headToHead.totalClashes = clashes.length;

    for (const match of clashes) {
      if (match.homeScore === match.awayScore) {
        headToHead.draws += 1;
      } else {
        const winningTeamId = match.homeScore > match.awayScore
          ? match.homeTeamId
          : match.awayTeamId;

        if (winningTeamId === latestMatch.homeTeamId) {
          headToHead.homeTeamWins += 1;
        } else {
          headToHead.awayTeamWins += 1;
        }
      }
    }
  }

  // Recent 5 matches
  const recentMatches = await prisma.match.findMany({
    include: {
      homeTeam: true,
      awayTeam: true,
    },
    orderBy: { date: "desc" },
    take: 5,
  });

  // Top 5 goal scorers (excluding own goals)
  const topScorersRaw = await prisma.player.findMany({
    include: {
      team: true,
      goalsScored: {
        where: { isOwnGoal: false },
      },
      participations: true,
    },
  });

  const topScorers = topScorersRaw
    .map((p) => {
      const goals = p.goalsScored.length + (p.baseGoals || 0);
      const matches = p.participations.length + (p.baseMatchesPlayed || 0);
      return {
        id: p.id,
        name: p.name,
        teamName: p.team.name,
        teamColor: p.team.color,
        goals,
        matches,
        goalsPerMatch: matches > 0 ? Number((goals / matches).toFixed(2)) : 0,
      };
    })
    .filter((p) => p.goals > 0)
    .sort((a, b) => b.goals - a.goals || b.goalsPerMatch - a.goalsPerMatch)
    .slice(0, 5);

  // Goals chart data (Goals per match over the last 10 matches or monthly)
  const lastMatches = await prisma.match.findMany({
    include: {
      homeTeam: true,
      awayTeam: true,
    },
    orderBy: { date: "asc" },
    take: 10,
  });

  const chartData = lastMatches.map((m, idx) => ({
    name: `${m.homeTeam.shortName || m.homeTeam.name.slice(0, 3)} vs ${m.awayTeam.shortName || m.awayTeam.name.slice(0, 3)}`,
    goals: m.homeScore + m.awayScore,
    homeScore: m.homeScore,
    awayScore: m.awayScore,
    date: new Date(m.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
  }));

  return {
    totalMatches,
    totalTeams,
    totalPlayers,
    totalGoals: allGoals,
    latestMatch,
    headToHead,
    recentMatches,
    topScorers,
    chartData,
  };
}

export async function getLeaderboard() {
  const latestMatch = await prisma.match.findFirst({
    where: { status: "COMPLETED" },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    select: { id: true },
  });

  const players = await prisma.player.findMany({
    include: {
      team: true,
      goalsScored: {
        where: { isOwnGoal: false },
      },
      participations: true,
    },
  });

  const ranked = players.map((p) => {
    const baseGoals = p.baseGoals || 0;
    const baseMatches = p.baseMatchesPlayed || 0;
    const totalGoals = p.goalsScored.length + baseGoals;
    const matchesPlayed = p.participations.length + baseMatches;
    const goalsPerMatch =
      matchesPlayed > 0 ? Number((totalGoals / matchesPlayed).toFixed(2)) : 0;

    const matchCounts: Record<string, number> = {};
    for (const g of p.goalsScored) {
      matchCounts[g.matchId] = (matchCounts[g.matchId] || 0) + 1;
    }
    const hatTricks = Object.values(matchCounts).filter((c) => c >= 3).length;

    const previousGoals = p.goalsScored.filter(
      (g) => g.matchId !== latestMatch?.id
    );
    const previousParticipations = p.participations.filter(
      (participation) => participation.matchId !== latestMatch?.id
    );
    const previousTotalGoals = previousGoals.length + baseGoals;
    const previousMatchesPlayed = previousParticipations.length + baseMatches;
    const previousGoalsPerMatch =
      previousMatchesPlayed > 0
        ? Number((previousTotalGoals / previousMatchesPlayed).toFixed(2))
        : 0;

    const previousMatchCounts: Record<string, number> = {};
    for (const g of previousGoals) {
      previousMatchCounts[g.matchId] =
        (previousMatchCounts[g.matchId] || 0) + 1;
    }
    const previousHatTricks = Object.values(previousMatchCounts).filter(
      (c) => c >= 3
    ).length;

    return {
      id: p.id,
      name: p.name,
      teamId: p.teamId,
      teamName: p.team.name,
      teamColor: p.team.color,
      teamShortName: p.team.shortName || p.team.name.slice(0, 3),
      jerseyNumber: p.jerseyNumber,
      position: p.position,
      totalGoals,
      matchesPlayed,
      goalsPerMatch,
      hatTricks,
      previousTotalGoals,
      previousMatchesPlayed,
      previousGoalsPerMatch,
      previousHatTricks,
    };
  });

  ranked.sort((a, b) => {
    if (b.totalGoals !== a.totalGoals) return b.totalGoals - a.totalGoals;
    if (b.goalsPerMatch !== a.goalsPerMatch)
      return b.goalsPerMatch - a.goalsPerMatch;
    return a.matchesPlayed - b.matchesPlayed;
  });

  return ranked.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));
}

export async function getTeamStandings() {
  const teams = await prisma.team.findMany({
    include: {
      homeMatches: {
        include: { homeTeam: true, awayTeam: true },
        orderBy: { date: "desc" },
      },
      awayMatches: {
        include: { homeTeam: true, awayTeam: true },
        orderBy: { date: "desc" },
      },
    },
  });

  const standings = teams.map((team) => {
    const allMatches = [...team.homeMatches, ...team.awayMatches].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    let wins = 0;
    let draws = 0;
    let losses = 0;
    let goalsFor = 0;
    let goalsAgainst = 0;
    const form: Array<"W" | "D" | "L"> = [];

    for (const m of allMatches) {
      const isHome = m.homeTeamId === team.id;
      const teamScore = isHome ? m.homeScore : m.awayScore;
      const oppScore = isHome ? m.awayScore : m.homeScore;

      goalsFor += teamScore;
      goalsAgainst += oppScore;

      if (teamScore > oppScore) {
        wins++;
        if (form.length < 5) form.push("W");
      } else if (teamScore === oppScore) {
        draws++;
        if (form.length < 5) form.push("D");
      } else {
        losses++;
        if (form.length < 5) form.push("L");
      }
    }

    const played = allMatches.length;
    const points = wins * 3 + draws * 1;
    const goalDifference = goalsFor - goalsAgainst;
    const winRate = played > 0 ? Math.round((wins / played) * 100) : 0;

    return {
      id: team.id,
      name: team.name,
      shortName: team.shortName || team.name.slice(0, 3).toUpperCase(),
      color: team.color,
      logoUrl: team.logoUrl,
      played,
      wins,
      draws,
      losses,
      goalsFor,
      goalsAgainst,
      goalDifference,
      points,
      winRate,
      form: form.reverse(), // chronologically left to right
    };
  });

  // Standard league sorting: points desc, goal difference desc, goals for desc
  standings.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
    return a.name.localeCompare(b.name);
  });

  return standings.map((item, index) => ({
    ...item,
    rank: index + 1,
  }));
}

export async function getHeadToHead(teamAId: string, teamBId: string) {
  if (!teamAId || !teamBId || teamAId === teamBId) {
    return null;
  }

  const [teamA, teamB, matches] = await Promise.all([
    prisma.team.findUnique({ where: { id: teamAId } }),
    prisma.team.findUnique({ where: { id: teamBId } }),
    prisma.match.findMany({
      where: {
        OR: [
          { homeTeamId: teamAId, awayTeamId: teamBId },
          { homeTeamId: teamBId, awayTeamId: teamAId },
        ],
      },
      include: {
        homeTeam: true,
        awayTeam: true,
        goals: {
          include: { player: true, team: true },
          orderBy: { orderIndex: "asc" },
        },
      },
      orderBy: { date: "desc" },
    }),
  ]);

  if (!teamA || !teamB) return null;

  let teamAWins = 0;
  let teamBWins = 0;
  let draws = 0;
  let teamAGoals = 0;
  let teamBGoals = 0;

  for (const m of matches) {
    const isAHome = m.homeTeamId === teamAId;
    const aScore = isAHome ? m.homeScore : m.awayScore;
    const bScore = isAHome ? m.awayScore : m.homeScore;

    teamAGoals += aScore;
    teamBGoals += bScore;

    if (aScore > bScore) teamAWins++;
    else if (bScore > aScore) teamBWins++;
    else draws++;
  }

  return {
    teamA,
    teamB,
    matches,
    stats: {
      totalPlayed: matches.length,
      teamAWins,
      teamBWins,
      draws,
      teamAGoals,
      teamBGoals,
    },
  };
}

// ==========================================
// EXPORT & BACKUP
// ==========================================

export async function exportDatabaseJson() {
  if (process.env.APP_READ_ONLY === "true") {
    throw new Error("Database export is disabled in public view-only mode.");
  }
  const [teams, players, matches, goals, participations] = await Promise.all([
    prisma.team.findMany(),
    prisma.player.findMany(),
    prisma.match.findMany(),
    prisma.goalEvent.findMany(),
    prisma.matchParticipation.findMany(),
  ]);

  return {
    version: "1.0",
    exportedAt: new Date().toISOString(),
    appName: "Football Hub",
    data: {
      teams,
      players,
      matches,
      goals,
      participations,
    },
  };
}

export async function importDatabaseJson(backupData: any) {
  await assertWritable();
  if (!backupData || !backupData.data || !Array.isArray(backupData.data.teams)) {
    throw new Error("Invalid backup JSON format");
  }

  const { teams, players, matches, goals, participations } = backupData.data;

  await prisma.$transaction(async (tx) => {
    // Clean old
    await tx.goalEvent.deleteMany({});
    await tx.matchParticipation.deleteMany({});
    await tx.match.deleteMany({});
    await tx.player.deleteMany({});
    await tx.team.deleteMany({});

    // Import teams
    for (const t of teams) {
      await tx.team.create({
        data: {
          id: t.id,
          name: t.name,
          shortName: t.shortName,
          color: t.color || "#24A66C",
          logoUrl: t.logoUrl,
          createdAt: t.createdAt ? new Date(t.createdAt) : new Date(),
          updatedAt: t.updatedAt ? new Date(t.updatedAt) : new Date(),
        },
      });
    }

    // Import players
    for (const p of players) {
      await tx.player.create({
        data: {
          id: p.id,
          name: p.name,
          jerseyNumber: p.jerseyNumber,
          position: p.position,
          teamId: p.teamId,
          createdAt: p.createdAt ? new Date(p.createdAt) : new Date(),
          updatedAt: p.updatedAt ? new Date(p.updatedAt) : new Date(),
        },
      });
    }

    // Import matches
    for (const m of matches) {
      await tx.match.create({
        data: {
          id: m.id,
          title: m.title,
          location: m.location,
          notes: m.notes,
          date: new Date(m.date),
          status: m.status || "COMPLETED",
          homeTeamId: m.homeTeamId,
          awayTeamId: m.awayTeamId,
          homeScore: m.homeScore,
          awayScore: m.awayScore,
          winnerTeamId: m.winnerTeamId,
          createdAt: m.createdAt ? new Date(m.createdAt) : new Date(),
          updatedAt: m.updatedAt ? new Date(m.updatedAt) : new Date(),
        },
      });
    }

    // Import goals
    for (const g of goals) {
      await tx.goalEvent.create({
        data: {
          id: g.id,
          matchId: g.matchId,
          teamId: g.teamId,
          playerId: g.playerId,
          minute: g.minute,
          isOwnGoal: Boolean(g.isOwnGoal),
          orderIndex: g.orderIndex || 0,
          createdAt: g.createdAt ? new Date(g.createdAt) : new Date(),
        },
      });
    }

    // Import participations
    for (const part of participations || []) {
      await tx.matchParticipation.create({
        data: {
          id: part.id,
          matchId: part.matchId,
          teamId: part.teamId,
          playerId: part.playerId,
          createdAt: part.createdAt ? new Date(part.createdAt) : new Date(),
        },
      });
    }
  });

  revalidatePath("/");
  revalidatePath("/teams");
  revalidatePath("/players");
  revalidatePath("/matches");
  revalidatePath("/leaderboard");
  revalidatePath("/statistics");
  revalidatePath("/seasons");

  return { success: true, count: matches.length };
}

export async function resetDatabase() {
  await assertWritable();
  await prisma.$transaction(async (tx) => {
    await tx.goalEvent.deleteMany({});
    await tx.matchParticipation.deleteMany({});
    await tx.match.deleteMany({});
    await tx.player.deleteMany({});
    await tx.team.deleteMany({});
  });

  revalidatePath("/");
  revalidatePath("/teams");
  revalidatePath("/players");
  revalidatePath("/matches");
  revalidatePath("/leaderboard");
  revalidatePath("/statistics");
  revalidatePath("/seasons");

  return { success: true };
}

// ==========================================
// SEASONS
// ==========================================

export async function getSeasons() {
  const seasons = await prisma.season.findMany({
    include: {
      _count: {
        select: { matches: true },
      },
      matches: {
        select: {
          id: true,
          status: true,
          homeScore: true,
          awayScore: true,
        },
      },
    },
    orderBy: { startDate: "desc" },
  });

  return seasons.map((season) => {
    const status = getSeasonStatus(season.startDate, season.endDate);
    const completedMatches = season.matches.filter(
      (m) => m.status === "COMPLETED" || !m.status
    ).length;
    const totalGoals = season.matches
      .filter((m) => m.status === "COMPLETED" || !m.status)
      .reduce((sum, m) => sum + m.homeScore + m.awayScore, 0);

    return {
      id: season.id,
      name: season.name,
      startDate: season.startDate,
      endDate: season.endDate,
      status,
      totalMatches: season._count.matches,
      completedMatches,
      totalGoals,
      createdAt: season.createdAt,
      updatedAt: season.updatedAt,
    };
  });
}

export async function getSeason(id: string) {
  const season = await prisma.season.findUnique({
    where: { id },
    include: {
      matches: {
        include: {
          homeTeam: true,
          awayTeam: true,
          goals: {
            include: { player: true, team: true },
          },
        },
        orderBy: { date: "desc" },
      },
    },
  });

  if (!season) return null;

  return {
    ...season,
    status: getSeasonStatus(season.startDate, season.endDate),
  };
}

export async function getSeasonDashboard(id: string) {
  const season = await prisma.season.findUnique({
    where: { id },
    include: {
      matches: {
        include: {
          homeTeam: true,
          awayTeam: true,
          goals: {
            include: { player: true, team: true },
            orderBy: { orderIndex: "asc" },
          },
          participations: {
            include: { player: true, team: true },
          },
        },
        orderBy: { date: "desc" },
      },
    },
  });

  if (!season) return null;

  const status = getSeasonStatus(season.startDate, season.endDate);
  const totalMatches = season.matches.length;
  const completedMatchesList = season.matches.filter(
    (m) => m.status === "COMPLETED" || !m.status
  );
  const completedMatches = completedMatchesList.length;
  const scheduledMatches = season.matches.filter(
    (m) => m.status === "SCHEDULED"
  ).length;

  const totalGoals = completedMatchesList.reduce(
    (sum, m) => sum + m.homeScore + m.awayScore,
    0
  );
  const avgGoalsPerMatch =
    completedMatches > 0
      ? Number((totalGoals / completedMatches).toFixed(2))
      : 0;

  // ------------------------------------------
  // STANDINGS (Completed matches only)
  // ------------------------------------------
  const teamMap = new Map<
    string,
    {
      id: string;
      name: string;
      shortName: string;
      color: string;
      logoUrl: string | null;
      played: number;
      wins: number;
      draws: number;
      losses: number;
      goalsFor: number;
      goalsAgainst: number;
      goalDifference: number;
      points: number;
      winRate: number;
    }
  >();

  for (const m of season.matches) {
    if (!teamMap.has(m.homeTeam.id)) {
      teamMap.set(m.homeTeam.id, {
        id: m.homeTeam.id,
        name: m.homeTeam.name,
        shortName: m.homeTeam.shortName || m.homeTeam.name.slice(0, 3).toUpperCase(),
        color: m.homeTeam.color,
        logoUrl: m.homeTeam.logoUrl,
        played: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        goalDifference: 0,
        points: 0,
        winRate: 0,
      });
    }
    if (!teamMap.has(m.awayTeam.id)) {
      teamMap.set(m.awayTeam.id, {
        id: m.awayTeam.id,
        name: m.awayTeam.name,
        shortName: m.awayTeam.shortName || m.awayTeam.name.slice(0, 3).toUpperCase(),
        color: m.awayTeam.color,
        logoUrl: m.awayTeam.logoUrl,
        played: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        goalDifference: 0,
        points: 0,
        winRate: 0,
      });
    }
  }

  for (const m of completedMatchesList) {
    const home = teamMap.get(m.homeTeamId);
    const away = teamMap.get(m.awayTeamId);
    if (!home || !away) continue;

    home.played += 1;
    away.played += 1;
    home.goalsFor += m.homeScore;
    home.goalsAgainst += m.awayScore;
    away.goalsFor += m.awayScore;
    away.goalsAgainst += m.homeScore;

    if (m.homeScore > m.awayScore) {
      home.wins += 1;
      home.points += 3;
      away.losses += 1;
    } else if (m.homeScore < m.awayScore) {
      away.wins += 1;
      away.points += 3;
      home.losses += 1;
    } else {
      home.draws += 1;
      home.points += 1;
      away.draws += 1;
      away.points += 1;
    }
  }

  const standings = Array.from(teamMap.values()).map((t) => {
    t.goalDifference = t.goalsFor - t.goalsAgainst;
    t.winRate = t.played > 0 ? Math.round((t.wins / t.played) * 100) : 0;
    return t;
  });

  standings.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
    return a.name.localeCompare(b.name);
  });

  const rankedStandings = standings.map((item, index) => ({
    ...item,
    rank: index + 1,
  }));

  // ------------------------------------------
  // PLAYER LEADERBOARD (Completed matches only)
  // ------------------------------------------
  const playerStatsMap = new Map<
    string,
    {
      id: string;
      name: string;
      jerseyNumber: number | null;
      position: string | null;
      teamId: string;
      teamName: string;
      teamColor: string;
      matchesPlayed: number;
      goals: number;
      hatTricks: number;
    }
  >();

  for (const m of completedMatchesList) {
    // Track appearances via participations
    for (const part of m.participations) {
      if (!playerStatsMap.has(part.playerId)) {
        playerStatsMap.set(part.playerId, {
          id: part.player.id,
          name: part.player.name,
          jerseyNumber: part.player.jerseyNumber,
          position: part.player.position,
          teamId: part.team.id,
          teamName: part.team.name,
          teamColor: part.team.color,
          matchesPlayed: 0,
          goals: 0,
          hatTricks: 0,
        });
      }
      playerStatsMap.get(part.playerId)!.matchesPlayed += 1;
    }

    // Goal count and hat-trick evaluation (exclude own goals)
    const matchGoalsByPlayer = new Map<string, number>();
    for (const g of m.goals) {
      if (g.isOwnGoal) continue;
      matchGoalsByPlayer.set(g.playerId, (matchGoalsByPlayer.get(g.playerId) || 0) + 1);
    }

    Array.from(matchGoalsByPlayer.entries()).forEach(([playerId, count]) => {
      if (!playerStatsMap.has(playerId)) {
        const goalEvent = m.goals.find((g) => g.playerId === playerId);
        if (goalEvent?.player) {
          playerStatsMap.set(playerId, {
            id: goalEvent.player.id,
            name: goalEvent.player.name,
            jerseyNumber: goalEvent.player.jerseyNumber,
            position: goalEvent.player.position,
            teamId: goalEvent.team.id,
            teamName: goalEvent.team.name,
            teamColor: goalEvent.team.color,
            matchesPlayed: 1,
            goals: 0,
            hatTricks: 0,
          });
        }
      }
      const playerStat = playerStatsMap.get(playerId);
      if (playerStat) {
        playerStat.goals += count;
        if (count >= 3) {
          playerStat.hatTricks += 1;
        }
      }
    });
  }

  const playerLeaderboard = Array.from(playerStatsMap.values()).map((p) => {
    const goalsPerMatch =
      p.matchesPlayed > 0 ? Number((p.goals / p.matchesPlayed).toFixed(2)) : 0;
    const rawRating =
      6.0 +
      p.goals * 0.7 +
      (p.matchesPlayed > 0 ? (p.goals / p.matchesPlayed) * 0.5 : 0) +
      p.hatTricks * 0.4;
    const rating = Number(Math.min(10.0, Math.max(6.0, rawRating)).toFixed(1));

    return {
      ...p,
      goalsPerMatch,
      rating,
    };
  });

  playerLeaderboard.sort((a, b) => {
    if (b.goals !== a.goals) return b.goals - a.goals;
    if (b.goalsPerMatch !== a.goalsPerMatch) return b.goalsPerMatch - a.goalsPerMatch;
    if (b.matchesPlayed !== a.matchesPlayed) return b.matchesPlayed - a.matchesPlayed;
    return a.name.localeCompare(b.name);
  });

  const rankedLeaderboard = playerLeaderboard.map((item, index) => ({
    ...item,
    rank: index + 1,
  }));

  // ------------------------------------------
  // AWARDS & RECORDS
  // ------------------------------------------
  const goldenBoot = [...rankedLeaderboard]
    .filter((p) => p.goals > 0)
    .sort((a, b) => b.goals - a.goals)[0] || null;

  const mostAppearances = [...rankedLeaderboard]
    .filter((p) => p.matchesPlayed > 0)
    .sort((a, b) => b.matchesPlayed - a.matchesPlayed)[0] || null;

  const bestGpm = [...rankedLeaderboard]
    .filter((p) => p.matchesPlayed > 0 && p.goals > 0)
    .sort((a, b) => b.goalsPerMatch - a.goalsPerMatch)[0] || null;

  const mostHatTricks = [...rankedLeaderboard]
    .filter((p) => p.hatTricks > 0)
    .sort((a, b) => b.hatTricks - a.hatTricks)[0] || null;

  let highestScoringMatch: any = null;
  let biggestMarginMatch: any = null;
  let maxTotalGoals = -1;
  let maxMargin = -1;

  for (const m of completedMatchesList) {
    const matchGoals = m.homeScore + m.awayScore;
    const margin = Math.abs(m.homeScore - m.awayScore);

    if (matchGoals > maxTotalGoals) {
      maxTotalGoals = matchGoals;
      highestScoringMatch = m;
    }
    if (margin > maxMargin) {
      maxMargin = margin;
      biggestMarginMatch = m;
    }
  }

  return {
    season: {
      id: season.id,
      name: season.name,
      startDate: season.startDate,
      endDate: season.endDate,
      status,
    },
    overview: {
      totalMatches,
      completedMatches,
      scheduledMatches,
      totalGoals,
      avgGoalsPerMatch,
    },
    standings: rankedStandings,
    leaderboard: rankedLeaderboard,
    awards: {
      goldenBoot,
      mostAppearances,
      bestGpm,
      mostHatTricks,
    },
    records: {
      highestScoringMatch,
      biggestMarginMatch,
    },
    matches: season.matches,
  };
}

export async function createSeason(data: {
  name: string;
  startDate: string;
  endDate?: string;
}) {
  await assertWritable();
  const name = data.name?.trim();
  if (!name) {
    throw new Error("Season name is required.");
  }
  if (!data.startDate) {
    throw new Error("Start date is required.");
  }

  const calculatedEndDate =
    data.endDate?.trim() || calculateSeasonEndDate(data.startDate);

  if (!calculatedEndDate) {
    throw new Error("Could not determine season end date.");
  }

  const start = new Date(data.startDate);
  const end = new Date(calculatedEndDate);

  if (end.getTime() <= start.getTime()) {
    throw new Error("End date must be after start date.");
  }

  // Prevent duplicate season names
  const existingByName = await prisma.season.findFirst({
    where: { name: { equals: name } },
  });
  if (existingByName) {
    throw new Error(`A season named "${name}" already exists.`);
  }

  // Prevent overlapping seasons
  const allSeasons = await prisma.season.findMany();
  for (const s of allSeasons) {
    const sStart = new Date(s.startDate).getTime();
    const sEnd = new Date(s.endDate).getTime();
    if (start.getTime() <= sEnd && end.getTime() >= sStart) {
      throw new Error(
        `Season dates overlap with existing season "${s.name}" (${formatDate(
          s.startDate
        )} to ${formatDate(s.endDate)}).`
      );
    }
  }

  const season = await prisma.season.create({
    data: {
      name,
      startDate: start,
      endDate: end,
    },
  });

  revalidatePath("/seasons");
  return season;
}

export async function updateSeason(
  id: string,
  data: {
    name: string;
    startDate: string;
    endDate?: string;
  }
) {
  await assertWritable();
  const name = data.name?.trim();
  if (!name) {
    throw new Error("Season name is required.");
  }
  if (!data.startDate) {
    throw new Error("Start date is required.");
  }

  const calculatedEndDate =
    data.endDate?.trim() || calculateSeasonEndDate(data.startDate);

  if (!calculatedEndDate) {
    throw new Error("Could not determine season end date.");
  }

  const start = new Date(data.startDate);
  const end = new Date(calculatedEndDate);

  if (end.getTime() <= start.getTime()) {
    throw new Error("End date must be after start date.");
  }

  // Prevent duplicate names excluding this season
  const existingByName = await prisma.season.findFirst({
    where: {
      name: { equals: name },
      id: { not: id },
    },
  });
  if (existingByName) {
    throw new Error(`A season named "${name}" already exists.`);
  }

  // Prevent overlapping seasons excluding this season
  const otherSeasons = await prisma.season.findMany({
    where: { id: { not: id } },
  });
  for (const s of otherSeasons) {
    const sStart = new Date(s.startDate).getTime();
    const sEnd = new Date(s.endDate).getTime();
    if (start.getTime() <= sEnd && end.getTime() >= sStart) {
      throw new Error(
        `Season dates overlap with existing season "${s.name}" (${formatDate(
          s.startDate
        )} to ${formatDate(s.endDate)}).`
      );
    }
  }

  const updatedSeason = await prisma.season.update({
    where: { id },
    data: {
      name,
      startDate: start,
      endDate: end,
    },
  });

  revalidatePath("/seasons");
  revalidatePath(`/seasons/${id}`);
  return updatedSeason;
}

export async function deleteSeason(id: string) {
  await assertWritable();
  // Preserve matches by explicitly detaching them from the season
  await prisma.match.updateMany({
    where: { seasonId: id },
    data: { seasonId: null },
  });

  await prisma.season.delete({
    where: { id },
  });

  revalidatePath("/seasons");
  revalidatePath("/matches");
  return { success: true };
}

export async function assignMatchesToSeason(
  seasonId: string,
  matchIds: string[]
) {
  await assertWritable();
  if (!matchIds || matchIds.length === 0) {
    return { count: 0 };
  }

  const result = await prisma.match.updateMany({
    where: { id: { in: matchIds } },
    data: { seasonId },
  });

  revalidatePath("/seasons");
  revalidatePath(`/seasons/${seasonId}`);
  revalidatePath("/matches");
  return { count: result.count };
}

export async function removeMatchFromSeason(matchId: string) {
  await assertWritable();
  const match = await prisma.match.findUnique({
    where: { id: matchId },
  });

  if (!match) return { success: false };

  await prisma.match.update({
    where: { id: matchId },
    data: { seasonId: null },
  });

  revalidatePath("/seasons");
  if (match.seasonId) {
    revalidatePath(`/seasons/${match.seasonId}`);
  }
  revalidatePath("/matches");
  return { success: true };
}

export async function getUnassignedMatches() {
  return await prisma.match.findMany({
    where: { seasonId: null },
    include: {
      homeTeam: true,
      awayTeam: true,
      goals: true,
    },
    orderBy: { date: "desc" },
  });
}



export async function getAnalyticsData() {
  const [matches, players, teams, seasons] = await Promise.all([
    prisma.match.findMany({
      include: {
        homeTeam: {
          select: {
            id: true,
            name: true,
            shortName: true,
            color: true,
            logoUrl: true,
          },
        },
        awayTeam: {
          select: {
            id: true,
            name: true,
            shortName: true,
            color: true,
            logoUrl: true,
          },
        },
        goals: {
          select: {
            id: true,
            teamId: true,
            playerId: true,
            minute: true,
            isOwnGoal: true,
            orderIndex: true,
            player: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: { orderIndex: "asc" },
        },
        participations: {
          select: {
            id: true,
            teamId: true,
            playerId: true,
            player: {
              select: {
                id: true,
                name: true,
                jerseyNumber: true,
                position: true,
              },
            },
          },
        },
        season: {
          select: {
            id: true,
            name: true,
            startDate: true,
            endDate: true,
          },
        },
      },
      orderBy: { date: "asc" },
    }),
    prisma.player.findMany({
      include: {
        team: {
          select: {
            id: true,
            name: true,
            shortName: true,
            color: true,
          },
        },
      },
      orderBy: { name: "asc" },
    }),
    prisma.team.findMany({
      select: {
        id: true,
        name: true,
        shortName: true,
        color: true,
        logoUrl: true,
      },
      orderBy: { name: "asc" },
    }),
    prisma.season.findMany({
      orderBy: { startDate: "desc" },
    }),
  ]);

  return {
    matches: matches.map((m) => ({
      ...m,
      date: m.date.toISOString(),
      createdAt: m.createdAt.toISOString(),
      updatedAt: m.updatedAt.toISOString(),
      season: m.season
        ? {
            ...m.season,
            startDate: m.season.startDate.toISOString(),
            endDate: m.season.endDate.toISOString(),
          }
        : null,
    })),
    players: players.map((p) => ({
      ...p,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    })),
    teams,
    seasons: seasons.map((s) => ({
      ...s,
      startDate: s.startDate.toISOString(),
      endDate: s.endDate.toISOString(),
      createdAt: s.createdAt.toISOString(),
      updatedAt: s.updatedAt.toISOString(),
    })),
  };
}

// ==========================================

// ==========================================
// DEDICATED TEAM PERFORMANCE DASHBOARDS
// ==========================================

export async function getDedicatedTeamDashboard(slug: DedicatedTeamSlug) {
  const config = DEDICATED_TEAMS[slug];
  if (!config) return null;

  const rosterIds = config.roster.map((r) => r.playerId);

  const [team, matches, rosterPlayers] = await Promise.all([
    prisma.team.findUnique({
      where: { id: config.teamId },
    }),
    prisma.match.findMany({
      where: {
        OR: [{ homeTeamId: config.teamId }, { awayTeamId: config.teamId }],
      },
      include: {
        homeTeam: true,
        awayTeam: true,
        goals: {
          where: {
            playerId: { in: rosterIds },
          },
          orderBy: { orderIndex: "asc" },
        },
        participations: {
          where: {
            playerId: { in: rosterIds },
          },
        },
        season: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    }),
    prisma.player.findMany({
      where: {
        id: { in: rosterIds },
      },
    }),
  ]);

  if (!team) return null;

  const completedMatches = matches.filter(
    (m) => m.status === "COMPLETED" || !m.status
  );
  const scheduledMatchesCount = matches.length - completedMatches.length;

  let wins = 0;
  let draws = 0;
  let losses = 0;
  let goalsScored = 0;
  let goalsConceded = 0;

  for (const m of completedMatches) {
    const isHome = m.homeTeamId === config.teamId;
    const teamScore = isHome ? m.homeScore : m.awayScore;
    const oppScore = isHome ? m.awayScore : m.homeScore;

    goalsScored += teamScore;
    goalsConceded += oppScore;

    if (teamScore > oppScore) wins += 1;
    else if (teamScore < oppScore) losses += 1;
    else draws += 1;
  }

  const totalMatchesPlayed = completedMatches.length;
  const winRatio =
    totalMatchesPlayed > 0
      ? Number(((wins / totalMatchesPlayed) * 100).toFixed(1))
      : 0;

  const playerRecordMap = new Map(rosterPlayers.map((p) => [p.id, p]));

  const playerStats = config.roster.map((member) => {
    const dbPlayer = playerRecordMap.get(member.playerId);

    let matchesFromRecords = 0;
    let goalsFromRecords = 0;
    let hatTricks = 0;
    let pWins = 0;
    let pDraws = 0;
    let pLosses = 0;

    let highestScoringMatch: {
      matchId: string;
      date: string;
      opponentName: string;
      opponentShortName: string;
      teamScore: number;
      opponentScore: number;
      goals: number;
    } | null = null;

    for (const m of completedMatches) {
      const participation = m.participations.find(
        (p) => p.playerId === member.playerId
      );
      const validTeamGoals = m.goals.filter(
        (g) =>
          g.playerId === member.playerId &&
          g.teamId === config.teamId &&
          !g.isOwnGoal
      );

      const playedForThisTeam =
        participation !== undefined
          ? participation.teamId === config.teamId
          : validTeamGoals.length > 0;

      if (!playedForThisTeam) continue;

      matchesFromRecords += 1;

      const isHome = m.homeTeamId === config.teamId;
      const teamScore = isHome ? m.homeScore : m.awayScore;
      const opponentScore = isHome ? m.awayScore : m.homeScore;
      const opponentTeam = isHome ? m.awayTeam : m.homeTeam;

      if (teamScore > opponentScore) pWins += 1;
      else if (teamScore < opponentScore) pLosses += 1;
      else pDraws += 1;

      const goalsInMatch = validTeamGoals.length;
      goalsFromRecords += goalsInMatch;

      if (goalsInMatch >= 3) {
        hatTricks += 1;
      }

      if (
        goalsInMatch > 0 &&
        (!highestScoringMatch || goalsInMatch > highestScoringMatch.goals)
      ) {
        highestScoringMatch = {
          matchId: m.id,
          date: m.date.toISOString(),
          opponentName: opponentTeam.name,
          opponentShortName:
            opponentTeam.shortName || opponentTeam.name.slice(0, 3).toUpperCase(),
          teamScore,
          opponentScore,
          goals: goalsInMatch,
        };
      }
    }

    const appliesHistoricalBase = dbPlayer?.teamId === config.teamId;
    const baseGoals = appliesHistoricalBase ? dbPlayer?.baseGoals || 0 : 0;
    const baseMatches = appliesHistoricalBase
      ? dbPlayer?.baseMatchesPlayed || 0
      : 0;

    const matchesPlayed = matchesFromRecords + baseMatches;
    const totalGoals = goalsFromRecords + baseGoals;
    const goalsPerMatch =
      matchesPlayed > 0
        ? Number((totalGoals / matchesPlayed).toFixed(2))
        : 0;
    const winRate =
      matchesFromRecords > 0
        ? Number(((pWins / matchesFromRecords) * 100).toFixed(1))
        : 0;

    return {
      id: member.playerId,
      name: member.displayName,
      dbName: dbPlayer?.name || member.displayName,
      jerseyNumber: dbPlayer?.jerseyNumber ?? null,
      position: member.roleLabel || dbPlayer?.position || null,
      roleLabel: member.roleLabel || null,
      matchesPlayed,
      matchesFromRecords,
      goalsScored: totalGoals,
      goalsFromRecords,
      goalsPerMatch,
      hatTricks,
      wins: pWins,
      draws: pDraws,
      losses: pLosses,
      winRate,
      highestScoringMatch,
      hasHistoricalBase: baseGoals > 0 || baseMatches > 0,
    };
  });

  const sortedPlayers = [...playerStats].sort((a, b) => {
    if (b.goalsScored !== a.goalsScored) return b.goalsScored - a.goalsScored;
    if (b.hatTricks !== a.hatTricks) return b.hatTricks - a.hatTricks;
    if (b.goalsPerMatch !== a.goalsPerMatch)
      return b.goalsPerMatch - a.goalsPerMatch;
    return a.matchesPlayed - b.matchesPlayed;
  });

  const maxGoals = Math.max(0, ...sortedPlayers.map((p) => p.goalsScored));
  const highestScorers =
    maxGoals > 0
      ? sortedPlayers.filter((p) => p.goalsScored === maxGoals)
      : [];

  const maxHatTricks = Math.max(0, ...sortedPlayers.map((p) => p.hatTricks));
  const hatTrickKings =
    maxHatTricks > 0
      ? sortedPlayers.filter((p) => p.hatTricks === maxHatTricks)
      : [];

  const recentMatches = completedMatches.slice(0, 8).map((m) => {
    const isHome = m.homeTeamId === config.teamId;
    const teamScore = isHome ? m.homeScore : m.awayScore;
    const opponentScore = isHome ? m.awayScore : m.homeScore;
    const opponent = isHome ? m.awayTeam : m.homeTeam;
    const result: "W" | "D" | "L" =
      teamScore > opponentScore ? "W" : teamScore < opponentScore ? "L" : "D";

    return {
      id: m.id,
      title: m.title,
      location: m.location,
      date: m.date.toISOString(),
      seasonName: m.season?.name || null,
      teamScore,
      opponentScore,
      opponentName: opponent.name,
      opponentShortName:
        opponent.shortName || opponent.name.slice(0, 3).toUpperCase(),
      opponentColor: opponent.color,
      isHome,
      result,
    };
  });

  return {
    slug: config.slug,
    tagline: config.tagline,
    team: {
      id: team.id,
      name: team.name,
      shortName: team.shortName || team.name.slice(0, 3).toUpperCase(),
      color: team.color,
    },
    stats: {
      totalMatchesPlayed,
      scheduledMatchesCount,
      wins,
      losses,
      draws,
      goalsScored,
      goalsConceded,
      goalDifference: goalsScored - goalsConceded,
      avgGoalsScored:
        totalMatchesPlayed > 0
          ? Number((goalsScored / totalMatchesPlayed).toFixed(2))
          : 0,
      avgGoalsConceded:
        totalMatchesPlayed > 0
          ? Number((goalsConceded / totalMatchesPlayed).toFixed(2))
          : 0,
      winRatio,
    },
    highestScorers,
    hatTrickKings,
    players: sortedPlayers,
    recentMatches,
  };
}
