import { describe, expect, it } from "vitest";
import { generateExercise, topics } from "../../src/content/divisibility";
import { groupExercise } from "../../src/content/divisibility-groups";
import { buildExercise, buildGoals, splitExercise } from "../../src/content/divisibility-lab";
import { solutionExercise } from "../../src/content/divisibility-solutions";
import { storyExercise } from "../../src/content/divisibility-stories";
import { groupRounds } from "../../src/learning/divisibility-groups-book";
import { splitAnswer } from "../../src/learning/divisibility-lab";
import { initialLab, labExercise, newLab, selectLab, swapLab, type LabBook } from "../../src/learning/divisibility-lab-book";
import { hasAssignment } from "../../src/math/divisibility-lab";
import { gradeSolutions } from "../../src/learning/divisibility-solutions";
import { solutionRounds } from "../../src/learning/divisibility-solutions-book";
import { storyRounds } from "../../src/learning/divisibility-stories-book";
import type { workbookRounds } from "../../src/learning/divisibility-workbook";

const indices = [0, 1, 2, 3, 4, 5];
const maxSeed = 2147483647;
const seeds = [1, 2, 13, 132, 538, maxSeed];
const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const fits = (value: number, tests: readonly number[]) => tests.every(d => value % d === 0);
const fill = (pattern: string, digit: number) => Number(pattern.replaceAll("?", String(digit)));
const legal = (pattern: string, digit: number) => digit !== 0 || !pattern.startsWith("?");
const matches = (pattern: string, tests: readonly number[]) => digits.filter(d => legal(pattern, d) && fits(fill(pattern, d), tests));

