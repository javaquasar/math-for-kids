import { describe, expect, it } from "vitest";
import { checkRule, matchesEvery, type Divisor } from "../../src/math/divisibility";
import { topics, exercise, modes, roundSize } from "../../src/content/divisibility";
import { assess, solutions, workedExample } from "../../src/learning/divisibility";

describe("Divisibility practice", () => {
  it("explains the same result as exact division, including leading zeroes in a suffix", () => {
    const divisors = new Set(topics.flat());
    expect(divisors.size).toBe(16);
    for (const d of divisors) {
      for (let n = 0; n < 10000; n++) {
        const rule = checkRule(n, d);
        if (rule.pass !== (n % d === 0)) throw new Error(n + " / " + d);
      }
    }
    expect(checkRule(4008, 8).work).toContain("008");
    expect(checkRule(1120, 7).pass).toBe(true);
    expect(matchesEvery(12, [4, 6])).toBe(true);
    expect(matchesEvery(6, [4, 6])).toBe(false);
    expect(checkRule(1001, 11).pass).toBe(true);
    expect(checkRule(9097, 11).pass).toBe(true);
    expect(() => checkRule(-1, 2)).toThrow();
    expect(() => checkRule(10, 0 as Divisor)).toThrow();
  });

  it("provides unique, solvable cases in every round and compares whole sets", () => {
    const keys = new Set<string>();
    for (const ds of topics) for (const mode of modes) {
      const prompts = new Set<string>();
      const decisions = new Set<boolean>();
      for (let i = 0; i < roundSize; i++) {
        const q = exercise(ds, mode, i);
        const answers = solutions(q);
        keys.add(q.id);
        prompts.add(JSON.stringify([q.prompt, q.options]));
        expect(assess(q, [])).toBe("empty");
        expect(answers.length).toBeGreaterThan(0);
        const { rows } = workedExample(q, answers);
        for (const row of rows) {
          expect(row.number).toBeGreaterThan(999);
          expect(row.number).toBeLessThan(10000);
          expect(row.checks.every(check => check.pass)).toEqual(row.pass);
        }
        const correct = (n: number) => ds.every(d => n % d === 0);
        if (mode === "decide") {
          decisions.add(correct(Number(q.prompt)));
          expect(answers).toEqual([Number(correct(Number(q.prompt)))]);
        } else if (mode === "pick") {
          expect(new Set(q.options).size).toBe(4);
          expect(answers).toEqual(q.options.filter(correct));
          expect(answers.length).toBeLessThan(4);
        } else if (mode === "add") {
          const n = Number(q.prompt);
          expect(correct(n + answers[0])).toBe(true);
          for (let k = 0; k < answers[0]; k++) expect(correct(n + k)).toBe(false);
        } else {
          const legal = Array.from({ length: 10 }, (_, n) => n).filter(n =>
            !(n === 0 && q.prompt.startsWith("?")) && correct(Number(q.prompt.replaceAll("?", String(n)))));
          expect(answers).toEqual(legal);
          if (mode === "one") for (const n of legal) expect(assess(q, [n])).toBe("right");
        }
        const complete = mode === "one" ? [answers[0]] : answers.toReversed();
        expect(assess(q, complete)).toBe("right");
        if (complete.length > 1) expect(assess(q, complete.slice(1))).toBe("missing");
        expect(assess(q, [-1])).not.toBe("right");
      }
      expect(prompts.size).toBe(roundSize);
      if (mode === "decide") expect(decisions.size).toBe(2);
    }
    expect(keys.size).toBe(720);
  });

  it("keeps a zero, repeated slots, non-coprime checks and one versus all distinct", () => {
    const q = { ...exercise([3], "all", 0), prompt: "1?1?" };
    expect(solutions(q)).toEqual([2, 5, 8]);
    expect(assess(q, [2, 2, 8])).not.toBe("right");
    expect(assess(q, [2, 5, 8, 9])).toBe("wrong");
    expect(assess({ ...q, mode: "one" }, [5, 8])).not.toBe("right");
    expect(solutions({ ...q, prompt: "?300" })).toEqual([3, 6, 9]);
    expect(assess({ ...q, prompt: "300?" }, [0])).toBe("missing");
    expect(solutions({ ...exercise([4, 6], "add", 0), prompt: "1212" })).toEqual([0]);
  });
});
