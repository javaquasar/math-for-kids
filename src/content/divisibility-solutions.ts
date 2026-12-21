import { throughNextMultiple, type Divisor } from "../math/divisibility";
import { roundSize } from "./divisibility";

export type SolutionExercise = { id: string; low: number; high: number; digit: number; divisors: readonly Divisor[] };
type Case = Omit<SolutionExercise, "id">;
type Kind = "zero" | "one" | "many";
type Draw = (size: number) => number;
const starter = [
  { low: 1300, high: 1460, digit: 4, divisors: [3, 4] },
  { low: 1345, high: 1403, digit: 4, divisors: [3, 4] },
] as const satisfies readonly Case[];

const twoTests: readonly (readonly Divisor[])[] = [
  [3, 4], [4, 6], [3, 8], [4, 9], [3, 7], [2, 11], [5, 9], [3, 25],
  [3, 5], [2, 3], [7, 10], [3, 50], [2, 9], [4, 7], [3, 100], [8, 11], [5, 12], [8, 15], [7, 20],
];
const threeTests: readonly (readonly Divisor[])[] = [
  [2, 3, 5], [3, 4, 5], [3, 5, 8], [4, 5, 7], [3, 4, 7], [2, 5, 11],
  [2, 3, 11], [2, 5, 9], [3, 4, 25], [3, 4, 11], [3, 8, 11], [4, 7, 9], [5, 9, 12], [2, 3, 4], [3, 4, 8],
];

// The joint matches in an ending-first list are a fixed number of ten-unit steps apart.
function stride(divisors: readonly Divisor[]) {
  return throughNextMultiple(1, [10, ...divisors]) / 10;
}
function recipe(divisors: readonly Divisor[]) {
  return { divisors, period: throughNextMultiple(1, divisors), stride: stride(divisors),
    coverage: Math.max(...divisors.map(divisor => stride([divisor]))) };
}
const tiers = [twoTests.map(recipe), threeTests.map(recipe)];

function drawFor(seed: number): Draw {
  let state = Math.imul(seed ^ 0x7bc12af9, 16777619) >>> 0;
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

function limits(kind: Kind, item: ReturnType<typeof recipe>) {
  if (kind === "zero") return { min: Math.max(5, item.coverage), max: Math.min(17, item.stride - 1) };
  if (kind === "one") return { min: 5, max: Math.min(17, 2 * item.stride - 1) };
  return { min: Math.max(5, item.stride + 1), max: 17 };
}

function offset(kind: Kind, length: number, stride: number, draw: Draw) {
  if (kind === "zero") return draw(2) === 0 ? 1 : -length;
  if (kind === "many") return draw(2) === 0 ? 0 : 1 - length;
  const minLeft = Math.max(0, length - stride);
  const maxLeft = Math.min(stride - 1, length - 1);
  return -(minLeft + draw(maxLeft - minLeft + 1));
}

function makeCase(seed: number, index: number, kind: Kind, previous: readonly Case[], draw: Draw): Case {
  // Alternating bands are disjoint, including the two authored starters in the lower band.
  const segment = (seed % 2 === 0 ? 5000 : 1000) + index * 660;
  const used = new Set(previous.map(q => q.divisors.join("-")));
  const seenDigits = new Set(previous.map(q => q.digit));
  // Finish the two-test tier with a second ending if the first two were the same.
  const varietyNeeded = index === 2 && seenDigits.size === 1;
  const candidates = tiers[index < 3 ? 0 : 1].flatMap(item => {
    const { min, max } = limits(kind, item);
    if (min > max || used.has(item.divisors.join("-"))) return [];
    // Leave room for 17 candidates plus partial decades at both endpoints.
    const first = Math.ceil((segment + 179) / item.period) * item.period;
    const count = Math.floor((segment + 480 - first) / item.period) + 1;
    const witnesses = Array.from({ length: count }, (_, i) => first + i * item.period);
    if (!witnesses.length) return [];
    const distinct = witnesses.filter(number => !seenDigits.has(number % 10));
    if (varietyNeeded && !distinct.length) return [];
    return [{ ...item, min, max, witnesses: distinct.length ? distinct : witnesses }];
  });
  const chosen = candidates[draw(candidates.length)];
  if (!chosen) throw new Error("No unused group of tests for the requested interval");
  const witness = chosen.witnesses[draw(chosen.witnesses.length)];
  const length = chosen.min + draw(chosen.max - chosen.min + 1);
  const from = offset(kind, length, chosen.stride, draw);
  const to = from + length - 1;
  // Padding by less than ten varies interval endpoints without changing the ending-matching list.
  const low = witness + 10 * from - (kind === "many" && from === 0 ? 0 : draw(10));
  const high = witness + 10 * to + (kind === "many" && to === 0 ? 0 : draw(10));
  return { low, high, digit: witness % 10, divisors: chosen.divisors };
}

export function solutionExercise(seed: number, index: number): SolutionExercise {
  if (!Number.isSafeInteger(seed) || seed < 1 || seed > 2147483647 || !Number.isInteger(index) || index < 0 || index >= roundSize) {
    throw new RangeError("Unknown solution exercise");
  }
  const draw = drawFor(seed);
  const cases: Case[] = seed === 1 ? [...starter] : [];
  const kinds = ["zero", "one", "many"] as const;
  const firstTier = seed === 1 ? ["many", "zero", "one"] as const : shuffled(kinds, draw);
  const plan = [...firstTier, ...shuffled(kinds, draw)];
  while (cases.length <= index) cases.push(makeCase(seed, cases.length, plan[cases.length], cases, draw));
  return { id: ["solutions", "v1", seed, index].join("/"), ...cases[index] };
}

/** The next contrast is discussion only. It never changes the question's bounds or answer. */
export function intervalContrast(q: SolutionExercise) {
  const example = starter[1];
  if (q.low !== example.low || q.high !== example.high || q.digit !== example.digit ||
    q.divisors.join() !== example.divisors.join()) return null;
  return { before: 1344, after: 1404, otherDigit: 5, otherTests: [2, 3] as const };
}
