import { describe, expect, it } from "vitest";
import { generateExercise, topics, type Exercise } from "../../src/content/divisibility";
import { mixedExercise } from "../../src/content/divisibility-mixed";
import { digitProof, reveal, type Draft } from "../../src/learning/divisibility";
import { followUpFor } from "../../src/learning/divisibility-followup";
import { contrastChecks } from "../../src/math/divisibility-followup";
import { numberChecks } from "../../src/math/divisibility-lab";

const example = generateExercise([2, 3], "all", 0, 1, 1);
const empty: Draft = { phase: "open", hint: false, choices: [], input: "" };

describe("D13 digit explanations", () => {
  it("preserves the answer before reveal without changing the saved solution or guessing an old choice", () => {
    expect(example.prompt).toBe("6?98");
    const prior: Draft = { ...empty, phase: "wrong", choices: [7, 0, 1] };
    const worked = reveal(example, prior);
    expect(prior.choices).toEqual([7, 0, 1]);
    expect(worked.choices).toEqual([1, 4, 7]);
    expect(reveal(example, worked)).toBe(worked);
    expect(digitProof(example, structuredClone(worked))).toMatchObject({
      original: [0, 1, 7], valid: [1, 4, 7], missing: [4], extra: [0], invariant: 2,
    });
    const legacy = { ...worked, originalChoices: undefined };
    expect(digitProof(example, legacy).original).toBeUndefined();
    expect(digitProof(example, legacy).rows.every(row => row.chosen === undefined)).toBe(true);
    expect(digitProof(example, reveal(example, empty)).original).toEqual([]);
    expect(digitProof(example, { ...empty, phase: "right", choices: [4, 1, 7] }).original).toEqual([1, 4, 7]);
    expect(reveal({ ...example, mode: "one" }, empty)).not.toHaveProperty("originalChoices");
  });

  it("accounts for all ten digits, including leading and linked gaps, across every topic and level", () => {
    const cases: Exercise[] = [];
    for (const ds of topics) for (const level of [1, 2, 3] as const) {
      for (let i = 0; i < 6; i++) cases.push(generateExercise(ds, "all", i, level, 8));
    }
    let all = false, leading = false, linked = false;
    for (const q of cases) {
      const proof = digitProof(q, reveal(q, empty));
      const valid: number[] = [];
      expect(proof.rows).toHaveLength(10);
      for (let digit = 0; digit < 10; digit++) {
        const digits = q.prompt.replaceAll("?", String(digit));
        const n = Number(digits);
        const outcome = digits.startsWith("0") ? "leading" : q.ds.every(d => n % d === 0) ? "pass" : "fail";
        if (outcome === "pass") valid.push(digit);
        expect(proof.rows[digit]).toMatchObject({ digit, outcome, number: outcome === "leading" ? null : n });
      }
      expect(proof.valid).toEqual(valid);
      all ||= valid.length === 10;
      leading ||= q.prompt.startsWith("?");
      linked ||= q.prompt.split("?").length === 3;
    }
    expect({ all, leading, linked }).toEqual({ all: true, leading: true, linked: true });
  });
});

describe("D13 rule comparisons", () => {
  it("separates the common step from the two endings, including padded zeros", () => {
    const { shared, decisions } = contrastChecks(9756, numberChecks([12, 15], 9756));
    expect(shared).toMatchObject({ divisor: 3, pass: true });
    expect(decisions.map(row => row.reasons)).toMatchObject([
      [{ value: "56", test: { divisor: 4, pass: true } }],
      [{ value: "6", test: { divisor: 5, pass: false } }],
    ]);
    const padded = contrastChecks(1008, numberChecks([8, 5], 1008));
    expect(padded.decisions[0].reasons[0].value).toBe("008");
  });

  it("shows a calculation when there is no ending to highlight", () => {
    const { decisions } = contrastChecks(9002, numberChecks([7, 9], 9002));
    expect(decisions.map(row => row.reasons[0].equation)).toEqual(["9002 = 1286 × 7", "9002 = 1000 × 9 + 2"]);
  });

  it("supports generated pairs in either order and identifies a true reason for each verdict", () => {
    for (let seed = 1; seed <= 32; seed++) for (let i = 0; i < 6; i++) {
      const q = mixedExercise(seed, i);
      const selected = q.options.filter(d => q.number % d === 0);
      for (const rule of q.rules.filter(d => d !== q.target)) {
        const task = followUpFor(q, selected, rule)!;
        const { number, options } = task;
        const { shared, decisions } = contrastChecks(number, numberChecks(options, number));
        if (shared) expect(number % shared.divisor).toBe(0);
        for (const row of decisions) {
          expect(row.pass).toBe(number % row.divisor === 0);
          expect(row.reasons.length).toBeGreaterThan(0);
          for (const { test, value } of row.reasons) {
            expect(test.pass).toBe(row.pass);
            expect(Number(value) % test.divisor === 0).toBe(row.pass);
          }
          if (row.pass) {
            const explained = [...row.reasons.map(reason => reason.test.divisor), shared?.divisor];
            expect(row.checks.every(check => explained.includes(check.divisor))).toBe(true);
          }
        }
      }
    }
  });
});
