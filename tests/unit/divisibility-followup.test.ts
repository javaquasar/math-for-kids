import { describe, expect, it } from "vitest";
import { illustrations } from "../../src/content/divisibility-lessons";
import { mixedExercise, type MixedExercise } from "../../src/content/divisibility-mixed";
import { followUpFor, gradeFollowUp, type FollowUp } from "../../src/learning/divisibility-followup";
import { ruleContrast } from "../../src/learning/divisibility-mixed";
import { divisors, type Divisor } from "../../src/math/divisibility";

const lessonNumbers = new Set<number>(Object.values(illustrations).flat());
const starter = mixedExercise(1, 0);
const matches = (number: number, options: readonly Divisor[]) => options.filter(divisor => Number.isInteger(number / divisor));
const signature = (number: number, options: readonly Divisor[]) => matches(number, options).join();

function checkSelection(source: MixedExercise, practice: FollowUp, focus: Divisor, wanted: boolean) {
  expect(practice.number).toBeGreaterThanOrEqual(1000);
  expect(practice.number).toBeLessThan(10000);
  expect(practice.number).not.toBe(source.number);
  expect(lessonNumbers.has(practice.number)).toBe(false);
  expect(practice.options).toEqual(source.options);
  expect(Number.isInteger(practice.number / focus)).toBe(wanted);
  const solution = matches(practice.number, practice.options);
  expect(solution.length).toBeGreaterThanOrEqual(1);
  expect(solution.length).toBeLessThanOrEqual(5);
  expect(gradeFollowUp(practice, solution.toReversed(), {})).toBe("right");

  const original = signature(source.number, source.options);
  if (solution.join() === original) {
    for (let value = 1000; value < 10000; value++) {
      if (value === source.number || lessonNumbers.has(value) || Number.isInteger(value / focus) !== wanted) continue;
      const valid = matches(value, source.options);
      if (valid.length && valid.length < 6) expect(valid.join()).toBe(original);
    }
  }
}

describe("D10 optional divisibility practice", () => {
  it("only acts on a complete deliberate wrong answer", () => {
    expect(followUpFor(starter, [], 12)).toBeNull();
    expect(followUpFor(starter, [2, 3], null)).toBeNull();
    expect(followUpFor(starter, [2, 3], 9)).toBeNull();
    expect(followUpFor(starter, [2, 2, 3, 6], 12)).toBeNull();
    expect(followUpFor(starter, [2, 3, 6, 11], 12)).toBeNull();
    expect(followUpFor(starter, [2, 3, 6], 12)).toBeNull();
    const first = followUpFor(starter, [2, 3], 6)!;
    expect(first.kind).toBe("missing");
    checkSelection(starter, first, 6, true);
    expect(followUpFor(starter, [3, 2], 6)).toEqual(first);
    const extra = followUpFor(starter, [2, 3, 6, 9], 12)!;
    expect(extra.kind).toBe("extra");
    checkSelection(starter, extra, 9, false);
  });

  it("uses fresh practice targeting an actual omitted or extra divisor across reproducible rounds", () => {
    const seen = new Set<number>();
    for (const seed of [...Array.from({ length: 64 }, (_, offset) => offset + 1), 2147483646, 2147483647]) {
      for (let index = 0; index < 6; index++) {
        const source = mixedExercise(seed, index);
        const valid = matches(source.number, source.options);
        const rejected = source.options.find(option => !valid.includes(option))!;
        const extra = followUpFor(source, [...valid, rejected], source.target)!;
        expect(extra.kind).toBe("extra");
        checkSelection(source, extra, rejected, false);
        expect(followUpFor(source, valid, source.target)).toBeNull();
        seen.add(extra.number);
        if (valid.length > 1) {
          const omitted = valid.at(-1)!;
          const missing = followUpFor(source, valid.slice(0, -1), source.target)!;
          expect(missing.kind).toBe("missing");
          checkSelection(source, missing, omitted, true);
          seen.add(missing.number);
        }
      }
    }
    expect(seen.size).toBeGreaterThan(40);
  });

  it("can repeat the qualifying set on a different number if the selected rules logically force it", () => {
    const q: MixedExercise = { id: "fixed", number: 4300, options: [2, 4, 5, 10, 20, 7], target: 20, rules: [20, 10, 7] };
    const task = followUpFor(q, [2, 4, 5, 10], 20)!;
    expect(task.kind).toBe("missing");
    expect(signature(task.number, task.options)).toBe(signature(q.number, q.options));
    checkSelection(q, task, 20, true);
  });

  it("distinguishes all pairs of available rules with a fresh four-digit number", () => {
    for (const target of divisors) for (const chosen of divisors) {
      if (target === chosen) continue;
      const third = divisors.find(divisor => divisor !== target && divisor !== chosen)!;
      const options = [...new Set([target, ...starter.options])].slice(0, 6);
      const q = { ...starter, target, rules: [target, chosen, third], options };
      const task = followUpFor(q, matches(q.number, q.options), chosen)!;
      expect(task.kind).toBe("rule");
      expect(task.options).toEqual([target, chosen]);
      expect(task.number).toBeGreaterThanOrEqual(1000);
      expect(task.number).toBeLessThan(10000);
      expect(task.number).not.toBe(q.number);
      expect(task.number).not.toBe(ruleContrast(target, chosen).number);
      expect(lessonNumbers.has(task.number)).toBe(false);
      const correct = matches(task.number, task.options);
      expect(correct).toHaveLength(1);
      expect(gradeFollowUp(task, [], { [target]: correct.includes(target), [chosen]: correct.includes(chosen) })).toBe("right");
    }
  });

  it("requires a complete set or an explicit yes and no decision for both rules", () => {
    const selection: FollowUp = { kind: "missing", number: 9012, options: [2, 3, 4, 6, 9, 12] };
    expect(gradeFollowUp(selection, [], {})).toBe("empty");
    expect(gradeFollowUp(selection, [2], {})).toBe("missing");
    expect(gradeFollowUp(selection, [2, 2], {})).toBe("extra");
    expect(gradeFollowUp(selection, [2, 7], {})).toBe("extra");
    expect(gradeFollowUp(selection, [2, 9], {})).toBe("extra");
    expect(gradeFollowUp(selection, [12, 6, 4, 3, 2], {})).toBe("right");
    const comparison: FollowUp = { kind: "rule", number: 9018, options: [12, 6] };
    expect(gradeFollowUp(comparison, [], {})).toBe("empty");
    expect(gradeFollowUp(comparison, [], { 12: false })).toBe("empty");
    expect(gradeFollowUp(comparison, [], { 12: true, 6: true })).toBe("compare");
    expect(gradeFollowUp(comparison, [], { 12: false, 6: true })).toBe("right");
  });
});
