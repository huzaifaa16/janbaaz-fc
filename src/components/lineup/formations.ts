import { FormationDefinition } from "./types";

export const FORMATIONS_7_A_SIDE: FormationDefinition[] = [
  {
    id: "2-3-1",
    name: "2-3-1 (Balanced)",
    category: "Balanced",
    description: "The universal 7-a-side standard. Solid 2-man defense, active 3-man midfield engine, and a lethal central target striker.",
    slots: [
      { id: "slot-gk", name: "Goalkeeper", shortRole: "GK", category: "GK", defaultX: 50, defaultY: 88 },
      { id: "slot-1", name: "Left Center-Back", shortRole: "LCB", category: "DEF", defaultX: 30, defaultY: 70 },
      { id: "slot-2", name: "Right Center-Back", shortRole: "RCB", category: "DEF", defaultX: 70, defaultY: 70 },
      { id: "slot-3", name: "Left Midfielder", shortRole: "LM", category: "MID", defaultX: 20, defaultY: 46 },
      { id: "slot-4", name: "Central Playmaker", shortRole: "CM", category: "MID", defaultX: 50, defaultY: 48 },
      { id: "slot-5", name: "Right Midfielder", shortRole: "RM", category: "MID", defaultX: 80, defaultY: 46 },
      { id: "slot-6", name: "Center Forward", shortRole: "ST", category: "FWD", defaultX: 50, defaultY: 20 },
    ],
  },
  {
    id: "3-2-1",
    name: "3-2-1 (The Tree)",
    category: "Defensive",
    description: "Compact defensive lock with a 3-man backline, twin box-to-box central midfielders, and a solo attacking focal point.",
    slots: [
      { id: "slot-gk", name: "Goalkeeper", shortRole: "GK", category: "GK", defaultX: 50, defaultY: 88 },
      { id: "slot-1", name: "Left Stopper", shortRole: "LCB", category: "DEF", defaultX: 24, defaultY: 70 },
      { id: "slot-2", name: "Central Sweeper", shortRole: "CB", category: "DEF", defaultX: 50, defaultY: 72 },
      { id: "slot-3", name: "Right Stopper", shortRole: "RCB", category: "DEF", defaultX: 76, defaultY: 70 },
      { id: "slot-4", name: "Left Center-Mid", shortRole: "LCM", category: "MID", defaultX: 35, defaultY: 45 },
      { id: "slot-5", name: "Right Center-Mid", shortRole: "RCM", category: "MID", defaultX: 65, defaultY: 45 },
      { id: "slot-6", name: "Striker", shortRole: "ST", category: "FWD", defaultX: 50, defaultY: 20 },
    ],
  },
  {
    id: "2-2-2",
    name: "2-2-2 (Box Formation)",
    category: "Balanced",
    description: "Structured geometric symmetry. Two disciplined defenders, two engine midfielders, and twin forwards for counter-press combinations.",
    slots: [
      { id: "slot-gk", name: "Goalkeeper", shortRole: "GK", category: "GK", defaultX: 50, defaultY: 88 },
      { id: "slot-1", name: "Left Defender", shortRole: "LCB", category: "DEF", defaultX: 30, defaultY: 70 },
      { id: "slot-2", name: "Right Defender", shortRole: "RCB", category: "DEF", defaultX: 70, defaultY: 70 },
      { id: "slot-3", name: "Left Central Mid", shortRole: "LCM", category: "MID", defaultX: 32, defaultY: 46 },
      { id: "slot-4", name: "Right Central Mid", shortRole: "RCM", category: "MID", defaultX: 68, defaultY: 46 },
      { id: "slot-5", name: "Left Forward", shortRole: "LF", category: "FWD", defaultX: 34, defaultY: 22 },
      { id: "slot-6", name: "Right Forward", shortRole: "RF", category: "FWD", defaultX: 66, defaultY: 22 },
    ],
  },
  {
    id: "1-3-2",
    name: "1-3-2 (Wide Attacking)",
    category: "Wide Control",
    description: "High-octane transition setup with a lone anchor defender, high-width midfield wings, and a lethal 2-man striker strike partnership.",
    slots: [
      { id: "slot-gk", name: "Goalkeeper", shortRole: "GK", category: "GK", defaultX: 50, defaultY: 88 },
      { id: "slot-1", name: "Sweeper Defender", shortRole: "CB", category: "DEF", defaultX: 50, defaultY: 72 },
      { id: "slot-2", name: "Left Wing-Mid", shortRole: "LM", category: "MID", defaultX: 20, defaultY: 46 },
      { id: "slot-3", name: "Holding Midfield", shortRole: "CM", category: "MID", defaultX: 50, defaultY: 48 },
      { id: "slot-4", name: "Right Wing-Mid", shortRole: "RM", category: "MID", defaultX: 80, defaultY: 46 },
      { id: "slot-5", name: "Left Striker", shortRole: "LF", category: "FWD", defaultX: 35, defaultY: 22 },
      { id: "slot-6", name: "Right Striker", shortRole: "RF", category: "FWD", defaultX: 65, defaultY: 22 },
    ],
  },
  {
    id: "3-1-2",
    name: "3-1-2 (Pivot Counter)",
    category: "Defensive",
    description: "Deep defensive foundation with a 3-back wall, a roaming central pivot anchor, and dual split forwards primed for sudden breakouts.",
    slots: [
      { id: "slot-gk", name: "Goalkeeper", shortRole: "GK", category: "GK", defaultX: 50, defaultY: 88 },
      { id: "slot-1", name: "Left Center-Back", shortRole: "LCB", category: "DEF", defaultX: 24, defaultY: 70 },
      { id: "slot-2", name: "Central Anchor", shortRole: "CB", category: "DEF", defaultX: 50, defaultY: 72 },
      { id: "slot-3", name: "Right Center-Back", shortRole: "RCB", category: "DEF", defaultX: 76, defaultY: 70 },
      { id: "slot-4", name: "Central Pivot", shortRole: "CDM", category: "MID", defaultX: 50, defaultY: 46 },
      { id: "slot-5", name: "Left Striker", shortRole: "LF", category: "FWD", defaultX: 35, defaultY: 22 },
      { id: "slot-6", name: "Right Striker", shortRole: "RF", category: "FWD", defaultX: 65, defaultY: 22 },
    ],
  },
  {
    id: "2-1-3",
    name: "2-1-3 (High Press Overload)",
    category: "Attacking",
    description: "Aggressive front-foot pressure. Overwhelms opposing defenses with 3 high forwards (wings + striker), supported by a central distributor.",
    slots: [
      { id: "slot-gk", name: "Goalkeeper", shortRole: "GK", category: "GK", defaultX: 50, defaultY: 88 },
      { id: "slot-1", name: "Left Defender", shortRole: "LCB", category: "DEF", defaultX: 30, defaultY: 70 },
      { id: "slot-2", name: "Right Defender", shortRole: "RCB", category: "DEF", defaultX: 70, defaultY: 70 },
      { id: "slot-3", name: "Central Distributor", shortRole: "CM", category: "MID", defaultX: 50, defaultY: 48 },
      { id: "slot-4", name: "Left Winger", shortRole: "LW", category: "FWD", defaultX: 20, defaultY: 22 },
      { id: "slot-5", name: "Target Striker", shortRole: "ST", category: "FWD", defaultX: 50, defaultY: 18 },
      { id: "slot-6", name: "Right Winger", shortRole: "RW", category: "FWD", defaultX: 80, defaultY: 22 },
    ],
  },
];

export function getFormationById(id: string): FormationDefinition {
  return FORMATIONS_7_A_SIDE.find((f) => f.id === id) || FORMATIONS_7_A_SIDE[0];
}
