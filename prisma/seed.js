const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.goalEvent.deleteMany({});
  await prisma.matchParticipation.deleteMany({});
  await prisma.match.deleteMany({});
  await prisma.player.deleteMany({});
  await prisma.team.deleteMany({});

  const falcons = await prisma.team.create({
    data: {
      name: 'Falcons FC',
      shortName: 'FAL',
      color: '#24A66C',
    },
  });

  const united = await prisma.team.create({
    data: {
      name: 'United FC',
      shortName: 'UTD',
      color: '#EF4444',
    },
  });

  const lightning = await prisma.team.create({
    data: {
      name: 'Lightning SC',
      shortName: 'LSC',
      color: '#3B82F6',
    },
  });

  const titan = await prisma.team.create({
    data: {
      name: 'Titan Rovers',
      shortName: 'ROV',
      color: '#F59E0B',
    },
  });

  const pAhmed = await prisma.player.create({
    data: { name: 'Ahmed Al-Mansoor', teamId: falcons.id, jerseyNumber: 9, position: 'FWD' },
  });
  const pAli = await prisma.player.create({
    data: { name: 'Ali Raza', teamId: falcons.id, jerseyNumber: 10, position: 'MID' },
  });
  const pZaid = await prisma.player.create({
    data: { name: 'Zaid Khan', teamId: falcons.id, jerseyNumber: 7, position: 'FWD' },
  });
  const pBilal = await prisma.player.create({
    data: { name: 'Bilal Tariq', teamId: falcons.id, jerseyNumber: 4, position: 'DEF' },
  });
  const pKareem = await prisma.player.create({
    data: { name: 'Kareem Noor', teamId: falcons.id, jerseyNumber: 1, position: 'GK' },
  });

  const pHamza = await prisma.player.create({
    data: { name: 'Hamza Malik', teamId: united.id, jerseyNumber: 9, position: 'FWD' },
  });
  const pUsman = await prisma.player.create({
    data: { name: 'Usman Ghani', teamId: united.id, jerseyNumber: 8, position: 'MID' },
  });
  const pSaad = await prisma.player.create({
    data: { name: 'Saad Qureshi', teamId: united.id, jerseyNumber: 11, position: 'FWD' },
  });
  const pFarhan = await prisma.player.create({
    data: { name: 'Farhan Saeed', teamId: united.id, jerseyNumber: 5, position: 'DEF' },
  });

  const pLucas = await prisma.player.create({
    data: { name: 'Lucas Silva', teamId: lightning.id, jerseyNumber: 10, position: 'FWD' },
  });
  const pMateo = await prisma.player.create({
    data: { name: 'Mateo Rossi', teamId: lightning.id, jerseyNumber: 7, position: 'MID' },
  });
  const pNoah = await prisma.player.create({
    data: { name: 'Noah Becker', teamId: lightning.id, jerseyNumber: 3, position: 'DEF' },
  });

  const pMarcus = await prisma.player.create({
    data: { name: 'Marcus Sterling', teamId: titan.id, jerseyNumber: 9, position: 'FWD' },
  });
  const pLeo = await prisma.player.create({
    data: { name: 'Leo Vance', teamId: titan.id, jerseyNumber: 14, position: 'MID' },
  });
  const pVictor = await prisma.player.create({
    data: { name: 'Victor Stone', teamId: titan.id, jerseyNumber: 6, position: 'DEF' },
  });

  const m1 = await prisma.match.create({
    data: {
      title: 'Championship Derby',
      location: 'Emerald Arena',
      date: new Date(Date.now() - 86400000),
      homeTeamId: falcons.id,
      awayTeamId: united.id,
      homeScore: 3,
      awayScore: 2,
      winnerTeamId: falcons.id,
      notes: 'Electric match with a hat-trick performance by Ahmed!',
    },
  });

  await prisma.goalEvent.createMany({
    data: [
      { matchId: m1.id, teamId: falcons.id, playerId: pAhmed.id, minute: '14', isOwnGoal: false, orderIndex: 1 },
      { matchId: m1.id, teamId: united.id, playerId: pHamza.id, minute: '29', isOwnGoal: false, orderIndex: 2 },
      { matchId: m1.id, teamId: falcons.id, playerId: pAhmed.id, minute: '45+2', isOwnGoal: false, orderIndex: 3 },
      { matchId: m1.id, teamId: united.id, playerId: pUsman.id, minute: '68', isOwnGoal: false, orderIndex: 4 },
      { matchId: m1.id, teamId: falcons.id, playerId: pAhmed.id, minute: '88', isOwnGoal: false, orderIndex: 5 },
    ],
  });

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

  const m2 = await prisma.match.create({
    data: {
      title: 'Inter-City Cup Group Match',
      location: 'Metropolis Stadium',
      date: new Date(Date.now() - 3 * 86400000),
      homeTeamId: lightning.id,
      awayTeamId: titan.id,
      homeScore: 2,
      awayScore: 2,
      winnerTeamId: null,
      notes: 'Tense tactical battle with an unfortunate deflection own goal.',
    },
  });

  await prisma.goalEvent.createMany({
    data: [
      { matchId: m2.id, teamId: titan.id, playerId: pMarcus.id, minute: '22', isOwnGoal: false, orderIndex: 1 },
      { matchId: m2.id, teamId: lightning.id, playerId: pLucas.id, minute: '38', isOwnGoal: false, orderIndex: 2 },
      { matchId: m2.id, teamId: lightning.id, playerId: pVictor.id, minute: '60', isOwnGoal: true, orderIndex: 3 },
      { matchId: m2.id, teamId: titan.id, playerId: pMarcus.id, minute: '76', isOwnGoal: false, orderIndex: 4 },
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

  const m3 = await prisma.match.create({
    data: {
      title: 'Super Cup Semifinal',
      location: 'Emerald Arena',
      date: new Date(Date.now() - 6 * 86400000),
      homeTeamId: falcons.id,
      awayTeamId: lightning.id,
      homeScore: 2,
      awayScore: 0,
      winnerTeamId: falcons.id,
      notes: 'Solid clean sheet victory for Falcons FC.',
    },
  });

  await prisma.goalEvent.createMany({
    data: [
      { matchId: m3.id, teamId: falcons.id, playerId: pAli.id, minute: '34', isOwnGoal: false, orderIndex: 1 },
      { matchId: m3.id, teamId: falcons.id, playerId: pAhmed.id, minute: '90+1', isOwnGoal: false, orderIndex: 2 },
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

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
