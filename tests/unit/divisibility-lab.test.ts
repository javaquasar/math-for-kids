import { describe, expect, it } from "vitest";
import { type Level, roundSize, topics } from "../../src/content/divisibility";
import { buildExercise, buildGoals, splitExercise, splitTopics, type BuildExercise } from "../../src/content/divisibility-lab";
import { assessBuild, assessSplit, buildAnswer, buildChecks, numberChecks, splitAnswer } from "../../src/learning/divisibility-lab";

const levels = [1, 2, 3] as const;
const seeds = [1, 2, 2147483647];

// Iterate lexicographic permutations by swapping the pivot and reversing the tail.
// This oracle is independent of the digit-count search in the Math Engine.
function oracle(tiles: readonly number[]) {
  const digits = [...tiles].sort((a, b) => a - b);
  const legal: number[] = [];
  for (;;) {
    if (digits[0] !== 0) legal.push(Number(digits.join("")));
    let pivot = digits.length - 2;
    while (pivot >= 0 && digits[pivot] >= digits[pivot + 1]) pivot--;
    if (pivot < 0) return legal;
    let successor = digits.length - 1;
    while (digits[successor] <= digits[pivot]) successor--;
    [digits[pivot], digits[successor]] = [digits[successor], digits[pivot]];
    digits.splice(pivot + 1, digits.length, ...digits.slice(pivot + 1).reverse());
  }
}

const key = (tiles: readonly number[]) => [...tiles].sort((a, b) => a - b).join("");

function orderFor(tiles: readonly number[], n: number) {
  const used = new Set<number>();
  return [...String(n)].map(digit => {
    const index = tiles.findIndex((tile, position) => !used.has(position) && tile === Number(digit));
    if (index < 0) throw new Error("Witness does not use all tiles");
    used.add(index);
    return index;
  });
}

describe("D3 complete separate sets and intersection", () => {
  it("keeps the first 4 and 6 case and distinguishes missing from extra selections", () => {
    const q = splitExercise([4, 6], 0, 1, 1);
    expect(q.prompt).toBe("24?2");
    const { sets, joint, rows } = splitAnswer(q);
    expect(sets).toEqual([{ divisor: 4, digits: [1, 3, 5, 7, 9] }, { divisor: 6, digits: [1, 4, 7] }]);
    expect(joint).toEqual([1, 7]);
    expect(assessSplit(q, [], 4)).toBe("empty");
    expect(assessSplit(q, [1, 7], 4)).toBe("missing");
    expect(assessSplit(q, [1, 2], 4)).toBe("extra");
    expect(assessSplit(q, [1, 1])).toBe("invalid");
    expect(assessSplit(q, [7, 1])).toBe("right");
    expect(rows[4].sets[1].checks.map(check => check.divisor)).toEqual([2, 3]);
    expect(splitAnswer({ ...q, prompt: "?4?2" }).rows[0].number).toBeNull();
  });

  it("uses six solvable, reproducible cases in each compound round and checks every digit independently", () => {
    expect(splitTopics).toHaveLength(8);
    for (const ds of splitTopics) for (const level of levels) for (const seed of seeds) {
      const round = Array.from({ length: roundSize }, (_, index) => splitExercise(ds, index, level, seed));
      const context = `${ds}/${level}/${seed}`;
      expect(new Set(round.map(q => q.prompt)).size, context).toBe(6);
      expect(new Set(round.map(q => q.id)).size, context).toBe(6);
      expect(splitExercise(ds, 0, level, seed), context).toEqual(round[0]);
      expect(round.every(q => q.prompt.length === level + 3), context).toBe(true);
      if (level > 1) expect(round.some(q => q.prompt.startsWith("?")), context).toBe(true);
      const linked = round.filter(q => q.prompt.match(/\?/g)!.length > 1).length;
      expect(linked, context).toBe(level === 1 ? 0 : level === 2 ? 3 : 6);
      for (const q of round) {
        expect(Object.keys(q).sort(), context).toEqual(["ds", "id", "prompt"]);
        const values = Array.from({ length: 10 }, (_, digit) => q.prompt.startsWith("?") && digit === 0
          ? null : Number(q.prompt.replaceAll("?", String(digit))));
        const { sets, joint, rows } = splitAnswer(q);
        expect(sets.map(({ digits }) => digits), context).toEqual(ds.map(divisor => values.flatMap((n, idx) =>
          n !== null && n % divisor === 0 ? [idx] : [])));
        expect(joint, context).toEqual(values.flatMap((n, idx) => n !== null && ds.every(d => n % d === 0) ? [idx] : []));
        expect(joint, context).not.toHaveLength(0);
        expect(assessSplit(q, joint), context).toBe("right");
        for (const { number, sets } of rows) if (number !== null) {
          expect(sets.map(({ pass }) => pass), context).toEqual(ds.map(d => number % d === 0));
        }
      }
    }
  });
});

