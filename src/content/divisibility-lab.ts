import { generateRound } from "./divisibility-generation";
import { generateExercise, roundSize, topics, type Level } from "./divisibility";
import { throughNextMultiple, type Divisor } from "../math/divisibility";
import { digitChoices, hasAssignment } from "../math/divisibility-lab";

export const splitTopics = topics.filter(ds => ds.length > 1);
export const buildGoals = ["any", "smallest", "largest"] as const;
export type BuildGoal = typeof buildGoals[number];
export type SplitExercise = { id: string; ds: readonly Divisor[]; prompt: string };
export type BuildExercise = { id: string; ds: readonly Divisor[]; goal: BuildGoal; tiles: number[] };
const maxSeed = 2147483647;

type Draw = (size: number) => number;
function seededDraw(key: string, seed: number): Draw {
  let state = seed;
  for (const character of key) state = Math.imul(state ^ character.charCodeAt(0), 16777619) >>> 0;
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

function validate(ds: readonly Divisor[], accepted: readonly (readonly Divisor[])[], index: number, level: Level, seed: number) {
  if (!accepted.some(topic => topic.length === ds.length && topic.every((divisor, i) => divisor === ds[i])) ||
    !Number.isInteger(index) || index < 0 || index >= roundSize || ![1, 2, 3].includes(level) ||
    !Number.isSafeInteger(seed) || seed < 1 || seed > maxSeed) throw new RangeError("Unknown divisibility lab exercise");
}

export function splitExercise(ds: readonly Divisor[], index: number, level: Level, seed: number, generator: 1 | 2 = 1): SplitExercise {
  validate(ds, splitTopics, index, level, seed);
  const starterTopic = level === 1 && ds[0] === 4 && ds[1] === 6;
  if (generator === 2) {
    const round = generateRound(ds, "all", level, seed, roundSize, "combine");
    if (starterTopic && seed === 1) {
      const duplicate = round.findIndex(q => q.prompt === "24?2");
      if (duplicate > 0) round[duplicate] = round[0];
      round[0] = { ...round[0], prompt: "24?2" };
    }
    return { id: ["d3", "v2", ds.join("-"), level, seed, index].join("/"), ds, prompt: round[index].prompt };
  }
  // In the starter topic, odd seeds take the low-number lane and even seeds take the high one.
  const sourceSeed = starterTopic ? (seed % 2 === 0 || seed === maxSeed ? seed - 1 : seed + 1) : seed;
  const make = (position: number) => generateExercise(ds, "all", position, level, sourceSeed).prompt;
  let prompt = make(index);
  if (starterTopic && seed === 1) {
    if (index === 0) prompt = "24?2";
    else if (prompt === "24?2") prompt = make(0);
  }
  return { id: ["d3", "v1", ds.join("-"), level, seed, index].join("/"), ds, prompt };
}

function tilesFrom(number: number) {
  return Array.from(String(number), Number);
}

function multiset(tiles: readonly number[]) {
  return [...tiles].sort((a, b) => a - b).join("");
}

function construct(ds: readonly Divisor[], goal: BuildGoal, index: number, level: Level, seed: number, generator: 1 | 2) {
  const draw = seededDraw(`${ds.join("-")}/${goal}/${level}`, seed);
  const drawnCount = 1 + draw(2);
  // Only a full search shows that tiles cannot make a multiple of 7. Newer rounds leave those sets out.
  const impossibleCount = generator === 2 && ds.length === 1 && ds[0] === 7 ? 0 : drawnCount;
  const challenge = shuffled(Array.from({ length: roundSize }, (_, i) => i < impossibleCount), draw);
  const width = level + 3;
  const scale = 10 ** (width - 1);
  const period = throughNextMultiple(1, ds);
  const digitPool = level === 1 ? digitChoices.slice(0, 9) : digitChoices;
  const used = new Set<string>();

  function possible(accept: (tiles: number[]) => boolean, first: boolean) {
    const firstMultiple = throughNextMultiple(scale, ds);
    const count = Math.floor((scale * 10 - 1 - firstMultiple) / period) + 1;
    for (let trial = 0; trial < 24; trial++) {
      const tiles = tilesFrom(firstMultiple + period * draw(count));
      if (accept(tiles)) return tiles;
    }
    // These small bands include plenty of constructed witnesses, with or without a 7.
    const start = (first && seed % 2 ? 7 : 1) * scale;
    for (let value = throughNextMultiple(start, ds); value < start + 1000; value += period) {
      const tiles = tilesFrom(value);
      if (accept(tiles)) return tiles;
    }
    throw new Error("No unused solvable set of digit tiles");
  }

  function impossible(accept: (tiles: number[]) => boolean) {
    function fails(tiles: number[]) {
      return accept(tiles) && !hasAssignment(tiles, ds);
    }
    for (let trial = 0; trial < 12; trial++) {
      const tiles = Array.from({ length: width }, () => digitPool[draw(digitPool.length)]);
      if (fails(tiles)) return tiles;
    }
    // Repeated-base patterns give a bounded fallback, including for 7 and 11.
    const bases = shuffled(digitPool, draw);
    for (const base of bases) for (const other of bases) {
      if (base === other) continue;
      const tiles = [...Array<number>(width - 1).fill(base), other];
      if (fails(tiles)) return tiles;
    }
    throw new Error("No unused impossible set of digit tiles");
  }

  let tiles: number[] = [];
  for (let position = 0; position <= index; position++) {
    const first = position === 0;
    // Neighbouring seeds differ in the actual set of tiles, before any presentation shuffle.
    const accept = (tiles: number[]) => tiles.some(digit => digit !== 0) &&
      (level !== 1 || !tiles.includes(9)) && (!first || tiles.includes(7) === Boolean(seed % 2)) && !used.has(multiset(tiles));
    tiles = challenge[position] ? impossible(accept) : possible(accept, first);
    used.add(multiset(tiles));
    tiles = shuffled(tiles, draw);
  }
  return tiles;
}

export function buildExercise(ds: readonly Divisor[], goal: BuildGoal, index: number, level: Level, seed: number, generator: 1 | 2 = 1): BuildExercise {
  validate(ds, topics, index, level, seed);
  if (!buildGoals.includes(goal)) throw new RangeError("Unknown construction goal");
  return { id: ["d4", "v" + generator, ds.join("-"), goal, level, seed, index].join("/"), ds, goal,
    tiles: construct(ds, goal, index, level, seed, generator) };
}
