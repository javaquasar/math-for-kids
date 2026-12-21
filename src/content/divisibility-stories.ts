import { throughNextMultiple } from "../math/divisibility";
import { storyFacts, type StoryDirection } from "../math/divisibility-stories";
import { roundSize } from "./divisibility";

const themes = ["badges", "stickers", "tiles"] as const;
const directions = ["add", "remove"] as const;
export type StoryExercise = {
  id: string;
  theme: typeof themes[number];
  start: number;
  sizes: readonly [number, number];
  options: readonly number[];
  direction: StoryDirection;
};

type Case = Omit<StoryExercise, "id">;
type Setting = Pick<Case, "theme" | "direction">;
type Draw = (size: number) => number;

const starter = [
  { theme: "badges", start: 50, sizes: [4, 6], options: [4, 5, 6], direction: "add" },
  { theme: "badges", start: 50, sizes: [4, 6], options: [4, 5, 6], direction: "remove" },
  { theme: "stickers", start: 48, sizes: [4, 6], options: [4, 6, 5], direction: "add" },
] as const satisfies readonly Case[];
const settings: readonly Setting[] = themes.flatMap(theme => directions.map(direction => ({ theme, direction })));
const groupSizes = [2, 3, 4, 5, 6, 7, 8, 9] as const;
const plans = groupSizes.flatMap(small => groupSizes.filter(large => large > small && large % small !== 0).map(large => {
  const sizes = [small, large] as const;
  return { sizes, period: throughNextMultiple(1, sizes) };
}));

function drawFor(seed: number): Draw {
  let state = Math.imul(seed ^ 0x68cbcf39, 16777619) >>> 0;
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

function makeCase(setting: Setting, stock: readonly number[], exact: boolean, longerScan: boolean, draw: Draw): Case {
  for (const { sizes, period } of shuffled(plans, draw)) {
    const starts = stock.filter(start => {
      if (setting.direction === "remove" && start < period) return false;
      const answer = storyFacts(start, sizes, setting.direction);
      return answer.total <= 150 && (answer.change === 0) === exact && (!longerScan || answer.checks.length > 1);
    });
    if (!starts.length) continue;
    const start = starts[draw(starts.length)];
    const distractors = groupSizes.filter(size => !sizes.includes(size));
    return { ...setting, start, sizes, options: shuffled([...sizes, distractors[draw(distractors.length)]], draw) };
  }
  throw new Error("No unused group-plan story in the chosen range");
}

export function storyExercise(seed: number, index: number): StoryExercise {
  if (!Number.isSafeInteger(seed) || seed < 1 || seed > 2147483647 || !Number.isInteger(index) || index < 0 || index >= roundSize) {
    throw new RangeError("Unknown group-plan story");
  }
  const draw = drawFor(seed);
  const cases: Case[] = seed === 1 ? [...starter] : [];
  const plan = [...settings.slice(0, cases.length), ...shuffled(settings.slice(cases.length), draw)];
  const exact = seed === 1 ? 2 : draw(roundSize);
  const longerScan = seed === 1 ? 0 : (exact + 1 + draw(roundSize - 1)) % roundSize;
  // Alternating bands are disjoint, including the three authored examples in the lower band.
  const first = seed % 2 === 0 ? 75 : 30;
  const stock = Array.from({ length: 45 }, (_, offset) => first + offset);
  while (cases.length <= index) {
    const position = cases.length;
    const unused = stock.filter(start => !cases.some(item => item.start === start));
    cases.push(makeCase(plan[position], unused, position === exact, position === longerScan, draw));
  }
  return { id: ["stories", "v1", seed, index].join("/"), ...cases[index] };
}
