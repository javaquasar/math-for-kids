import { generateRound } from "./divisibility-generation";
import { divisors, matchesEvery, throughNextMultiple, type Divisor } from "../math/divisibility";

export const topics: readonly (readonly Divisor[])[] = [
  ...divisors.map(d => [d]), [2, 3], [3, 5], [3, 4], [4, 6], [2, 9], [5, 9], [4, 9], [2, 3, 5],
];
export const modes = ["decide", "pick", "one", "all", "add"] as const;
export type Mode = typeof modes[number];
export type Level = 1 | 2 | 3;
export const roundSize = 6;
export type Exercise = {
  id: string; ds: readonly Divisor[]; mode: Mode; prompt: string; options: number[];
  fixedEnding?: string;
};

// Keep the numerals outside the range of the assessed digit cards. Each template
// starts with a witness so that even linked slots have at least one solution.
const starts = [1203, 2418, 3727, 4361, 5674, 6847];
const layouts = [
  [0, 3, 1, 2], [2, 1, 0, 3], [1, 0, 3, 2], [3, 2, 1, 0], [1, 3, 2, 0], [0, 2, 3, 1],
];
const digitOptions = Array.from({ length: 10 }, (_, i) => i);

function mask(first: number, ds: readonly Divisor[], slots: number[]) {
  for (let n = first; n <= 9999; n++) {
    if (!matchesEvery(n, ds)) continue;
    const digits = String(n).split("");
    if (!slots.every(k => digits[k] === digits[slots[0]])) continue;
    for (const k of slots) digits[k] = "?";
    return digits.join("");
  }
  throw new Error("No completion for " + ds + " at " + slots);
}

export function exercise(ds: readonly Divisor[], mode: Mode, index: number): Exercise {
  const start = starts[index];
  if (start === undefined || !ds.length) throw new RangeError("Unknown exercise");
  const id = [ds.join("-"), mode, index].join("/");
  const seed = ds.reduce((s, d) => s + d, 0);
  const multiple = (n: number) => throughNextMultiple(n + seed, ds);
  if (mode === "decide") {
    const base = multiple(start);
    const yes = [true, false, false, true, false, true][(index + seed) % roundSize];
    const partial = ds.filter(d => !matchesEvery(d, ds));
    const offset = partial.length ? partial[index % partial.length] : 1;
    return { id, ds, mode, prompt: String(yes ? base : base + offset), options: [1, 0] };
  }
  if (mode === "pick") {
    const step = throughNextMultiple(1, ds);
    const origin = multiple(start + 180);
    const offsets = ds.filter(d => d < step);
    const offset = offsets[0] ?? 1;
    const other = offsets.at(-1) ?? step - 1;
    const candidates = [origin, origin + offset, origin + step * 2 + other, origin + step * 3];
    if (index % 3 === 1) candidates[3]++;
    if (index % 3 === 2) candidates[1] = origin + step;
    return { id, ds, mode, prompt: "", options: layouts[(index + seed) % layouts.length].map(k => candidates[k]) };
  }
  if (mode === "add") {
    const step = throughNextMultiple(1, ds);
    const gap = [1, 0, step - 1, Math.ceil(step / 2), 3, 7][index];
    const value = multiple(start + 380) - gap;
    return { id, ds, mode, prompt: String(value), options: [] };
  }
  const slots = mode === "one" ? [3] : [[3], [2], [0], [1, 3], [0, 1], [2, 3]][index];
  return { id, ds, mode, prompt: mask(start + (mode === "one" ? 570 : 780) + seed, ds, slots),
    options: digitOptions };
}


export function generateExercise(ds: readonly Divisor[], mode: Mode, index: number, level: Level, seed: number, generator: 2 | 3 = 2): Exercise {
  if (!topics.some(topic => topic.length === ds.length && topic.every((divisor, i) => divisor === ds[i])) ||
    !modes.includes(mode) || !Number.isInteger(index) || index < 0 || index >= roundSize ||
    ![1, 2, 3].includes(level) || !Number.isSafeInteger(seed) || seed < 1 || seed > 2147483647) {
    throw new RangeError("Unknown seeded divisibility exercise");
  }
  const id = ["v" + generator, ds.join("-"), mode, level, seed, index].join("/");
  const task = generateRound(ds, mode, level, seed, roundSize, generator === 3 ? "practice" : "original")[index];
  const reflect = generator === 3 && level === 1 && ds.length === 1 && [2, 5, 10].includes(ds[0])
    && (mode === "one" || mode === "all") && !task.prompt.endsWith("?");
  return { id, ds, mode, ...task, ...(reflect && { fixedEnding: task.prompt.slice(-1) }) };
}
