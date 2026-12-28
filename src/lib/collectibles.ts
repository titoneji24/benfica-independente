export type Rarity = "base" | "momento" | "lenda";
export type Collectible = { id: string; no: number; title: string; subtitle: string; rarity: Rarity; tag: string };

export const PACK_SIZE = 5;
export const OPEN_THRESHOLD = 0.7;
export function tearProgress(distance: number, width: number) {
  return width > 0 ? Math.max(0, Math.min(1, distance / width)) : 0;
}
export function canCollect(revealed: readonly boolean[], size = PACK_SIZE) {
  return revealed.length === size && revealed.every(Boolean);
}

const SQUAD: [string, number, string][] = [
  ["Anatoliy Trubin", 1, "GR"], ["Lenglet", 2, "DEF"], ["Circati", 3, "DEF"], ["Enzo Barrenechea", 5, "MED"],
  ["Bah", 6, "DEF"], ["Aursnes", 8, "MED"], ["Sudakov", 10, "AV"], ["Dodi Lukebakio", 11, "AV"],
  ["Vangelis Pavlidis", 14, "AV"], ["Barreiro", 18, "MED"], ["Andreas Schjelderup", 21, "AV"], ["Gianluca Prestianni", 25, "AV"],
  ["Dahl", 26, "DEF"], ["Rafa", 27, "AV"],
];
const MOMENTS: [string, string][] = [
  ["Bicampeões Europeus", "1961 · 1962"], ["Noite de Amesterdão", "Final de 1962"], ["Reviravolta no Dragão", "Clássico"],
  ["Tetracampeões", "2014–2017"],
];
const LEGENDS: [string, string][] = [["Eusébio", "O Pantera Negra"], ["Mário Coluna", "O Monstro Sagrado"], ["Chalana", "O Pequeno Genial"]];

export const COLLECTION: Collectible[] = [
  ...SQUAD.map(([n, num, pos], i) => ({ id: `b${i}`, no: i + 1, title: n, subtitle: `#${num}`, rarity: "base" as const, tag: pos })),
  ...MOMENTS.map(([t, s], i) => ({ id: `m${i}`, no: SQUAD.length + i + 1, title: t, subtitle: s, rarity: "momento" as const, tag: "Momento" })),
  ...LEGENDS.map(([t, s], i) => ({ id: `l${i}`, no: SQUAD.length + MOMENTS.length + i + 1, title: t, subtitle: s, rarity: "lenda" as const, tag: "Lenda" })),
];

export const RARITY_ODDS: Record<Rarity, number> = { base: 0.8, momento: 0.15, lenda: 0.05 };

/** Rarity for a roll in [0,1): <0.05 lenda, <0.20 momento, else base. */
export function rarityForRoll(roll: number): Rarity {
  if (roll < RARITY_ODDS.lenda) return "lenda";
  if (roll < RARITY_ODDS.lenda + RARITY_ODDS.momento) return "momento";
  return "base";
}

export function drawPack(rand: () => number = Math.random, size = PACK_SIZE): Collectible[] {
  return Array.from({ length: size }, () => {
    const pool = COLLECTION.filter((c) => c.rarity === rarityForRoll(rand()));
    return pool[Math.floor(rand() * pool.length)] ?? COLLECTION[0]!;
  });
}
