import { describe, expect, it } from "vitest";
import { exercise, generateExercise, modes, roundSize, topics } from "../../src/content/divisibility";
import { checkRule } from "../../src/math/divisibility";
import { assess, completed, solutions, workedExample } from "../../src/learning/divisibility";

const levels = [1, 2, 3] as const;
const seeds = [1, 2, 91, 2147483647];
const signature = (exercise: ReturnType<typeof generateExercise>) => JSON.stringify([exercise.prompt, exercise.options]);
const positions = (text: string) => [...text].flatMap((character, index) => character === "?" ? [index] : []);

describe("D1 seeded divisibility rounds", () => {
  it("keeps the legacy exercise identities and values for a saved v1 round", () => {
    expect(exercise([2], "decide", 0)).toEqual({ id: "2/decide/0", ds: [2], mode: "decide", prompt: "1207", options: [1, 0] });
    expect(exercise([4, 6], "add", 1)).toEqual({ id: "4-6/add/1", ds: [4, 6], mode: "add", prompt: "2808", options: [] });
    expect(generateExercise([2], "decide", 0, 1, 1).id).toBe("v2/2/decide/1/1/0");
    expect(() => generateExercise([2], "decide", -1, 1, 1)).toThrow(RangeError);
    expect(() => generateExercise([2], "decide", 6, 1, 1)).toThrow(RangeError);
    for (const seed of [0, -1, 1.5, 2147483648, Infinity, NaN]) {
      expect(() => generateExercise([2], "decide", 0, 1, seed)).toThrow(RangeError);
    }
  });

  it("generates six distinct solvable cases for each topic, mode, level, and seed", () => {
    expect(topics).toHaveLength(24);
    for (const ds of topics) for (const mode of modes) for (const level of levels) for (const seed of seeds) {
      const round = Array.from({ length: roundSize }, (_, index) => generateExercise(ds, mode, index, level, seed));
      const context = `${ds}/${mode}/${level}/${seed}`;
      expect(new Set(round.map(signature)).size, context).toBe(6);
      expect(new Set(round.map(question => question.id)).size, context).toBe(6);
      expect(generateExercise(ds, mode, 0, level, seed), context).toEqual(round[0]);
      const correct = (n: number) => ds.every(d => n % d === 0);
      const validWidth = (n: number) => Number.isInteger(n) && n >= 10 ** (level + 2) && n < (level === 1 ? 9000 : 10 ** (level + 3));
      for (const q of round) {
        expect(Object.keys(q).sort(), context).toEqual(["ds", "id", "mode", "options", "prompt"]);
        const answers = solutions(q);
        expect(answers.length, context).toBeGreaterThan(0);
        expect(assess(q, mode === "one" ? [answers[0]] : answers), context).toBe("right");
        expect(assess(q, []), context).toBe("empty");
        expect(assess(q, [-1]), context).toBe("wrong");
        if (mode === "decide") {
          expect(validWidth(Number(q.prompt)), context).toBe(true);
          expect(answers, context).toEqual([Number(correct(Number(q.prompt)))]);
        } else if (mode === "pick") {
          expect(q.prompt, context).toBe("");
          expect(new Set(q.options).size, context).toBe(4);
          expect(q.options.every(validWidth), context).toBe(true);
          expect(answers, context).toEqual(q.options.filter(correct));
        } else if (mode === "add") {
          expect(validWidth(Number(q.prompt)), context).toBe(true);
          const first = Array.from({ length: 100 }, (_, i) => i).find(gap => correct(Number(q.prompt) + gap));
          expect(answers, context).toEqual([first]);
          expect(validWidth(completed(q, answers[0])), context).toBe(true);
        } else {
          const legal = Array.from({ length: 10 }, (_, n) => n).filter(n =>
            !(n === 0 && q.prompt.startsWith("?")) && correct(Number(q.prompt.replaceAll("?", String(n)))));
          expect(answers, context).toEqual(legal);
          expect(answers.every(n => validWidth(completed(q, n))), context).toBe(true);
          if (q.prompt.startsWith("?")) expect(assess(q, [0]), context).toBe("wrong");
        }
        const { rows, addition } = workedExample(q, answers);
        if (addition?.previous != null) expect(validWidth(addition.previous), context).toBe(true);
        for (const row of rows) {
          expect(row.checks.every(check => check.pass), context).toBe(correct(row.number));
        }
      }
      if (mode === "decide") {
        const yes = round.filter(q => solutions(q)[0] === 1).length;
        expect(yes, context).toBeGreaterThanOrEqual(2);
        expect(yes, context).toBeLessThanOrEqual(4);
      }
      if (mode === "pick") {
        expect([...new Set(round.map(q => solutions(q).length))].sort(), context).toEqual([1, 2, 3]);
        for (let position = 0; position < 4; position++) {
          expect(new Set(round.map(q => correct(q.options[position]))).size, context).toBe(2);
        }
      }
      if (mode === "add") {
        const gaps = round.map(q => solutions(q)[0]);
        expect(gaps, context).toContain(0);
        expect(gaps.some(gap => gap > 0), context).toBe(true);
      }
      if (mode === "all") {
        expect(round.map(q => positions(q.prompt).length).sort(), context).toEqual(level === 1 ? [1, 1, 1, 1, 1, 1] :
          level === 2 ? [1, 1, 1, 2, 2, 2] : [2, 2, 2, 2, 2, 2]);
      }
      if ((mode === "all" || mode === "one") && level > 1) expect(round.some(q => q.prompt.startsWith("?")), context).toBe(true);
    }
  });

  it("changes the raw first question or options for consecutive seeds in every mode and level", () => {
    for (const ds of topics) for (const mode of modes) for (const level of levels) for (const seed of [1, 729, 2147483646]) {
      expect(signature(generateExercise(ds, mode, 0, level, seed))).not.toBe(signature(generateExercise(ds, mode, 0, level, seed + 1)));
    }
  });

  it("varies round positions and increases the available computational challenge", () => {
    const build = (mode: "pick" | "add", level: 1 | 2 | 3, seed: number) =>
      Array.from({ length: roundSize }, (_, index) => solutions(generateExercise([100], mode, index, level, seed)));
    const early = build("add", 1, 1).flat();
    const later = build("add", 3, 1).flat();
    expect(Math.max(...early)).toBeLessThanOrEqual(6);
    expect(Math.min(...later.filter(gap => gap > 0))).toBeGreaterThan(early[0]);
    expect(new Set(Array.from({ length: 12 }, (_, i) => build("add", 2, i + 1).flat().indexOf(0))).size).toBeGreaterThan(2);
    expect(new Set(Array.from({ length: 12 }, (_, i) => build("pick", 2, i + 1).map(answers => answers.length).join(""))).size).toBeGreaterThan(2);
    const verdictCounts = Array.from({ length: 12 }, (_, index) => Array.from({ length: roundSize }, (_, step) =>
      solutions(generateExercise([11], "decide", step, 3, index + 1))[0]).reduce((total, verdict) => total + verdict, 0));
    expect(new Set(verdictCounts).size).toBeGreaterThan(1);
    expect(checkRule(123456, 11).work).toContain("(2 + 4 + 6) − (1 + 3 + 5) = 3");
    const compound = generateExercise([4, 6], "pick", 0, 3, 91);
    const matches = solutions(compound);
    expect(compound.options.filter(n => !matches.includes(n)).every(n => n % 4 === 0 || n % 6 === 0)).toBe(true);
  });
});
