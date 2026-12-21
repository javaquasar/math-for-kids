import { describe, expect, it } from "vitest";
import { groupExercise, type GroupExercise } from "../../src/content/divisibility-groups";
import { gradeGroups, type GroupInput } from "../../src/learning/divisibility-groups";
import { groupFacts } from "../../src/math/divisibility-groups";

const round = (seed: number) => Array.from({ length: 6 }, (_, index) => groupExercise(seed, index));
const pair = ({ total, size }: GroupExercise) => `${total}/${size}`;
const input = (loose: string, remove: string, add: string): GroupInput => ({ loose, remove, add });

const first = { id: "groups/v1/1/0", total: 50, size: 6 };
const exact = { id: "groups/v1/1/1", total: 48, size: 6 };

describe("D7 complete groups", () => {
  it("keeps the original starting examples and their nearest exact totals", () => {
    expect(groupExercise(1, 0)).toEqual(first);
    expect(groupExercise(1, 1)).toEqual(exact);
    expect(groupFacts(50, 6)).toEqual({ full: 8, loose: 2, remove: 2, add: 4, lower: 48, upper: 54, upperGroups: 9 });
    expect(groupFacts(48, 6)).toEqual({ full: 8, loose: 0, remove: 0, add: 0, lower: 48, upper: 48, upperGroups: 8 });
  });

  it("finds the least changes in either direction by comparison with enumerated exact totals", () => {
    for (let size = 3; size <= 12; size++) {
      const totals = Array.from({ length: 35 }, (_, groups) => groups * size);
      for (let total = 0; total <= 89; total++) {
        const lower = totals.filter(candidate => candidate <= total).at(-1)!;
        const upper = totals.find(candidate => candidate >= total)!;
        const facts = groupFacts(total, size);
        expect(facts).toEqual({ full: totals.indexOf(lower), loose: total - lower, remove: total - lower,
          add: upper - total, lower, upper, upperGroups: totals.indexOf(upper) });
        expect(facts.loose).toBeLessThan(size);
        expect(facts.add).toBeLessThan(size);
      }
    }
    for (const [total, size] of [[-1, 6], [1, 0], [1, -6], [1.5, 6], [50, 6.5], [NaN, 6], [Infinity, 6], [Number.MAX_SAFE_INTEGER, 2]]) {
      expect(() => groupFacts(total, size)).toThrow(RangeError);
    }
  });

  it("varies the order of six distinct cases while keeping the three main contrasts and progression", () => {
    const varied = new Set<string>();
    const allSizes = new Set<number>();
    for (const seed of [...Array.from({ length: 80 }, (_, i) => i + 1), 2147483646, 2147483647]) {
      const questions = round(seed);
      expect(questions).toEqual(round(seed));
      expect(new Set(questions.map(q => q.id)).size).toBe(6);
      expect(new Set(questions.map(pair)).size).toBe(6);
      expect(questions.some(q => q.size === 6)).toBe(true);
      const remainders = questions.map((q, index) => {
        allSizes.add(q.size);
        expect(q.total).toBeGreaterThanOrEqual(40);
        expect(q.total).toBeLessThanOrEqual(89);
        expect(q.size).toBeGreaterThanOrEqual([3, 7, 10][Math.floor(index / 2)]);
        expect(q.size).toBeLessThanOrEqual([6, 9, 12][Math.floor(index / 2)]);
        return q.total % q.size;
      });
      expect(remainders).toContain(0);
      expect(remainders).toContain(1);
      expect(remainders.some((loose, i) => loose === questions[i].size - 1)).toBe(true);
      varied.add(remainders.map((loose, i) => !loose ? "exact" : loose === 1 ? "extra" : loose === questions[i].size - 1 ? "short" : "other").join("/"));
    }
    expect(allSizes).toEqual(new Set([3, 4, 5, 6, 7, 8, 9, 10, 11, 12]));
    expect(varied.size).toBeGreaterThan(15);
  });

  it("has no repeated pair in the next round and rejects unknown seeds or indices", () => {
    for (const seed of [1, 2, 19, 8400, 2147483646]) {
      const previous = new Set(round(seed).map(pair));
      expect(round(seed + 1).some(q => previous.has(pair(q)))).toBe(false);
    }
    for (const seed of [0, -1, 1.5, Infinity, NaN, 2147483648]) expect(() => groupExercise(seed, 0)).toThrow(RangeError);
    for (const index of [-1, 1.5, 6]) expect(() => groupExercise(1, index)).toThrow(RangeError);
  });

  it("requires all three fields and rejects noncanonical numbers before checking the mathematics", () => {
    expect(gradeGroups(first, input("", "", ""))).toEqual({ status: "empty", field: "loose" });
    expect(gradeGroups(first, input("8", "", "4"))).toEqual({ status: "empty", field: "remove" });
    expect(gradeGroups(first, input("2", "2", ""))).toEqual({ status: "empty", field: "add" });
    for (const digits of ["00", "02", "+2", "-2", " 2", "2 ", "2\n", "2\t", "2.0", "٢", "２", "1,000", "1000", "2e0"]) {
      expect(gradeGroups(first, input("2", digits, "4"))).toEqual({ status: "format", field: "remove" });
    }
    expect(gradeGroups(first, input("10", "2", " / "))).toEqual({ status: "format", field: "add" });
    expect(gradeGroups(first, input("2", "999", "4"))).toEqual({ status: "remove", field: "remove" });
  });

  it("distinguishes leftover, direction, nonminimal, and exact-zero errors", () => {
    expect(gradeGroups(first, input("6", "2", "4"))).toEqual({ status: "tooMany", field: "loose" });
    expect(gradeGroups(first, input("1", "2", "4"))).toEqual({ status: "loose", field: "loose" });
    expect(gradeGroups(first, input("2", "4", "2"))).toEqual({ status: "swapped", field: "remove" });
    expect(gradeGroups(first, input("2", "4", "4"))).toEqual({ status: "remove", field: "remove" });
    expect(gradeGroups(first, input("2", "2", "2"))).toEqual({ status: "add", field: "add" });
    expect(gradeGroups(first, input("2", "50", "4"))).toEqual({ status: "remove", field: "remove" });
    expect(gradeGroups(first, input("2", "56", "4"))).toEqual({ status: "remove", field: "remove" });
    expect(gradeGroups(first, input("2", "8", "4"))).toEqual({ status: "smaller", field: "remove" });
    expect(gradeGroups(first, input("2", "2", "10"))).toEqual({ status: "smaller", field: "add" });
    expect(gradeGroups(exact, input("0", "6", "0"))).toEqual({ status: "exact", field: "remove" });
    expect(gradeGroups(exact, input("0", "0", "6"))).toEqual({ status: "exact", field: "add" });
    expect(gradeGroups(exact, input("0", "0", "0"))).toEqual({ status: "right" });
    expect(gradeGroups(first, input("2", "2", "4"))).toEqual({ status: "right" });
    expect(gradeGroups({ ...first, total: 51 }, input("3", "3", "3"))).toEqual({ status: "right" });
  });
});
