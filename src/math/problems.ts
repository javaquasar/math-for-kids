import { frame, type Rectangle } from "./arrays.ts";
import { completeSharing, type Arrangement } from "./sharing.ts";

export function splitSeedPacks(packs: readonly [number, number], pots: number): Arrangement {
  if (!packs.every(value => Number.isSafeInteger(value) && value > 0)) {
    throw new Error("Seed packs must contain a positive whole number of seeds");
  }
  const total = packs[0] + packs[1];
  return completeSharing({ total, plates: pots, each: 0, outside: total });
}

export function finishSeedRound(pots: number, each: number, loose: number): Arrangement {
  const total = pots * each + loose;
  const final = completeSharing({ total, plates: pots, each, outside: loose });
  if (final.each !== each + 1) throw new Error("This problem requires exactly one more full round");
  return final;
}

export function tray(supply: number, rows: number, columns: number): Rectangle {
  return frame(supply, rows, columns);
}
