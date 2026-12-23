export type DedicatedTeamSlug = "wasi-xi" | "sana-xi";

export interface DedicatedRosterMember {
  playerId: string;
  displayName: string;
  roleLabel?: string;
}

export interface DedicatedTeamConfig {
  slug: DedicatedTeamSlug;
  teamId: string;
  name: string;
  tagline: string;
  roster: DedicatedRosterMember[];
}

export const DEDICATED_TEAMS: Record<DedicatedTeamSlug, DedicatedTeamConfig> = {
  "wasi-xi": {
    slug: "wasi-xi",
    teamId: "cmvidf7fr000083k473296gha",
    name: "Wasi XI",
    tagline: "Dedicated Club Performance & Squad Analytics",
    roster: [
      { playerId: "cmvidfq96000283k4j4egpa6b", displayName: "Wasi" },
      { playerId: "cmvqqb41v0003ym5vkte6s0lt", displayName: "Shaveer" },
      { playerId: "cmvidgf9o000683k4zlwjzz4h", displayName: "Adnan" },
      { playerId: "cmvidg5nb000483k4dnc6mpz2", displayName: "Lahoreee" },
      { playerId: "cmvl3nqph00013ojsu7x29k9h", displayName: "Hammad" },
      { playerId: "cmvif68v30023mnq6wcvgpac5", displayName: "Rehan" },
      { playerId: "cmvjnpgr20001lur3rm6aobdq", displayName: "Muhammad" },
      { playerId: "cmww4cgc1000111photg46gm7", displayName: "Rayyan" },
    ],
  },
  "sana-xi": {
    slug: "sana-xi",
    teamId: "cmvidhgbn000983k47euhu40c",
    name: "Sana XI",
    tagline: "Dedicated Club Performance & Squad Analytics",
    roster: [
      { playerId: "cmvidhujp000b83k4fnrk8mnm", displayName: "Sanaullah" },
      { playerId: "cmvidi6u4000d83k4a7seaspz", displayName: "Shafi" },
      { playerId: "cmwxnsciq00011t1i1xr3plce", displayName: "Saood" },
      { playerId: "cmvv9kguj0005bje8266sa1yc", displayName: "Ibrahim" },
      { playerId: "cmx694vwk0001s1aqbwcu6ehj", displayName: "Foaz" },
      { playerId: "cmvwfsg670001bnqivd5u867x", displayName: "Hanzla" },
      { playerId: "cmw5crs180001yj9the0dg3kb", displayName: "Haseeb" },
      { playerId: "cmwaphngg000174as0iyt7xml", displayName: "Hisham" },
      { playerId: "cmvidj5hm000j83k4s7ns3nt0", displayName: "Qari Sb" },
      {
        playerId: "cmx4v23st0001vepc9zx6wakg",
        displayName: "Haris",
        roleLabel: "Goalkeeper",
      },
    ],
  },
};
