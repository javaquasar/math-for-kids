import { describe, expect, it } from "vitest";
import { classifications, completions, counters, modes, reasonCase } from "../../src/content/reasoning";
import { counterVerdict, gradeReason, initialResponse, solvedResponse } from "../../src/learning/reasoning";
import { classified, completedDigits } from "../../src/math/reasoning";

describe("D5 reasoning", () => {
  it("uses the same thirty identities and answers across all editions", () => {
    const ids = new Set<string>();
    for (const mode of modes) for (let i = 0; i < 6; i++) {
      const q = reasonCase(mode, i, "en");
      ids.add(q.id);
      for (const locale of ["en", "uk", "ru"] as const) {
        const local = reasonCase(mode, i, locale);
        expect(local.id).toBe(q.id);
        expect(local.prompt).toBeTruthy();
        expect(new Set(local.reasons).size).toBe(mode === "counter" ? 0 : 3);
        expect(gradeReason(mode, i, initialResponse)).toBe("empty");
        const answer = solvedResponse(mode, i);
        expect(gradeReason(mode, i, answer)).toBe("right");
        if (mode === "counter") continue;
        expect(gradeReason(mode, i, { ...answer, reason: null })).toBe("empty");
        for (const reason of [0, 1, 2]) {
          expect(gradeReason(mode, i, { ...answer, reason })).toBe(reason === answer.reason ? "right" : "reason");
        }
      }
    }
    expect(ids.size).toBe(30);
  });

  it("requires a correct classification even when the reason is valid", () => {
    for (let i = 0; i < 6; i++) {
      const expected = solvedResponse("classify", i);
      for (const choice of [0, 1, 2]) {
        expect(gradeReason("classify", i, { ...expected, choice })).toBe(choice === expected.choice ? "right" : "choice");
      }
    }
  });

  it("accepts every valid counterexample, including a noncanonical one, and distinguishes both failure modes", () => {
    for (const q of counters) {
      for (const n of [...Array.from({ length: 600 }, (_, j) => j + 1), 999999, q.example]) {
        const expected = q.given.some(d => n % d !== 0) ? "premise" : n % q.claim === 0 ? "confirms" : "right";
        if (counterVerdict(q, String(n)) !== expected) throw new Error(q.id + " " + n);
      }
      expect(counterVerdict(q, String(q.example))).toBe("right");
      for (const input of ["0", "012", "-12", "12.0", "1e2", "1000000", " 12", "١٢"]) {
        expect(counterVerdict(q, input)).toBe("format");
      }
    }
    expect(counterVerdict(counters[0], "12")).toBe("right");
    expect(counterVerdict(counters[0], "4")).toBe("right");
  });

  it("checks all digits and a justification, including linked and leading gaps", () => {
    const cases = completions.map((q, i) => {
      const legal = Array.from({ length: 10 }, (_, d) => d).filter(d =>
        !(q.pattern.startsWith("?") && d === 0) && Number(q.pattern.replaceAll("?", String(d))) % q.divisor === 0);
      expect(legal.length).toBeGreaterThan(0);
      expect(completedDigits(q.pattern, q.divisor)).toEqual(legal);
      const answer = solvedResponse("complete", i);
      expect(gradeReason("complete", i, { ...answer, digits: [...legal].reverse() })).toBe("right");
      if (legal.length > 1) expect(gradeReason("complete", i, { ...answer, digits: legal.slice(1) })).toBe("missing");
      expect(gradeReason("complete", i, { ...answer, digits: [...legal, legal[0]] })).toBe("extra");
      return legal;
    });
    expect(cases[0]).toEqual([1, 3, 5, 7, 9]);
    expect(cases[4]).toEqual([2, 8]);
  });

  it("checks all three classifications over a full period of endings and divisors", () => {
    const verdicts = classifications.map(q => {
      const cases = Array.from({ length: q.divisor }, (_, i) => ((i + 1) * 10 + q.last) % q.divisor === 0);
      const expected = cases.every(Boolean) ? 0 : cases.some(Boolean) ? 1 : 2;
      expect(classified(q.last, q.divisor)).toBe(expected);
      expect(q.examples.every(n => n % 10 === q.last)).toBe(true);
      const outcomes = new Set(q.examples.map(n => n % q.divisor === 0));
      expect(outcomes.size).toBe(expected === 1 ? 2 : 1);
      expect(10 % q.divisor === 0).toBe(expected !== 1);
      expect(new Set(q.order).size).toBe(3);
      return expected;
    });
    expect([...verdicts].sort()).toEqual([0, 0, 1, 1, 2, 2]);
  });
});