describe("D4 constructions from all digit tiles", () => {
  const q = { id: "fixed", ds: [4], goal: "any", tiles: [0, 1, 1, 2] } as const satisfies BuildExercise;

  it("treats identical tiles as distinct copies and distinguishes construction errors and extremes", () => {
    expect(buildAnswer(q)).toMatchObject({ legal: 9, passing: 2, minimum: 1012, maximum: 1120, witness: 1012 });
    expect(assessBuild(q, [])).toBe("empty");
    expect(assessBuild(q, [1, 2])).toBe("partial");
    expect(assessBuild(q, [1, 2, 0, 4])).toBe("invalid");
    expect(assessBuild(q, [1, 1, 0, 3])).toBe("duplicate");
    expect(assessBuild(q, [0, 1, 2, 3])).toBe("leading-zero");
    expect(assessBuild(q, [1, 2, 0, 3])).toBe("wrong");
    expect(assessBuild(q, [1, 0, 2, 3])).toBe("right");
    expect(assessBuild({ ...q, goal: "largest" }, [1, 0, 2, 3])).toBe("not-extreme");
    expect(assessBuild({ ...q, goal: "smallest" }, [1, 2, 3, 0])).toBe("not-extreme");
    expect(assessBuild(q, [], true)).toBe("possible");
    expect(buildChecks(q, [1, 2])).toBeNull();
    expect(buildChecks(q, [1, 2, 0, 3])).toEqual(numberChecks(q.ds, 1102));
    const impossible = { ...q, ds: [4, 6] } as const;
    expect(assessBuild(impossible, [], true)).toBe("right");
    expect(buildAnswer(impossible)).toMatchObject({ legal: 9, passing: 0, minimum: null, maximum: null, witness: null,
      filters: [{ divisor: 4, passing: 2 }, { divisor: 6, passing: 0 }] });
  });

  it("checks every distinct legal permutation in all topics, goals and levels, including impossible rounds", () => {
    for (const ds of topics) for (const goal of buildGoals) for (const level of levels) for (const seed of seeds) {
      const data = Array.from({ length: roundSize }, (_, i) => buildExercise(ds, goal, i, level, seed));
      const context = `${ds}/${goal}/${level}/${seed}`;
      expect(new Set(data.map(q => key(q.tiles))).size, context).toBe(6);
      expect(new Set(data.map(q => q.id)).size, context).toBe(6);
      expect(buildExercise(ds, goal, 0, level, seed), context).toEqual(data[0]);
      let impossible = 0;
      for (const q of data) {
        expect(Object.keys(q).sort(), context).toEqual(["ds", "goal", "id", "tiles"]);
        expect(q.tiles.length, context).toBe(level + 3);
        if (level === 1) expect(q.tiles.includes(9), context).toBe(false);
        const legal = oracle(q.tiles);
        const proof = buildAnswer(q);
        const pass = legal.filter(n => ds.every(d => n % d === 0));
        expect(proof.legal, context).toBe(legal.length);
        expect(proof.passing, context).toBe(pass.length);
        expect(proof.minimum, context).toBe(pass[0] ?? null);
        expect(proof.maximum, context).toBe(pass.at(-1) ?? null);
        expect(proof.filters, context).toEqual(ds.map((divisor, index) => ({ divisor,
          passing: legal.filter(n => ds.slice(0, index + 1).every(d => n % d === 0)).length })));
        expect(proof.endings, context).toEqual([...new Set(q.tiles)].sort((a, b) => a - b).map(digit => ({ digit,
          legal: legal.filter(value => value % 10 === digit).length, passing: pass.filter(value => value % 10 === digit).length })));
        expect(legal, context).not.toHaveLength(0);
        if (ds.length === 1 && (ds[0] === 3 || ds[0] === 9)) expect([0, legal.length], context).toContain(pass.length);
        if (!pass.length) {
          impossible++;
          expect(proof.witness, context).toBeNull();
          expect(assessBuild(q, [], true), context).toBe("right");
        } else {
          expect(proof.witness, context).toBe(goal === "largest" ? pass.at(-1) : pass[0]);
          expect(assessBuild(q, orderFor(q.tiles, proof.witness!), false), context).toBe("right");
        }
      }
      expect([1, 2], context).toContain(impossible);
    }
  }, 20000);

  it("changes the raw first puzzle for consecutive seeds and rejects unknown boundaries", () => {
    for (const ds of splitTopics) for (const level of levels) {
      expect(splitExercise(ds, 0, level, 1).prompt).not.toBe(splitExercise(ds, 0, level, 2).prompt);
    }
    for (const ds of topics) for (const goal of buildGoals) for (const level of levels) {
      expect(key(buildExercise(ds, goal, 0, level, 1).tiles)).not.toBe(key(buildExercise(ds, goal, 0, level, 2).tiles));
    }
    expect(() => splitExercise([2], 0, 1, 1)).toThrow(RangeError);
    expect(() => splitExercise([4, 6], -1, 1, 1)).toThrow(RangeError);
    expect(() => buildExercise([2], "any", 6, 1, 1)).toThrow(RangeError);
    expect(() => buildExercise([2], "any", 0, 4 as Level, 1)).toThrow(RangeError);
    for (const seed of [0, -1, Infinity, NaN, 2147483648]) {
      expect(() => buildExercise([2], "any", 0, 1, seed)).toThrow(RangeError);
    }
  });
});
