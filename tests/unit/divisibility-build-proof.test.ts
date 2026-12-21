import { describe, expect, it } from "vitest";
import { inspectImpossibleBuild } from "../../src/math/divisibility-build-proof";
import type { Divisor } from "../../src/math/divisibility";

function legalNumbers(tiles: readonly number[]) {
  const values = new Set<number>();
  const place = (prefix: string, remaining: readonly number[]) => {
    if (!remaining.length) values.add(Number(prefix));
    remaining.forEach((digit, i) => {
      if (prefix || digit > 0) place(prefix + digit, remaining.filter((_, j) => i !== j));
    });
  };
  place("", tiles);
  return [...values].sort((a, b) => a - b);
}

const coverOnce = (groups: ReturnType<typeof inspectImpossibleBuild>, tiles: readonly number[]) => {
  const actual = groups.flatMap(group => group.numbers);
  expect(actual.slice().sort((a, b) => a - b)).toEqual(legalNumbers(tiles));
  expect(new Set(actual).size).toBe(actual.length);
  expect(actual.every(number => String(number).length === tiles.length)).toBe(true);
};

describe("D4 impossible build proof", () => {
  it("explains all 24 arrangements for the audited test for 11 in three equal groups", () => {
    const tiles = [6, 4, 1, 5];
    const groups = inspectImpossibleBuild(tiles, [11]);
    coverOnce(groups, tiles);
    const pairs = groups.filter(group => group.kind === "eleven");
    expect(pairs.map(group => [group.difference, group.numbers.length])).toEqual([[6, 8], [4, 8], [2, 8]]);
    expect(pairs.map(group => group.sides.map(side => side.sum))).toEqual([[11, 5], [10, 6], [9, 7]]);
  });

  it.each([[0, 0, 1, 2], [0, 0, 0, 1, 2], [0, 0, 0, 0, 1, 2]])(
    "counts distinct alternating arrangements with repeated zeros %j",
    (...tiles: number[]) => {
      const groups = inspectImpossibleBuild(tiles, [11]);
      coverOnce(groups, tiles);
      for (const group of groups) {
        if (group.kind !== "eleven") throw new Error("Missing alternating sums");
        for (const number of group.numbers) {
          const digits = [...String(number)].map(Number);
          const signed = digits.reduce((sum, digit, i) => sum + (i % 2 ? -digit : digit), 0);
          expect(group.difference).toBe(Math.abs(signed));
          expect(group.difference % 11).not.toBe(0);
        }
      }
    },
  );

  it.each([[7, 6, 0, 7], [7, 7, 0, 5, 2], [8, 1, 1, 2, 8, 0]])(
    "groups test-for-seven arrangements by their actual division remainder %j",
    (...tiles: number[]) => {
      const groups = inspectImpossibleBuild(tiles, [7]);
      coverOnce(groups, tiles);
      for (const group of groups) {
        if (group.kind !== "seven") throw new Error("Missing division remainder");
        expect(group.remainder).toBeGreaterThan(0);
        expect(group.numbers.every(number => number % 7 === group.remainder)).toBe(true);
      }
    },
  );

  it("assigns each placement to its first failing rule without implying that one rule fails everywhere", () => {
    const tiles = [0, 1, 1, 2];
    const divisors: readonly Divisor[] = [4, 6];
    const groups = inspectImpossibleBuild(tiles, divisors);
    coverOnce(groups, tiles);
    expect(groups.map(group => group.numbers.length)).toEqual([7, 2]);
    for (const group of groups) {
      if (group.kind !== "rule") throw new Error("Missing failing rule");
      expect(group.numbers.every(n => divisors.find(d => n % d > 0) === group.divisor)).toBe(true);
    }
    expect(() => inspectImpossibleBuild(tiles, [4])).toThrow();
  });
});
