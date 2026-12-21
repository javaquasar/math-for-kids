import { groupFacts } from "../math/divisibility-groups";
import { roundSize } from "./divisibility";

export type GroupExercise = { id: string; total: number; size: number };
type Case = Omit<GroupExercise, "id">;
type Draw = (size: number) => number;
type Kind = "exact" | "short" | "extra" | "interior" | "any";

function drawFor(seed: number): Draw {
  let state = Math.imul(seed ^ 0x6a2f9141, 16777619) >>> 0;
  return size => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor(state / 0x100000000 * size);
  };
}

function shuffled(kinds: readonly Kind[], draw: Draw) {
  const result = [...kinds];
  for (let index = result.length - 1; index > 0; index--) {
    const partner = draw(index + 1);
    [result[index], result[partner]] = [result[partner], result[index]];
  }
  return result;
}

function looseCount(kind: Kind, size: number, draw: Draw) {
  switch (kind) {
    case "exact": return 0;
    case "extra": return 1;
    case "short": return size - 1;
    case "interior": return size > 3 ? 2 + draw(size - 3) : 1 + draw(2);
    case "any": return draw(size);
  }
}

function makeRound(seed: number): Case[] {
  const draw = drawFor(seed);
  const starter: Case[] = seed === 1 ? [{ total: 50, size: 6 }, { total: 48, size: 6 }] : [];
  const sizes = [3 + draw(4), 3 + draw(4), 7 + draw(3), 7 + draw(3), 10 + draw(3), 10 + draw(3)];
  sizes[draw(2)] = 6;
  const kinds = starter.length
    ? shuffled(["short", "extra", "interior", "any"], draw)
    : shuffled(["exact", "short", "extra", "interior", "interior", "any"], draw);
  // Both starter totals are in the odd-seed lane. The next round uses a disjoint lane.
  const first = seed % 2 === 0 ? 65 : 40;
  const totals = Array.from({ length: 25 }, (_, offset) => first + offset);
  const cases = [...starter];
  for (const kind of kinds) {
    const size = sizes[cases.length];
    const loose = looseCount(kind, size, draw);
    const options = totals.filter(total => groupFacts(total, size).loose === loose &&
      !cases.some(item => item.total === total && item.size === size));
    if (!options.length) throw new Error("No unused group arrangement in the selected range");
    cases.push({ total: options[draw(options.length)], size });
  }
  return cases;
}

export function groupExercise(seed: number, index: number): GroupExercise {
  if (!Number.isSafeInteger(seed) || seed < 1 || seed > 2147483647 || !Number.isInteger(index) || index < 0 || index >= roundSize) {
    throw new RangeError("Unknown group exercise");
  }
  return { id: ["groups", "v1", seed, index].join("/"), ...makeRound(seed)[index] };
}