describe("D14 mathematics on newly issued rounds", () => {
  it("limits level-one gap rounds to one unconstrained example for 2, 5 and 10", () => {
    for (const seed of seeds) for (const divisor of [2, 5, 10] as const) for (const mode of ["one", "all"] as const) {
      const prompts = indices.map(i => generateExercise([divisor], mode, i, 1, seed, 3).prompt);
      expect(prompts.every(prompt => matches(prompt, [divisor]).length > 0)).toBe(true);
      expect(prompts.filter(prompt => matches(prompt, [divisor]).length === 10).length).toBeLessThanOrEqual(1);
    }
  });

  it("puts a one-zero miss in every sampled decision or selection round for 100", () => {
    for (const seed of seeds) for (const level of [1, 2, 3] as const) for (const mode of ["decide", "pick"] as const) {
      const choices = indices.flatMap(i => {
        const q = generateExercise([100], mode, i, level, seed, 3);
        return mode === "decide" ? [Number(q.prompt)] : q.options;
      });
      expect(choices.some(value => value % 10 === 0 && value % 100 !== 0), `${seed}/${level}/${mode}`).toBe(true);
    }
  });

  it("retains the old collision and separates freshly paired D1/D3 starts, with exact partial sets", () => {
    expect(generateExercise([2, 3], "all", 0, 1, 1).prompt).toBe("6?98");
    const old = splitExercise([2, 3], 0, 1, 1);
    expect(old.prompt).toBe("6?98");
    expect(splitExercise([4, 6], 0, 1, 1, 2).prompt).toBe("24?2");
    expect(splitAnswer(old).sets).toEqual([
      { divisor: 2, digits },
      { divisor: 3, digits: [1, 4, 7] },
    ]);
    expect(splitAnswer(old).joint).toEqual([1, 4, 7]);
    for (const ds of topics.filter(group => group.length > 1)) {
      for (const level of [1, 2, 3] as const) for (const seed of seeds) {
        const first = splitExercise(ds, 0, level, seed, 2);
        if (!(ds.join("-") === "4-6" && level === 1 && seed === 1)) {
          expect(first.prompt, `${ds}/${level}/${seed}`).not.toBe(generateExercise(ds, "all", 0, level, seed, 3).prompt);
        }
        for (const i of indices) {
          const q = splitExercise(ds, i, level, seed, 2);
          const answer = splitAnswer(q);
          expect(answer.sets).toEqual(ds.map(divisor => ({ divisor, digits: matches(q.prompt, [divisor]) })));
          expect(answer.joint).toEqual(matches(q.prompt, ds));
          expect(answer.joint.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it("enumerates all D8 solutions independently, including endpoints and overlapping tests", () => {
    for (const seed of seeds) for (const i of indices) {
      const q = solutionExercise(seed, i);
      const eligible = Array.from({ length: q.high - q.low + 1 }, (_, step) => step + q.low)
        .filter(n => n % 10 === q.digit && fits(n, q.divisors));
      expect(gradeSolutions(q, eligible.toReversed(), eligible.length === 0).status).toBe("right");
      if (eligible.length) {
        expect(gradeSolutions(q, eligible.slice(1), false).status).toBe(eligible.length === 1 ? "empty" : "missing");
      }
    }
    const starter = solutionExercise(1, 0);
    expect(gradeSolutions({ ...starter, low: 1344, high: 1404 }, [1404, 1344], false).status).toBe("right");
    const empty = solutionExercise(1, 1);
    expect(gradeSolutions(empty, [], true).status).toBe("right");
    expect([1344, 1404].every(n => n % 10 === empty.digit && fits(n, empty.divisors))).toBe(true);
  });
});

function assertDisjointRounds<D extends { checked: boolean }>(
  rounds: ReturnType<typeof workbookRounds<D>>,
  seed: number,
  signature: (seed: number, index: number) => string,
) {
  const first = { current: { seed, index: 4, drafts: {} }, latest: seed };
  const second = rounds.fresh(first);
  const fromSecond = rounds.fresh(second);
  const reopened = rounds.swap(second);
  const fromFirst = rounds.fresh(reopened);
  const questions = (activeSeed: number) => new Set(indices.map(index => signature(activeSeed, index)));
  const prior = questions(first.current.seed);
  const newer = questions(second.current.seed);
  expect(prior.size).toBe(6);
  expect(newer.size).toBe(6);
  expect([...newer].filter(value => prior.has(value))).toEqual([]);
  expect(reopened.current).toEqual(first.current);
  for (const third of [fromSecond, fromFirst]) {
    expect(third.current.seed).toBeGreaterThan(0);
    expect(third.current.seed).toBeLessThanOrEqual(maxSeed);
    const fresh = questions(third.current.seed);
    expect(fresh.size).toBe(6);
    expect([...fresh].filter(value => prior.has(value) || newer.has(value))).toEqual([]);
  }
  expect(rounds.swap(fromFirst).current).toEqual(first.current);
  expect(rounds.swap(fromSecond).current).toEqual(second.current);
}

describe("D14 mathematical identities across ordinary, swap and wrap transitions", () => {
  it("keeps all six D7 totals and sizes distinct after revisiting the seed-13 round", () => {
    for (const seed of [13, maxSeed - 1, maxSeed]) {
      assertDisjointRounds(groupRounds, seed, (s, i) => {
        const { total, size } = groupExercise(s, i);
        return `${total}/${size}`;
      });
    }
  });

  it("keeps all six D8 intervals, endings and conditions distinct from seed 538", () => {
    for (const seed of [538, maxSeed - 1, maxSeed]) {
      assertDisjointRounds(solutionRounds, seed, (s, i) => {
        const { low, high, digit, divisors } = solutionExercise(s, i);
        return `${low}/${high}/${digit}/${divisors.toSorted((a, b) => a - b).join("-")}`;
      });
    }
  });

  it("keeps all six D9 start values, group conditions and directions distinct from seed 132", () => {
    for (const seed of [132, maxSeed - 1, maxSeed]) {
      assertDisjointRounds(storyRounds, seed, (s, i) => {
        const { start, sizes, direction } = storyExercise(s, i);
        return `${start}/${sizes.toSorted((a, b) => a - b).join("-")}/${direction}`;
      });
    }
  });
});

describe("Informative rounds in D1 generator 4 and D4 generator 2", () => {
  const levels = [1, 2, 3] as const;
  const sample = [...Array.from({ length: 40 }, (_, i) => i + 1), 538, maxSeed - 1, maxSeed];
  const everyLegal = (pattern: string, tests: readonly number[]) =>
    matches(pattern, tests).length === (pattern.startsWith("?") ? 9 : 10);

  it("asks at most one question per round where every legal digit works, for all topics and levels", () => {
    for (const ds of topics) for (const mode of ["one", "all"] as const) for (const level of levels) for (const seed of sample) {
      const prompts = indices.map(i => generateExercise(ds, mode, i, level, seed, 4).prompt);
      const context = `${ds}/${mode}/${level}/${seed}`;
      expect(new Set(prompts).size, context).toBe(6);
      expect(prompts.every(prompt => matches(prompt, ds).length > 0), context).toBe(true);
      expect(prompts.filter(prompt => everyLegal(prompt, ds)).length, context).toBeLessThanOrEqual(1);
      if (level > 1) expect(prompts.some(prompt => prompt.startsWith("?")), context).toBe(true);
      const linked = prompts.filter(prompt => prompt.split("?").length > 2).length;
      expect(linked, context).toBe(mode === "one" || level === 1 ? 0 : level === 2 ? 3 : 6);
    }
  });

  it("gives every set of tiles for 7 a solution and leaves the other topics as they were", () => {
    for (const goal of buildGoals) for (const level of levels) for (const seed of sample) {
      const sets = indices.map(i => buildExercise([7], goal, i, level, seed, 2).tiles);
      expect(sets.every(tiles => hasAssignment(tiles, [7])), `${goal}/${level}/${seed}`).toBe(true);
      expect(new Set(sets.map(tiles => tiles.toSorted().join())).size).toBe(6);
    }
    for (const ds of topics.filter(topic => topic.join() !== "7")) for (const goal of buildGoals) for (const i of indices) {
      expect(buildExercise(ds, goal, i, 2, 13, 2).tiles).toEqual(buildExercise(ds, goal, i, 2, 13).tiles);
    }
  });

  it("reopens an issued impossible set for 7 and uses the newer generator only for new rounds", () => {
    const topic = topics.findIndex(ds => ds.join() === "7");
    const impossible = indices.find(i => !hasAssignment(buildExercise([7], "any", i, 1, 1).tiles, [7]))!;
    const old: LabBook = { mode: "build", topic, level: 1, goal: "any", rounds: {
      "build/7/1/any": { current: { seed: 1, index: impossible, drafts: {} }, latest: 1 },
    } };
    const issued = labExercise(old);
    expect(issued).toEqual(buildExercise([7], "any", impossible, 1, 1));
    const fresh = newLab(old);
    expect(labExercise(fresh).id).toMatch(/^d4\/v2\//);
    expect(labExercise(swapLab(fresh))).toEqual(issued);
    const implicit: LabBook = { ...old, rounds: {} };
    const away = selectLab(implicit, { topic: 0, level: 1, goal: "any" });
    expect(labExercise(away).id).toMatch(/^d4\/v2\//);
    expect(labExercise(selectLab(away, { topic, level: 1, goal: "any" }))).toEqual(labExercise(implicit));
    expect(labExercise(selectLab(initialLab("build"), { topic, level: 1, goal: "any" })).id).toMatch(/^d4\/v2\//);
  });
});
