import { expect, it } from "vitest";
import { conditionsCases } from "../../src/content/workshop-conditions";
import { addConditionAnswer, gradeConditions, initialConditions } from "../../src/learning/workshop-conditions";
import { conditionsWork, incompatibleParity, inspectConditions } from "../../src/math/workshop-conditions";

it.each(conditionsCases)("D29 finds every solution by direct enumeration for $id", item => {
  const oracle: number[] = [];
  if (item.kind === "divisors") {
    const [a, b] = item.values;
    for (let n = 1; n <= a; n++) if (a % n === 0 && b % n === 0) oracle.push(n);
    expect(conditionsWork(item).divisorBound).toBe(Math.min(a, b));
  } else {
    const [a, b] = item.sizes;
    const [left, right] = item.offsets;
    for (let n = item.range[0]; n <= item.range[1]; n++) {
      const expected = [n % a === left, n % b === right];
      expect(inspectConditions(item, n).checks.map(check => check.passes)).toEqual(expected);
      if (expected.every(Boolean)) oracle.push(n);
    }
    const firstCondition = Array.from({ length: item.range[1] - item.range[0] + 1 },
      (_, i) => item.range[0] + i).filter(n => n % a === left);
    expect(conditionsWork(item).inspection.map(row => row.candidate)).toEqual(firstCondition);
  }
  expect(conditionsWork(item).common).toEqual(oracle);
  const expected = item.kind === "divisors" || item.request === "all" ? oracle
    : item.request === "least" ? oracle.slice(0, 1) : oracle.slice(-1);
  expect(conditionsWork(item).answers).toEqual(expected);
});

it("D29 checks each condition and rejects wrong bounds even when the arithmetic fits", () => {
  const item = { kind: "interval", sizes: [12, 18], offsets: [0, 0], range: [1, 80], request: "all" } as const;
  expect(conditionsWork(item).answers).toEqual([36, 72]);
  expect(inspectConditions(item, 12).checks.map(check => check.passes)).toEqual([true, false]);
  expect(inspectConditions(item, 18).checks.map(check => check.passes)).toEqual([false, true]);
  expect(inspectConditions(item, 0)).toMatchObject({ inRange: false, passes: false });
  expect(inspectConditions(item, 108)).toMatchObject({ inRange: false, passes: false });
  expect(conditionsWork({ ...item, offsets: [2, 2] }).answers).toEqual([2, 38, 74]);
  expect(incompatibleParity({ ...item, offsets: [2, 3] })).toBe(true);
});

it("D29 accepts only an explicit empty response to an impossible pair", () => {
  const item = { kind: "interval", sizes: [12, 18], offsets: [2, 3], range: [1, 80], request: "all" } as const;
  expect(gradeConditions(item, initialConditions).kind).toBe("blank");
  expect(gradeConditions(item, { ...initialConditions, none: true }).kind).toBe("right");
  expect(gradeConditions(item, { ...initialConditions, answers: [0] }).kind).toBe("extra");
});

it("D29 rejects pending entries, omissions and duplicates and accepts the complete unordered set", () => {
  const item = { kind: "divisors", values: [12, 18] } as const;
  const draft = { ...initialConditions, answers: [6, 3, 2] };
  expect(gradeConditions(item, draft).kind).toBe("missing");
  expect(gradeConditions(item, { ...draft, entry: "1" }).kind).toBe("pending");
  expect(gradeConditions(item, { ...draft, answers: [6, 3, 2, 2] }).kind).toBe("duplicate");
  expect(addConditionAnswer({ ...draft, entry: "2" })).toMatchObject({
    answers: [6, 3, 2], notice: { kind: "repeat", value: 2 },
  });
  expect(gradeConditions(item, { ...draft, answers: [6, 3, 2, 1] }).kind).toBe("right");
});

it("D29 distinguishes both inclusive extremes from another valid total", () => {
  const item = { kind: "interval", sizes: [8, 12], offsets: [0, 0], range: [48, 72], request: "least" } as const;
  const low = { ...initialConditions, entry: "48" };
  const high = { ...initialConditions, entry: "72" };
  expect(gradeConditions(item, low).kind).toBe("right");
  expect(gradeConditions(item, high).kind).toBe("extreme");
  expect(gradeConditions({ ...item, request: "greatest" }, low).kind).toBe("extreme");
  expect(gradeConditions({ ...item, request: "greatest" }, high).kind).toBe("right");
});
