import { divisors, type Divisor } from "../math/divisibility";
import { isNearMiss } from "../math/divisibility-mixed";
import { roundSize } from "./divisibility";

export type MixedExercise = {
  id: string;
  number: number;
  options: readonly Divisor[];
  target: Divisor;
  rules: readonly Divisor[];
};

type Question = Omit<MixedExercise, "id">;
type Draw = (size: number) => number;
const starter = { number: 4314, options: [2, 3, 4, 6, 9, 12], target: 12, rules: [6, 12, 15] } as const satisfies Question;

function drawFor(seed: number): Draw {
  let state = Math.imul(seed ^ 0x37a61ba5, 16777619) >>> 0;
  return size => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor(state / 0x100000000 * size);
  };
}

function shuffled<T>(items: readonly T[], draw: Draw) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const partner = draw(index + 1);
    [result[index], result[partner]] = [result[partner], result[index]];
  }
  return result;
}

function example(seed: number, index: number, target: Divisor, passes: boolean, draw: Draw) {
  const scale = 10 ** (3 + Math.floor(index / 2));
  // The parity bands are disjoint, including the 4314 starter in the first band.
  const min = ((seed % 2 ? 1 : 5) + (index % 2 === 0 ? 2 : 0)) * scale;
  const max = min + 2 * scale - 1;
  const residue = passes ? 0 : draw(2) === 0 ? 1 : target - 1;
  const first = min + (residue - min % target + target) % target;
  const count = Math.floor((max - first) / target) + 1;
  const start = draw(count);
  const candidates = shuffled(divisors, draw);
  for (let offset = 0; offset < count; offset++) {
    const number = first + ((start + offset) % count) * target;
    const opposite = candidates.find(divisor => passes ? isNearMiss(number, divisor) : number % divisor === 0);
    if (opposite !== undefined) return { number, target, required: [target, opposite] };
  }
  throw new Error("No mixed divisibility example in the selected range");
}

function makeRound(seed: number): Question[] {
  const draw = drawFor(seed);
  const startsWithExample = seed === 1;
  const candidates = shuffled(divisors.filter(divisor => !startsWithExample || divisor !== starter.target), draw);
  const targets: Divisor[] = startsWithExample ? [starter.target, ...candidates] : candidates;
  const passCount = 2 + draw(3);
  const start = startsWithExample ? 1 : 0;
  const verdicts = shuffled(Array.from({ length: roundSize - start }, (_, i) => i < passCount), draw);
  const rulePlaces = shuffled([0, ...(startsWithExample ? [] : [1]), 2, draw(3), draw(3), draw(3)], draw);
  const examples = verdicts.map((passes, i) => example(seed, i + start, targets[i + start], passes, draw));

  // Reserve one definite match and one near miss in each example, then cover the full divisor bank.
  const covered = new Set<Divisor>(startsWithExample ? starter.options : []);
  for (const q of examples) for (const divisor of q.required) covered.add(divisor);
  const unseen = shuffled(divisors.filter(divisor => !covered.has(divisor)), draw);
  const questions = examples.map(({ number, target, required }, i) => {
    const group = [...required, ...unseen.splice(0, 6 - required.length)];
    const extras = shuffled(divisors.filter(divisor => !group.includes(divisor)), draw);
    const options = shuffled([...group, ...extras.slice(0, 6 - group.length)], draw);
    const rules = shuffled(options.filter(divisor => divisor !== target), draw).slice(0, 2);
    rules.splice(rulePlaces[i], 0, target);
    return { number, options, target, rules };
  });
  return startsWithExample ? [starter, ...questions] : questions;
}

export function mixedExercise(seed: number, index: number): MixedExercise {
  if (!Number.isSafeInteger(seed) || seed < 1 || seed > 2147483647 || !Number.isInteger(index) || index < 0 || index >= roundSize) {
    throw new RangeError("Unknown mixed divisibility exercise");
  }
  return { id: ["mixed", "v1", seed, index].join("/"), ...makeRound(seed)[index] };
}
