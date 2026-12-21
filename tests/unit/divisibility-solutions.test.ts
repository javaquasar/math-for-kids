import { describe, expect, it } from "vitest";
import { solutionExercise, type SolutionExercise } from "../../src/content/divisibility-solutions";
import { gradeSolutions } from "../../src/learning/divisibility-solutions";
import { solutionRows } from "../../src/math/divisibility-solutions";
import { divisors } from "../../src/math/divisibility";

const round = (seed: number) => Array.from({ length: 6 }, (_, index) => solutionExercise(seed, index));
const signature = ({ low, high, digit, divisors }: SolutionExercise) => `${low}/${high}/${digit}/${divisors.join("-")}`;

// Enumerate every integer in the interval independently of the ending-first Math Engine.
function oracle(q: SolutionExercise) {
  const rows = [];
  for (let number = q.low; number <= q.high; number++) {
    if (!String(number).endsWith(String(q.digit))) continue;
    const tests = q.divisors.map(divisor => Number.isInteger(number / divisor));
    rows.push({ number, tests, pass: tests.every(Boolean) });
  }
  return rows;
}

const first = { id: "solutions/v1/1/0", low: 1300, high: 1460, digit: 4, divisors: [3, 4] } as const;
const second = { id: "solutions/v1/1/1", low: 1345, high: 1403, digit: 4, divisors: [3, 4] } as const;

describe("D8 every solution", () => {
  it("keeps the original starting examples and does not infer a contradiction from an empty interval", () => {
    expect(solutionExercise(1, 0)).toEqual(first);
    expect(solutionExercise(1, 1)).toEqual(second);
    expect(solutionRows(first.low, first.high, first.digit, first.divisors).filter(row => row.pass).map(row => row.number))
      .toEqual([1344, 1404]);
    const rows = solutionRows(second.low, second.high, second.digit, second.divisors);
    expect(rows.map(row => row.number)).toEqual([1354, 1364, 1374, 1384, 1394]);
    expect(rows.every(row => !row.pass)).toBe(true);
    expect(rows.some(row => row.tests[0])).toBe(true);
    expect(rows.some(row => row.tests[1])).toBe(true);
  });

  it("enumerates sorted candidates and retains either inclusive boundary", () => {
    const strict = { ...first, low: 1344, high: 1404 };
    const rows = solutionRows(strict.low, strict.high, strict.digit, strict.divisors);
    expect(rows).toEqual(oracle(strict));
    expect(rows[0]).toEqual({ number: 1344, tests: [true, true], pass: true });
    expect(rows.at(-1)).toEqual({ number: 1404, tests: [true, true], pass: true });
    expect(gradeSolutions(strict, [1404, 1344], false)).toEqual({ status: "right" });
  });

  it("reproduces varied rounds and compares every candidate with an independent oracle", () => {
    const seeds = [...Array.from({ length: 256 }, (_, i) => i + 1), 589537, 174967236, 2147483646, 2147483647];
    const profiles = new Set<string>();
    const topics = new Set<number>();
    for (const seed of seeds) {
      const data = round(seed);
      expect(data).toEqual(round(seed));
      expect(new Set(data.map(signature)).size).toBe(6);
      expect(new Set(data.map(q => q.id)).size).toBe(6);
      expect(new Set(data.map(q => q.digit)).size).toBeGreaterThan(1);
      let includesBoundary = false;
      const counts = data.map((q, index) => {
        expect(q.low).toBeGreaterThanOrEqual(1000);
        expect(q.high).toBeLessThanOrEqual(8999);
        expect(q.low).toBeLessThan(q.high);
        expect(Number.isInteger(q.digit) && q.digit >= 0 && q.digit <= 9).toBe(true);
        expect(new Set(q.divisors).size).toBe(index < 3 ? 2 : 3);
        for (const divisor of q.divisors) {
          expect(divisors).toContain(divisor);
          topics.add(divisor);
        }
        const rows = solutionRows(q.low, q.high, q.digit, q.divisors);
        expect(rows).toEqual(oracle(q));
        expect(rows.length).toBeGreaterThanOrEqual(5);
        expect(rows.length).toBeLessThanOrEqual(17);
        const matches = rows.filter(row => row.pass).map(row => row.number);
        expect(matches.length).toBeLessThanOrEqual(6);
        includesBoundary ||= matches.includes(q.low) || matches.includes(q.high);
        if (!matches.length) {
          for (let test = 0; test < q.divisors.length; test++) expect(rows.some(row => row.tests[test])).toBe(true);
        }
        expect(gradeSolutions(q, matches.toReversed(), matches.length === 0)).toEqual({ status: "right" });
        return matches.length;
      });
      expect(includesBoundary).toBe(true);
      const categories = counts.map(count => Math.min(count, 2));
      expect(categories.slice(0, 3).sort()).toEqual([0, 1, 2]);
      expect(categories.slice(3).sort()).toEqual([0, 1, 2]);
      profiles.add(categories.join(""));
    }
    expect(profiles.size).toBeGreaterThan(10);
    expect(topics.size).toBeGreaterThan(10);
  });

  it("keeps adjacent rounds disjoint including the first swap and rejects unsupported coordinates", () => {
    for (const seed of [1, 2, 19, 4241, 2147483646]) {
      for (const before of round(seed)) for (const after of round(seed + 1)) {
        expect(before.high < after.low || after.high < before.low).toBe(true);
      }
    }
    for (const seed of [0, -1, 1.5, Infinity, NaN, 2147483648]) expect(() => solutionExercise(seed, 0)).toThrow(RangeError);
    for (const index of [-1, 1.5, 6]) expect(() => solutionExercise(1, index)).toThrow(RangeError);
  });

  it("requires explicit none and reports the first offending value without reordering it", () => {
    expect(gradeSolutions(first, [], false)).toEqual({ status: "empty" });
    expect(gradeSolutions(second, [], false)).toEqual({ status: "empty" });
    expect(gradeSolutions(first, [], true)).toEqual({ status: "notEmpty" });
    expect(gradeSolutions(second, [], true)).toEqual({ status: "right" });
    expect(gradeSolutions(second, [1344], true)).toEqual({ status: "conflict" });
    expect(gradeSolutions(first, [1344], false)).toEqual({ status: "missing" });
    expect(gradeSolutions(first, [1404, 1344], false)).toEqual({ status: "right" });
    expect(gradeSolutions(first, [1344, 1344, 1400], false)).toEqual({ status: "duplicate", value: 1344 });
    expect(gradeSolutions(first, [1400, 1344, 1344], false)).toEqual({ status: "ending", value: 1400 });
    expect(gradeSolutions(second, [1404], false)).toEqual({ status: "range", value: 1404 });
    expect(gradeSolutions(first, [1344.5], false)).toEqual({ status: "range", value: 1344.5 });
    expect(gradeSolutions(first, [1354], false)).toEqual({ status: "divisor", value: 1354, divisor: 3 });
    expect(gradeSolutions(first, [1374], false)).toEqual({ status: "divisor", value: 1374, divisor: 4 });
  });
});
