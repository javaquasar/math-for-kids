import { describe, expect, it } from "vitest";
import { divisors } from "../../src/math/divisibility";
import { demonstration, prediction } from "../../src/math/divisibility-lessons";
import { explain } from "../../src/learning/divisibility-prediction";
import { startBook, activeRounds, question, freshRound, swapRounds, changeRound } from "../../src/learning/divisibility-rounds";
import { modes, topics } from "../../src/content/divisibility";

describe("Illustrated divisibility lessons", () => {
  it("keeps all prediction numbers out of every illustrated explanation", () => {
    const visible = new Set<number>();
    const trials = new Set<number>();
    for (const d of divisors) {
      const demo = demonstration(d);
      visible.add(demo.number);
      const work = [...demo.steps, ...demo.checks.map(c => c.work)].join(" ");
      for (const n of work.match(/\d+/g) ?? []) visible.add(Number(n));
      for (let i = 0; i < 4; i++) trials.add(prediction(d, i));
    }
    expect(trials.size).toBe(64);
    expect([...trials].filter(n => visible.has(n))).toEqual([]);
  });

  it("shows padded endings, alternating signs and repeated reductions", () => {
    const eight = demonstration(8);
    expect(eight.tiles.filter(t => t.marked).map(t => t.digit).join("")).toBe("048");
    const eleven = demonstration(11);
    expect(eleven.tiles.map(t => t.label)).toEqual(["−", "+", "−", "+"]);
    expect(eleven.checks[0].work).toContain("(9 + 8) − (3 + 3) = 11");
    expect(demonstration(7).checks[0].work).toContain("947 − 2 × 8 = 931 → 93 − 2 × 1 = 91");
  });

  for (const d of divisors) it(`explains ÷ ${d} with a separate prediction in each direction`, () => {
    const demo = demonstration(d);
    expect(demo.number % d).toBe(0);
    expect(demo.number).toBeGreaterThanOrEqual(9000);
    expect(demo.number).toBeLessThan(10000);
    expect(demo.steps.length).toBeGreaterThan(1);
    const predictions = Array.from({ length: 4 }, (_, i) => prediction(d, i));
    expect(new Set(predictions).size).toBe(4);
    expect(predictions).not.toContain(demo.number);
    expect(predictions.map(n => n % d === 0)).toContain(true);
    expect(predictions.map(n => n % d === 0)).toContain(false);
    for (const n of predictions) {
      expect(n).toBeGreaterThanOrEqual(9000);
      expect(n).toBeLessThan(10000);
      for (const answer of [true, false]) {
        const result = explain(n, d, answer);
        expect(result.correct).toBe(answer === (n % d === 0));
        expect(result.checks.every(c => c.pass)).toBe(n % d === 0);
      }
    }
  });
});

describe("Divisibility rounds", () => {
  it("keeps the previous draft and position when changing round or level", () => {
    const draft = { choices: [4], hint: true, input: "", phase: "open" };
    const slices = { "divisibility-position-v1": { topic: 19, mode: "all", index: 3 },
      "divisibility-v1/4-6/all/3": draft, "divisibility-v1/2/one/1": draft };
    const book = startBook(slices, 77);
    expect(question(book).id).toBe("4-6/all/3");
    expect(activeRounds(book).current.drafts[3]).toEqual(draft);
    expect(question({ ...book, level: 2 }).prompt).toHaveLength(5);
    expect(question({ ...book, topic: 0, mode: "one" }).id).toBe("2/one/1");
    const fresh = freshRound(book);
    expect(question(fresh).id).toMatch(/^v4\//);
    expect(question(swapRounds(fresh))).toEqual(question(book));
    expect(activeRounds(swapRounds(fresh)).current.drafts[3]).toEqual(draft);
    expect(activeRounds(freshRound(fresh)).previous).toEqual(activeRounds(fresh).current);
    expect(slices["divisibility-position-v1"].index).toBe(3);
  });

  it("starts from a saved v1 draft even without a position", () => {
    const old = startBook({ "divisibility-v1/3/add/4": { input: "2" } }, 8);
    expect(question(old).id).toBe("3/add/4");
    expect(question({ ...old, topic: 2 }).id).toMatch(/^v4\//);
  });

  it("changes the first task and keeps exactly two rounds per selection", () => {
    for (const topic of topics.keys()) for (const mode of modes) for (const level of [1, 2, 3] as const) {
      const book = { ...startBook({}, 2147483647), topic, mode, level };
      const a = question(book);
      const next = freshRound(changeRound(book, { index: 4 }));
      const b = question(next);
      expect([a.prompt, a.options]).not.toEqual([b.prompt, b.options]);
      expect(activeRounds(next).current.index).toBe(0);
      expect(activeRounds(swapRounds(next)).current.index).toBe(4);
      expect(Object.keys(freshRound(next).groups)).toHaveLength(1);
    }
  });
});
