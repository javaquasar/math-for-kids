import { describe, expect, it } from "vitest";
import { mixedExercise } from "../../src/content/divisibility-mixed";
import { gradeMixed, mixedRows, ruleContrast } from "../../src/learning/divisibility-mixed";
import { divisors } from "../../src/math/divisibility";

const size = 6;
const round = (seed: number) => Array.from({ length: size }, (_, index) => mixedExercise(seed, index));
const components = new Map<number, number[]>([[6, [2, 3]], [12, [3, 4]], [15, [3, 5]], [20, [4, 5]]]);

function nearMiss(number: number, divisor: number) {
  const rest = number % divisor;
  return rest > 0 && (rest === 1 || rest === divisor - 1 ||
    components.get(divisor)?.some(part => number % part === 0));
}

describe("D6 mixed divisibility rounds", () => {
  it("pins the first exercise and works out all six candidate divisors", () => {
    const example = mixedExercise(1, 0);
    expect(example).toMatchObject({ number: 4314, options: [2, 3, 4, 6, 9, 12], target: 12, rules: [6, 12, 15] });
    expect(mixedRows(example).filter(row => row.pass).map(row => row.divisor)).toEqual([2, 3, 6]);
    expect(mixedRows(example).at(-1)).toMatchObject({ divisor: 12, pass: false, checks: [
      { divisor: 3, pass: true }, { divisor: 4, pass: false },
    ] });
  });

  it("generates complete, varied and reproducible rounds with balanced teaching contrasts", () => {
    const ids = new Set<string>();
    const answerPatterns = new Set<string>();
    const targetPatterns = new Set<string>();
    for (const seed of [...Array.from({ length: 64 }, (_, n) => n + 1), 2147483646, 2147483647]) {
      const data = round(seed);
      expect(data).toEqual(round(seed));
      expect(data.map(q => String(q.number).length)).toEqual([4, 4, 5, 5, 6, 6]);
      expect(new Set(data.map(q => q.number)).size).toBe(size);
      expect(new Set(data.flatMap(q => q.options))).toEqual(new Set(divisors));
      expect(new Set(data.map(q => q.rules.indexOf(q.target)))).toEqual(new Set([0, 1, 2]));
      expect(new Set(data.map(q => q.number % q.target === 0))).toEqual(new Set([false, true]));
      answerPatterns.add(data.map(q => q.options.map(d => Number(q.number % d === 0)).join("")).join("/"));
      targetPatterns.add(data.map(q => Number(q.number % q.target === 0)).join(""));
      for (const q of data) {
        expect(ids.has(q.id)).toBe(false);
        ids.add(q.id);
        expect(Object.keys(q).sort()).toEqual(["id", "number", "options", "rules", "target"]);
        expect(q.number < 9000 || q.number >= 10000).toBe(true);
        expect(new Set(q.options).size).toBe(6);
        expect(q.options).toContain(q.target);
        expect(new Set(q.rules).size).toBe(3);
        expect(q.rules.every(d => divisors.includes(d))).toBe(true);
        expect(q.rules).toContain(q.target);
        expect(q.options.some(d => nearMiss(q.number, d))).toBe(true);
        const answers = q.options.filter(d => q.number % d === 0);
        expect(answers.length).toBeGreaterThanOrEqual(1);
        expect(answers.length).toBeLessThanOrEqual(5);
        const rows = mixedRows(q);
        expect(rows.map(row => row.divisor)).toEqual(q.options);
        expect(rows.filter(row => row.pass).map(row => row.divisor)).toEqual(answers);
        for (const row of rows) {
          expect(row.checks.map(check => check.divisor)).toEqual(components.get(row.divisor) ?? [row.divisor]);
          expect(row.checks.every(check => check.pass)).toBe(row.pass);
        }
        expect(gradeMixed(q, answers, q.target)).toBe("right");
      }
    }
    expect(answerPatterns.size).toBeGreaterThan(20);
    expect(targetPatterns.size).toBeGreaterThan(10);
  });

  it("has no shared numbers in adjacent rounds, including the first swap", () => {
    for (const seed of [1, 2, 3, 23, 1000, 2147483646]) {
      const before = new Set(round(seed).map(q => q.number));
      expect(round(seed + 1).some(q => before.has(q.number))).toBe(false);
    }
    for (const seed of [0, -1, 1.5, Infinity, NaN, 2147483648]) {
      expect(() => mixedExercise(seed, 0)).toThrow(RangeError);
    }
    for (const index of [-1, 1.2, 6]) expect(() => mixedExercise(1, index)).toThrow(RangeError);
  });

  it("grades the entire set before the rule and rejects invalid or duplicate selections", () => {
    const q = mixedExercise(1, 0);
    expect(gradeMixed(q, [], 12)).toBe("empty");
    expect(gradeMixed(q, [2], null)).toBe("missing");
    expect(gradeMixed(q, [2, 2, 3, 6], 12)).toBe("extra");
    expect(gradeMixed(q, [2, 3, 6, 11], 12)).toBe("extra");
    expect(gradeMixed(q, [2, 3, 6, 9], 12)).toBe("extra");
    expect(gradeMixed(q, [2, 3, 6], null)).toBe("rule");
    expect(gradeMixed(q, [2, 3, 6], 15)).toBe("rule");
    expect(gradeMixed(q, [2, 3, 6], 4)).toBe("rule");
    expect(gradeMixed(q, [6, 2, 3], 12)).toBe("right");
  });

  it("demonstrates the difference between every two rules with a small concrete witness", () => {
    expect(ruleContrast(12, 6)).toEqual({ number: 18, passes: 6, fails: 12 });
    expect(ruleContrast(15, 12)).toEqual({ number: 12, passes: 12, fails: 15 });
    expect(ruleContrast(8, 2)).toEqual({ number: 1002, passes: 2, fails: 8 });
    for (const target of divisors) for (const other of divisors) {
      if (target === other) continue;
      const witness = ruleContrast(target, other);
      expect(witness).toEqual(ruleContrast(other, target));
      const usesThreeDigitEnding = target === 8 || other === 8;
      expect(witness.number).toBeGreaterThanOrEqual(usesThreeDigitEnding ? 1000 : 10);
      expect(witness.number).toBeLessThan(usesThreeDigitEnding ? 1100 : 100);
      expect(witness.number % witness.passes).toBe(0);
      expect(witness.number % witness.fails).not.toBe(0);
    }
    expect(() => ruleContrast(6, 6)).toThrow(RangeError);
  });

});
