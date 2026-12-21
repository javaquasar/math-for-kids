import { describe, expect, it } from "vitest";
import { storyExercise, type StoryExercise } from "../../src/content/divisibility-stories";
import { gradeStory, type StoryInput } from "../../src/learning/divisibility-stories";
import { storyFacts, type StoryDirection } from "../../src/math/divisibility-stories";

const round = (seed: number) => Array.from({ length: 6 }, (_, index) => storyExercise(seed, index));
const baseInput: StoryInput = { selected: [4, 6], direction: "add", change: "10", total: "60" };
const proof = (q: StoryExercise) => storyFacts(q.start, q.sizes, q.direction);
const signature = ({ theme, start, sizes, options, direction }: StoryExercise) => JSON.stringify([theme, start, sizes, options, direction]);

// Find the nearest shared quantity by trying every possible change, without stepping in group-size increments.
function oracle(start: number, sizes: readonly [number, number], direction: StoryDirection) {
  const sign = direction === "add" ? 1 : -1;
  for (let change = 0; change <= (direction === "add" ? 90 : start - 1); change++) {
    const total = start + sign * change;
    if (sizes.every(size => Number.isInteger(total / size))) return { change, total };
  }
  return null;
}

describe("D9 group plans in story problems", () => {
  it("pins the three starters and stops the scan at the first shared total", () => {
    const [add, remove, exact] = round(1);
    expect(add).toEqual({ id: "stories/v1/1/0", theme: "badges", start: 50, sizes: [4, 6], options: [4, 5, 6], direction: "add" });
    expect(remove).toMatchObject({ theme: "badges", start: 50, sizes: [4, 6], options: [4, 5, 6], direction: "remove" });
    expect(exact).toMatchObject({ theme: "stickers", start: 48, sizes: [4, 6], direction: "add" });
    expect(proof(add)).toEqual({ change: 10, total: 60, groups: [15, 10], step: 6, other: 4, candidates: [54, 60],
      checks: [{ value: 54, pass: false }, { value: 60, pass: true }] });
    expect(proof(remove)).toEqual({ change: 2, total: 48, groups: [12, 8], step: 6, other: 4, candidates: [48],
      checks: [{ value: 48, pass: true }] });
    expect(proof(exact)).toMatchObject({ change: 0, total: 48, candidates: [48], checks: [{ value: 48, pass: true }] });
    expect(storyFacts(48, [6, 4], "remove")).toMatchObject({ change: 0, total: 48, groups: [8, 12], other: 4 });
  });

  it("compares minimal changes and every candidate with an independent arithmetic oracle", () => {
    for (let a = 2; a <= 8; a++) for (let b = a + 1; b <= 9; b++) {
      for (let start = 1; start <= 150; start++) for (const direction of ["add", "remove"] as const) {
        const sizes = [a, b] as const;
        const expected = oracle(start, sizes, direction);
        if (!expected) {
          expect(() => storyFacts(start, sizes, direction)).toThrow(RangeError);
          continue;
        }
        const candidates = [];
        const sign = direction === "add" ? 1 : -1;
        for (let change = 0; change <= expected.change; change++) {
          const number = start + sign * change;
          if (Number.isInteger(number / b)) candidates.push(number);
        }
        const { change, total } = expected;
        expect(storyFacts(start, sizes, direction)).toEqual({ change, total, groups: sizes.map(size => total / size),
          step: b, other: a, candidates, checks: candidates.map(value => ({ value, pass: value === total })) });
      }
    }
    for (const start of [0, -1, 1.5, NaN, Infinity]) expect(() => storyFacts(start, [4, 6], "add")).toThrow(RangeError);
  });

  it("generates six diverse stories with both directions and a genuinely exact case", () => {
    const allSizes = new Set<number>();
    const arrangements = new Set<string>();
    const optionPositions = new Set<number>();
    for (const seed of [...Array.from({ length: 96 }, (_, i) => i + 1), 2147483646, 2147483647]) {
      const data = round(seed);
      expect(data).toEqual(round(seed));
      expect(new Set(data.map(signature)).size).toBe(6);
      expect(new Set(data.map(q => q.id)).size).toBe(6);
      expect(new Set(data.map(q => q.theme + "/" + q.direction))).toEqual(new Set([
        "badges/add", "badges/remove", "stickers/add", "stickers/remove", "tiles/add", "tiles/remove",
      ]));
      expect(data.some(q => proof(q).change === 0)).toBe(true);
      expect(data.some(q => q.direction === "add" && proof(q).change > 0)).toBe(true);
      expect(data.some(q => q.direction === "remove" && proof(q).change > 0)).toBe(true);
      expect(data.some(q => proof(q).checks.length > 1)).toBe(true);
      arrangements.add(data.map(q => q.theme + "/" + q.direction).join(" "));
      for (const q of data) {
        expect(q.start).toBeGreaterThan(0);
        expect(q.start).toBeLessThanOrEqual(150);
        expect(new Set(q.options).size).toBe(3);
        expect(q.options).toEqual(expect.arrayContaining([...q.sizes]));
        expect(q.sizes[0]).toBeGreaterThanOrEqual(2);
        expect(q.sizes[1]).toBeLessThanOrEqual(9);
        expect(q.sizes[0]).toBeLessThan(q.sizes[1]);
        expect(q.sizes[1] % q.sizes[0]).not.toBe(0);
        for (const size of q.sizes) allSizes.add(size);
        const otherOption = q.options.findIndex(value => !q.sizes.includes(value));
        optionPositions.add(otherOption);
        const facts = proof(q);
        expect(facts.total).toBeGreaterThan(0);
        expect(facts.total).toBeLessThanOrEqual(150);
        expect(facts.change).toBeLessThanOrEqual(150);
        expect(gradeStory(q, { selected: [...q.sizes].reverse(), direction: q.direction, change: String(facts.change),
          total: String(facts.total) })).toEqual({ status: "right" });
      }
    }
    expect(allSizes).toEqual(new Set([2, 3, 4, 5, 6, 7, 8, 9]));
    expect(arrangements.size).toBeGreaterThan(20);
    expect(optionPositions).toEqual(new Set([0, 1, 2]));
  });

  it("uses fresh start quantities in the next round and rejects unknown coordinates", () => {
    for (const seed of [1, 2, 99, 5000, 2147483646]) {
      const previous = new Set(round(seed).map(q => q.start));
      expect(round(seed + 1).some(q => previous.has(q.start))).toBe(false);
    }
    for (const seed of [0, -1, 1.5, Infinity, NaN, 2147483648]) expect(() => storyExercise(seed, 0)).toThrow(RangeError);
    for (const index of [-1, 1.5, 6]) expect(() => storyExercise(1, index)).toThrow(RangeError);
  });

  it("separates plan, operation, input, and stock-range errors", () => {
    const [add, remove, exact] = round(1);
    const grade = (change: Partial<StoryInput>) => gradeStory(add, { ...baseInput, ...change });
    for (const selected of [[], [4], [4, 4], [4, 5], [4, 6, 8]]) expect(grade({ selected })).toEqual({ status: "plans", field: "selected" });
    for (const direction of [null, "remove"] as const) expect(grade({ direction })).toEqual({ status: "direction", field: "direction" });
    expect(grade({ change: "" })).toEqual({ status: "blank", field: "change" });
    expect(grade({ total: "" })).toEqual({ status: "blank", field: "total" });
    for (const change of [" 10", "10 ", "10\n", "+10", "−10", "1.0", "1000", "1e1", "١٠", "１０"]) {
      expect(grade({ change })).toEqual({ status: "format", field: "change" });
    }
    expect(grade({ change: "010", total: "060" })).toEqual({ status: "right" });
    expect(grade({ total: "0" })).toEqual({ status: "range", field: "total" });
    expect(grade({ change: "999", total: "999" })).toEqual({ status: "range", field: "change" });
    expect(gradeStory(remove, { ...baseInput, direction: "remove", change: "50", total: "0" })).toEqual({ status: "range", field: "change" });
    expect(gradeStory(remove, { ...baseInput, direction: "remove", change: "62", total: "12" })).toEqual({ status: "range", field: "change" });
    expect(gradeStory(exact, { ...baseInput, change: "", total: "48" })).toEqual({ status: "blank", field: "change" });
    expect(gradeStory(exact, { ...baseInput, change: "000", total: "048" })).toEqual({ status: "right" });
  });

  it("reports exchanged numbers, unfinished arithmetic, and nonminimal shared totals separately", () => {
    const [add, remove, exact] = round(1);
    const grade = (change: string, total: string) => gradeStory(add, { ...baseInput, change, total });
    expect(gradeStory(exact, { ...baseInput, change: "48", total: "0" })).toEqual({ status: "swapped", field: "change" });
    expect(grade("60", "10")).toEqual({ status: "swapped", field: "change" });
    expect(grade("10", "61")).toEqual({ status: "arithmetic", field: "total" });
    expect(grade("4", "54")).toEqual({ status: "onePlan", field: "total" });
    expect(grade("2", "52")).toEqual({ status: "onePlan", field: "total" });
    expect(grade("1", "51")).toEqual({ status: "neither", field: "total" });
    expect(grade("22", "72")).toEqual({ status: "closer", field: "change" });
    expect(grade("910", "960")).toEqual({ status: "closer", field: "change" });
    expect(grade("10", "60")).toEqual({ status: "right" });
    expect(gradeStory(remove, { ...baseInput, direction: "remove", change: "14", total: "36" })).toEqual({ status: "closer", field: "change" });
    expect(gradeStory(exact, { ...baseInput, change: "12", total: "60" })).toEqual({ status: "closer", field: "change" });
  });
});
