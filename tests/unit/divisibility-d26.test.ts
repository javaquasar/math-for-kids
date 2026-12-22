import { expect, it } from "vitest";
import { logicCases } from "../../src/content/workshop-logic";
import { implication, implicationChecks, positiveExample } from "../../src/math/workshop-logic";
import { checkLogic, initialLogic } from "../../src/learning/workshop-logic";

const claims = [
  { premises: [12], conclusion: 6 },
  { premises: [6], conclusion: 12 },
  { premises: [4, 9], conclusion: 36 },
  { premises: [6, 8], conclusion: 48 },
];

function analyze({ premises, conclusion }: typeof claims[number]) {
  const period = [...premises, conclusion].reduce((value, divisor) => value * divisor, 1);
  const values = Array.from({ length: period }, (_, index) => index + 1);
  const assumptions = values.filter(number => premises.every(divisor => number % divisor === 0));
  const counterexample = assumptions.find(number => number % conclusion !== 0) ?? null;
  return { kind: counterexample === null ? "always" : "sometimes", period: assumptions[0],
    counterexample, witness: assumptions.find(number => number % conclusion === 0) };
}

it.each(claims.map((claim, index) => ({ claim, index })))("D26 computes the logical consequence of case $index", ({ claim, index }) => {
  const expected = analyze(claim);
  expect(implication(logicCases[index])).toEqual(expected);
});

it("D26 distinguishes a failed premise, a supporting example, and two valid counterexamples", () => {
  const item = logicCases[3];
  const draft = { ...initialLogic, decision: "sometimes" } as const;
  expect(checkLogic(item, { ...draft, example: "12" })).toEqual({ kind: "hypotheses", divisors: [8] });
  expect(checkLogic(item, { ...draft, example: "48" })).toEqual({ kind: "matches" });
  expect(checkLogic(item, { ...draft, example: "24" })).toEqual({ kind: "right", example: 24 });
  expect(checkLogic(item, { ...draft, example: "72" })).toEqual({ kind: "right", example: 72 });
  expect(implicationChecks(item, 24)).toEqual({
    hypotheses: [
      { divisor: 6, pass: true, equation: "24 = 4 × 6" },
      { divisor: 8, pass: true, equation: "24 = 3 × 8" },
    ],
    conclusion: { divisor: 48, pass: false, equation: "24 = 0 × 48 + 24" },
  });
});

it("D26 checks only positive safe whole numbers", () => {
  const item = logicCases[3];
  for (const invalid of ["", " ", "0", "-24", "+24", "2.4", "2e1", "٢٤", "9007199254740992"]) {
    expect(checkLogic(item, { ...initialLogic, decision: "sometimes", example: invalid })).toEqual({ kind: "needsNumber" });
  }
  expect(positiveExample("1")).toBe(1);
  expect(positiveExample("9007199254740991")).toBe(Number.MAX_SAFE_INTEGER);
});

it("D26 always-valid claims require a general supporting reason", () => {
  const item = logicCases[2];
  const draft = { ...initialLogic, decision: "always" } as const;
  expect(checkLogic(item, initialLogic)).toEqual({ kind: "choice" });
  expect(checkLogic(item, { ...draft, decision: "sometimes", example: "36" })).toEqual({ kind: "matches" });
  expect(checkLogic(item, draft)).toEqual({ kind: "needsReason" });
  expect(checkLogic(item, { ...draft, reason: "oneRule" })).toEqual({ kind: "wrongReason" });
  expect(checkLogic(item, { ...draft, reason: "grouping" })).toEqual({ kind: "right" });
  expect(implication({ hypotheses: [6, 8], conclusion: 24 }).kind).toBe("always");
});
