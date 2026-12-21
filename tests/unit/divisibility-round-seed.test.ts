import { describe, expect, it } from "vitest";
import { modes, topics } from "../../src/content/divisibility";
import { solutionExercise, intervalContrast } from "../../src/content/divisibility-solutions";
import { testRelation } from "../../src/math/divisibility-solutions";
import { nextRoundSeed, promptKeys } from "../../src/learning/divisibility-round-seed";
import { activeRounds, changeRound, freshRound, question, selectPractice, startBook, swapRounds, type Book } from "../../src/learning/divisibility-rounds";
import { initialLab, labExercise, moveLab, newLab, selectLab, swapLab, type LabBook } from "../../src/learning/divisibility-lab-book";
import { mixedExercise } from "../../src/content/divisibility-mixed";
import { freshMixed, initialMixed, swapMixed, type MixedBook } from "../../src/learning/divisibility-mixed-book";

describe("D14 choosing a replacement round", () => {
  it("checks all positions, wraps at the last seed and ignores presentation order", () => {
    const prompts = ["A", "B", "C", "D", "E", "F"];
    expect(nextRoundSeed(2147483647, prompts, seed => [
      "G", "H", "I", "J", "K", seed === 1 ? "A" : seed === 2 ? "R" : "L",
    ], ["M", "N", "O", "P", "Q", "R"])).toBe(3);
  });

  it("uses at most 32 candidates and resolves exhaustion by retained overlap, displaced overlap and earliest seed", () => {
    const tried: number[] = [];
    const seed = nextRoundSeed(20, ["A", "B", "C", "D", "E", "F"], n => {
      tried.push(n);
      if (n === 23) return ["G", "H", "I", "J", "K", "L"];
      if (n === 41 || n === 52) return ["G", "M", "N", "O", "P", "Q"];
      return ["A", "M", "N", "O", "P", "Q"];
    }, ["G", "H", "I", "J", "K", "L"]);
    expect(seed).toBe(41);
    expect(tried).toHaveLength(32);
    expect(tried.at(-1)).toBe(52);
  });

  it("pins the implicit unedited historical prompt before a settings change", () => {
    const old: Book = { topic: 0, mode: "all", level: 1, seed: 1, groups: {} };
    const away = selectPractice(old, { topic: 8, mode: "pick", level: 1 });
    expect(activeRounds(away).current.generator).toBe(3);
    const back = selectPractice(away, { topic: 0, mode: "all", level: 1 });
    expect(question(back)).toEqual(question(old));
    expect(question(back).prompt).toBe("75?8");
    expect(question(swapRounds(freshRound(back)))).toEqual(question(old));
    const legacy: LabBook = { mode: "combine", topic: 16, level: 1, goal: "any", rounds: {} };
    const changed = selectLab(legacy, { topic: 17, level: 1, goal: "any" });
    expect(labExercise(changed).id).toContain("d3/v2/");
    const original = selectLab(changed, { topic: 16, level: 1, goal: "any" });
    expect(labExercise(original)).toMatchObject({ prompt: "6?98" });
    expect(labExercise(swapLab(newLab(original)))).toEqual(labExercise(legacy));
  });

  function check<B>(book: B, fresh: (b: B) => B, swap: (b: B) => B, key: (b: B, index: number) => string) {
    const second = fresh(book);
    const keys = (b: B) => promptKeys(index => key(b, index));
    const prior = new Set([...keys(book), ...keys(second)]);
    expect(prior.size).toBe(12);
    for (const next of [fresh(second), fresh(swap(second))]) {
      expect(keys(next).filter(id => prior.has(id))).toEqual([]);
    }
  }

  it("compares full practice, lab and mixed rounds on both navigation paths", () => {
    for (const mode of modes) for (const topic of [0, 8, 16, 23]) {
      const book = { ...startBook({}, 2147483647), topic, mode };
      check<Book>(book, freshRound, swapRounds, (b, index) => {
        const { current } = activeRounds(b);
        expect(current.generator).toBe(3);
        const task = question(changeRound(b, { index }));
        return task.prompt || task.options.toSorted().join();
      });
    }
    for (const mode of ["combine", "build"] as const) {
      const book = { ...initialLab(mode), topic: topics.length - 1 };
      check(book, newLab, swapLab, (b, index) => {
        const q = labExercise(moveLab(b, index));
        return "prompt" in q ? q.prompt : q.tiles.toSorted().join();
      });
    }
    check<MixedBook>(initialMixed(), freshMixed, swapMixed, (b, index) => {
      const q = mixedExercise(b.current.seed, index);
      return [q.number, q.target, ...q.options.toSorted()].join();
    });
  });
});

it("keeps the impossible ending separate and classifies every generated three-divisor family", () => {
  const example = solutionExercise(1, 1);
  const contrast = intervalContrast(example)!;
  expect(contrast.before).toBeLessThan(example.low);
  expect(contrast.after).toBeGreaterThan(example.high);
  for (const n of [contrast.before, contrast.after]) {
    expect(n % 10).toBe(example.digit);
    expect(example.divisors.every(d => n % d === 0)).toBe(true);
  }
  expect(contrast.otherDigit).toBe(5);
  expect(contrast.otherTests).toEqual([2, 3]);
  const families = new Set<string>();
  for (let seed = 1; seed <= 128; seed++) for (const i of [3, 4, 5]) {
    const tests = solutionExercise(seed, i).divisors;
    families.add(tests.join());
    const relation = testRelation(tests);
    const redundant = tests.some(d => tests.some(other => d !== other && other % d === 0));
    expect(relation.kind).toBe(redundant ? "overlap" : "independent");
    if (relation.kind === "overlap") expect(relation.stronger).toBe(relation.implied * relation.times);
  }
  expect(families.has("3,4,8")).toBe(true);
  expect(families.has("2,3,4")).toBe(true);
});
