"use server";

import prisma from "./prisma";
import { revalidatePath } from "next/cache";

export async function seedDemoData() {
  if (process.env.APP_READ_ONLY === "true") {
    throw new Error("This JANBAAZ FC app is view-only.");
  }
  // Wipe existing to keep demo data consistent
  await prisma.$transaction(async (tx) => {
    await tx.goalEvent.deleteMany({});
    await tx.matchParticipation.deleteMany({});
    await tx.match.deleteMany({});
    await tx.player.deleteMany({});
    await tx.team.deleteMany({});
  });

  // 1. Create Teams
  const falcons = await prisma.team.create({
    data: {
      name: "Falcons FC (Demo)",
      shortName: "FAL",
      color: "#24A66C", // Emerald
      logoUrl: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=128&auto=format&fit=crop&q=80",
    },
  });

  const united = await prisma.team.create({
    data: {
      name: "United FC (Demo)",
      shortName: "UTD",
      color: "#EF4444", // Red
      logoUrl: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=128&auto=format&fit=crop&q=80",
    },
  });

  const lightning = await prisma.team.create({
    data: {
      name: "Lightning SC (Demo)",
      shortName: "LSC",
      color: "#3B82F6", // Blue
      logoUrl: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=128&auto=format&fit=crop&q=80",
    },
  });

  const titan = await prisma.team.create({
    data: {
      name: "Titan Rovers (Demo)",
      shortName: "ROV",
      color: "#F59E0B", // Amber
      logoUrl: "https://images.unsplash.com/photo-1518091043644-c1d4457512c6?w=128&auto=format&fit=crop&q=80",
    },
  });

  // 2. Create Players for each team
  // Falcons FC
  const pAhmed = await prisma.player.create({
    data: { name: "Ahmed Al-Mansoor", teamId: falcons.id, jerseyNumber: 9, position: "FWD" },
  });
  const pAli = await prisma.player.create({
    data: { name: "Ali Raza", teamId: falcons.id, jerseyNumber: 10, position: "MID" },
  });
  const pZaid = await prisma.player.create({
    data: { name: "Zaid Khan", teamId: falcons.id, jerseyNumber: 7, position: "FWD" },
  });
  const pBilal = await prisma.player.create({
    data: { name: "Bilal Tariq", teamId: falcons.id, jerseyNumber: 4, position: "DEF" },
  });
  const pKareem = await prisma.player.create({
    data: { name: "Kareem Noor", teamId: falcons.id, jerseyNumber: 1, position: "GK" },
  });

  // United FC
  const pHamza = await prisma.player.create({
    data: { name: "Hamza Malik", teamId: united.id, jerseyNumber: 9, position: "FWD" },
  });
  const pUsman = await prisma.player.create({
    data: { name: "Usman Ghani", teamId: united.id, jerseyNumber: 8, position: "MID" },
  });
  const pSaad = await prisma.player.create({
    data: { name: "Saad Qureshi", teamId: united.id, jerseyNumber: 11, position: "FWD" },
  });
  const pFarhan = await prisma.player.create({
    data: { name: "Farhan Saeed", teamId: united.id, jerseyNumber: 5, position: "DEF" },
  });

  // Lightning SC
  const pLucas = await prisma.player.create({
    data: { name: "Lucas Silva", teamId: lightning.id, jerseyNumber: 10, position: "FWD" },
  });
  const pMateo = await prisma.player.create({
    data: { name: "Mateo Rossi", teamId: lightning.id, jerseyNumber: 7, position: "MID" },
  });
  const pNoah = await prisma.player.create({
    data: { name: "Noah Becker", teamId: lightning.id, jerseyNumber: 3, position: "DEF" },
  });

  // Titan Rovers
  const pMarcus = await prisma.player.create({
    data: { name: "Marcus Sterling", teamId: titan.id, jerseyNumber: 9, position: "FWD" },
  });
  const pLeo = await prisma.player.create({
    data: { name: "Leo Vance", teamId: titan.id, jerseyNumber: 14, position: "MID" },
  });
  const pVictor = await prisma.player.create({
    data: { name: "Victor Stone", teamId: titan.id, jerseyNumber: 6, position: "DEF" },
  });

  // 3. Create Matches
  // Match 1: Falcons FC 3 - 2 United FC (Ahmed scores a hat-trick!)
  const match1Date = new Date();
  match1Date.setDate(match1Date.getDate() - 1);

  const m1 = await prisma.match.create({
    data: {
      title: "Championship Derby (Demo)",
      location: "Emerald Arena",
      date: match1Date,
      homeTeamId: falcons.id,
      awayTeamId: united.id,
      homeScore: 3,
      awayScore: 2,
      winnerTeamId: falcons.id,
      notes: "Thrilling clash with an electric hat-trick by Ahmed!",
    },
  });

  // Goals for Match 1: Ahmed scores 3 (Hat-trick!), Hamza scores 1, Usman scores 1
  await prisma.goalEvent.createMany({
    data: [
      { matchId: m1.id, teamId: falcons.id, playerId: pAhmed.id, minute: "14", isOwnGoal: false, orderIndex: 1 },
      { matchId: m1.id, teamId: united.id, playerId: pHamza.id, minute: "29", isOwnGoal: false, orderIndex: 2 },
      { matchId: m1.id, teamId: falcons.id, playerId: pAhmed.id, minute: "45+2", isOwnGoal: false, orderIndex: 3 },
      { matchId: m1.id, teamId: united.id, playerId: pUsman.id, minute: "68", isOwnGoal: false, orderIndex: 4 },
      { matchId: m1.id, teamId: falcons.id, playerId: pAhmed.id, minute: "88", isOwnGoal: false, orderIndex: 5 },
    ],
  });

  // Participations for Match 1
  await prisma.matchParticipation.createMany({
    data: [
      { matchId: m1.id, teamId: falcons.id, playerId: pAhmed.id },
      { matchId: m1.id, teamId: falcons.id, playerId: pAli.id },
      { matchId: m1.id, teamId: falcons.id, playerId: pZaid.id },
      { matchId: m1.id, teamId: falcons.id, playerId: pBilal.id },
      { matchId: m1.id, teamId: falcons.id, playerId: pKareem.id },
      { matchId: m1.id, teamId: united.id, playerId: pHamza.id },
      { matchId: m1.id, teamId: united.id, playerId: pUsman.id },
      { matchId: m1.id, teamId: united.id, playerId: pSaad.id },
      { matchId: m1.id, teamId: united.id, playerId: pFarhan.id },
    ],
  });

  // Match 2: Lightning SC 2 - 2 Titan Rovers (Draw with an own goal!)
  const match2Date = new Date();
  match2Date.setDate(match2Date.getDate() - 3);

  const m2 = await prisma.match.create({
    data: {
      title: "Inter-City Cup Group Match (Demo)",
      location: "Metropolis Stadium",
      date: match2Date,
      homeTeamId: lightning.id,
      awayTeamId: titan.id,
      homeScore: 2,
      awayScore: 2,
      winnerTeamId: null, // Draw
      notes: "Intense tactical battle with a deflection own goal.",
    },
  });

  await prisma.goalEvent.createMany({
    data: [
      { matchId: m2.id, teamId: titan.id, playerId: pMarcus.id, minute: "22", isOwnGoal: false, orderIndex: 1 },
      { matchId: m2.id, teamId: lightning.id, playerId: pLucas.id, minute: "38", isOwnGoal: false, orderIndex: 2 },
      { matchId: m2.id, teamId: lightning.id, playerId: pVictor.id, minute: "60", isOwnGoal: true, orderIndex: 3 }, // Own goal by Victor
      { matchId: m2.id, teamId: titan.id, playerId: pMarcus.id, minute: "76", isOwnGoal: false, orderIndex: 4 },
    ],
  });

  await prisma.matchParticipation.createMany({
    data: [
      { matchId: m2.id, teamId: lightning.id, playerId: pLucas.id },
      { matchId: m2.id, teamId: lightning.id, playerId: pMateo.id },
      { matchId: m2.id, teamId: lightning.id, playerId: pNoah.id },
      { matchId: m2.id, teamId: titan.id, playerId: pMarcus.id },
      { matchId: m2.id, teamId: titan.id, playerId: pLeo.id },
      { matchId: m2.id, teamId: titan.id, playerId: pVictor.id },
    ],
  });

  // Match 3: Falcons FC 2 - 0 Lightning SC
  const match3Date = new Date();
  match3Date.setDate(match3Date.getDate() - 6);

  const m3 = await prisma.match.create({
    data: {
      title: "Super Cup Semifinal (Demo)",
      location: "Emerald Arena",
      date: match3Date,
      homeTeamId: falcons.id,
      awayTeamId: lightning.id,
      homeScore: 2,
      awayScore: 0,
      winnerTeamId: falcons.id,
      notes: "Solid defensive masterclass and clean sheet for Falcons.",
    },
  });

  await prisma.goalEvent.createMany({
    data: [
      { matchId: m3.id, teamId: falcons.id, playerId: pAli.id, minute: "34", isOwnGoal: false, orderIndex: 1 },
      { matchId: m3.id, teamId: falcons.id, playerId: pAhmed.id, minute: "90+1", isOwnGoal: false, orderIndex: 2 },
    ],
  });

  await prisma.matchParticipation.createMany({
    data: [
      { matchId: m3.id, teamId: falcons.id, playerId: pAhmed.id },
      { matchId: m3.id, teamId: falcons.id, playerId: pAli.id },
      { matchId: m3.id, teamId: falcons.id, playerId: pZaid.id },
      { matchId: m3.id, teamId: falcons.id, playerId: pBilal.id },
      { matchId: m3.id, teamId: falcons.id, playerId: pKareem.id },
      { matchId: m3.id, teamId: lightning.id, playerId: pLucas.id },
      { matchId: m3.id, teamId: lightning.id, playerId: pMateo.id },
      { matchId: m3.id, teamId: lightning.id, playerId: pNoah.id },
    ],
  });

  revalidatePath("/");
  revalidatePath("/teams");
  revalidatePath("/players");
  revalidatePath("/matches");
  revalidatePath("/leaderboard");
  revalidatePath("/statistics");

  return { success: true };
}
