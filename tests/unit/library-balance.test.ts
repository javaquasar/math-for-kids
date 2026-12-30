import { expect, test } from "vitest";
import { blankLibraryDraft, editLibraryDraft, type LibraryDraft } from "../../src/learning/library";
import { libraryDraftKey, readLibraryDraft } from "../../src/learning/library-answer-edits";
import {
  balanceForLibraryProblem, editLibraryBalance, libraryBalanceResult, readLibraryBalance,
  type LibraryBalanceAction,
} from "../../src/learning/library-balance";
import {
  checkLibraryBalancePlan, isLibraryBalancePlan, libraryBalanceBranches, libraryBalanceComparison,
  libraryBalanceComparisons, traceLibraryBalancePlan, type LibraryBalanceOutcome, type LibraryBalancePlan,
} from "../../src/math/library-balance";
import { blankProfile } from "../../src/storage/learner";

const firstPlan: LibraryBalancePlan = {
  opening: "A:B", followUps: { left: "A:C", balance: "A:C", right: "A:C" },
};
const secondPlan: LibraryBalancePlan = {
  opening: "A:B", followUps: { left: "AB:CD", balance: "D:B", right: "AB:CD" },
};
const heavyOnlyPlan: LibraryBalancePlan = {
  opening: "AB:CD", followUps: { left: "A:B", right: "C:D" },
};

const comparisonIds = [
  "A:B", "A:C", "A:D", "B:A", "B:C", "B:D", "C:A", "C:B", "C:D", "D:A", "D:B", "D:C",
  "AB:CD", "AC:BD", "AD:BC", "BC:AD", "BD:AC", "CD:AB",
];

const tiles = ["A", "B", "C", "D"] as const;
const numericalCases = tiles.flatMap(tile => ([3, 1] as const).map(mass => ({ tile, mass })));

function physicalReading(id: string, odd: typeof numericalCases[number]): LibraryBalanceOutcome {
  const [left, right] = id.split(":");
  const sum = (pan: string) => Array.from(pan).reduce((total, tile) => total + (tile === odd.tile ? odd.mass : 2), 0);
  const heavier = Math.sign(sum(left) - sum(right));
  if (heavier === 0) return "balance";
  return heavier > 0 ? "left" : "right";
}

function change(saved: unknown, ...actions: LibraryBalanceAction[]) {
  return actions.reduce((draft, action) => editLibraryBalance(draft, action), readLibraryBalance(saved));
}

const open = { kind: "open" } as const;
const check = { kind: "check" } as const;
const undo = { kind: "undo" } as const;
const clear = { kind: "clear" } as const;
const setOpening = (comparison: string | null) => ({ kind: "setOpening", comparison } as const);
const setFollowUp = (outcome: LibraryBalanceOutcome, comparison: string | null) =>
  ({ kind: "setFollowUp", outcome, comparison } as const);

test("offers weighing plans only on M028 and derives all 18 oriented legal comparisons", () => {
  expect(balanceForLibraryProblem("M028")).toBe(true);
  expect(balanceForLibraryProblem("M064")).toBe(false);
  expect(balanceForLibraryProblem("M038")).toBe(false);
  expect(blankLibraryDraft.balance).toBeUndefined();
  expect(libraryBalanceComparisons.map(({ id }) => id).sort()).toEqual([...comparisonIds].sort());
  for (const id of comparisonIds) {
    const [left, right] = id.split(":");
    const comparison = libraryBalanceComparison(id);
    expect(comparison).toEqual({ id, left: [...left], right: [...right] });
    expect(new Set(libraryBalanceBranches(id))).toEqual(new Set(numericalCases.map(odd => physicalReading(id, odd))));
  }
  for (const invalid of ["A:A", "AA:BC", "AB:BD", "A:BC", "AB:", ":AB", "A:E", "AA:BB", "BA:CD", "ABCD:ABCD", ""]) {
    expect(libraryBalanceComparison(invalid)).toBeUndefined();
    expect(libraryBalanceBranches(invalid)).toEqual([]);
  }
});

test.each([
  [firstPlan, ["LL", "RR", "R=", "L=", "=R", "=L", "==", "=="]],
  [secondPlan, ["LL", "RR", "RL", "LR", "==", "==", "=L", "=R"]],
  [heavyOnlyPlan, ["LL", "R=", "LR", "R=", "RL", "L=", "RR", "L="]],
] as const)("traces eight hidden cases for %j against the numerical scale model", (plan, expected) => {
  const symbols = { left: "L", balance: "=", right: "R" };
  const traces = traceLibraryBalancePlan(plan);
  expect(traces).toHaveLength(8);
  const paths = numericalCases.map(odd => {
    const first = physicalReading(plan.opening!, odd);
    const second = physicalReading(plan.followUps[first]!, odd);
    const trace = traces.find(({ candidate }) => candidate.tile === odd.tile &&
      candidate.odd === (odd.mass === 3 ? "heavier" : "lighter"));
    expect(trace).toMatchObject({ first, second });
    return symbols[first] + symbols[second];
  });
  expect(paths).toEqual(expected);
});

test("accepts different plans and multiple weight signs for one tile at the same leaf", () => {
  expect(checkLibraryBalancePlan(firstPlan)).toEqual({ kind: "guaranteed" });
  expect(checkLibraryBalancePlan(secondPlan)).toEqual({ kind: "guaranteed" });
  expect(checkLibraryBalancePlan({
    opening: "B:A", followUps: { left: "AB:CD", balance: "D:B", right: "AB:CD" },
  })).toEqual({ kind: "guaranteed" });
  const traces = traceLibraryBalancePlan(firstPlan);
  expect(traces.filter(trace => trace.first === "balance" && trace.second === "balance").map(trace => trace.candidate)).toEqual([
    { tile: "D", odd: "lighter" }, { tile: "D", odd: "heavier" },
  ]);
});

test("finds unresolved light tiles in a plan that distinguishes all four heavier tiles", () => {
  expect(libraryBalanceBranches("AB:CD")).toEqual(["left", "right"]);
  expect(checkLibraryBalancePlan(heavyOnlyPlan)).toEqual({
    kind: "unresolved", first: "left", second: "balance",
    candidates: [{ tile: "C", odd: "lighter" }, { tile: "D", odd: "lighter" }],
  });
  expect(checkLibraryBalancePlan({
    opening: "CD:AB", followUps: { left: "C:D", right: "A:B" },
  })).toEqual({
    kind: "unresolved", first: "left", second: "balance",
    candidates: [{ tile: "A", odd: "lighter" }, { tile: "B", odd: "lighter" }],
  });
  expect(checkLibraryBalancePlan({ ...heavyOnlyPlan, followUps: { ...heavyOnlyPlan.followUps, balance: "A:B" } })).toBeUndefined();
});

test("reports the actual missing reachable branch only after an explicit check", () => {
  let draft = change(undefined, open);
  expect(libraryBalanceResult(draft)).toBeUndefined();
  expect(libraryBalanceResult(change(draft, check))).toEqual({ kind: "missing-opening" });
  draft = change(draft, setOpening("A:B"), setFollowUp("left", "A:C"), setFollowUp("right", "A:C"));
  expect(libraryBalanceResult(draft)).toBeUndefined();
  expect(libraryBalanceResult(change(draft, check))).toEqual({
    kind: "missing-follow-up", first: "balance",
    candidates: [
      { tile: "C", odd: "lighter" }, { tile: "C", odd: "heavier" },
      { tile: "D", odd: "lighter" }, { tile: "D", odd: "heavier" },
    ],
  });
  draft = change(draft, setFollowUp("balance", "A:C"));
  expect(libraryBalanceResult(draft)).toBeUndefined();
  draft = change(draft, check);
  expect(libraryBalanceResult(draft)).toEqual({ kind: "guaranteed" });
  const edited = change(draft, setFollowUp("right", null));
  expect(edited.checked).toBe(false);
  expect(libraryBalanceResult(change(edited, check))).toMatchObject({ kind: "missing-follow-up", first: "right" });
});

test("replaces an opening's branches, undoes the entire tree and never stores unreachable choices", () => {
  const complete = change(undefined, open, setOpening("A:B"), setFollowUp("left", "A:C"),
    setFollowUp("balance", "A:C"), setFollowUp("right", "A:C"), check);
  const newOpening = change(complete, setOpening("AB:CD"));
  expect(newOpening.plan).toEqual({ opening: "AB:CD", followUps: {} });
  expect(newOpening.checked).toBe(false);
  expect(change(newOpening, setFollowUp("balance", "C:D"))).toEqual(newOpening);
  expect(change(newOpening, setFollowUp("left", "A:A"))).toEqual(newOpening);
  expect(change(newOpening, setOpening("A:E"))).toEqual(newOpening);
  const restored = change(newOpening, undo);
  expect(restored.plan).toEqual(firstPlan);
  expect(libraryBalanceResult(restored)).toBeUndefined();
  expect(change(restored, clear).plan).toEqual(readLibraryBalance(undefined).plan);
  expect(change(restored, clear, undo).plan).toEqual(firstPlan);
});

test("round-trips the plan and up to 20 undo states without touching the ordinary draft", () => {
  let draft = change(undefined, open, setOpening("A:B"));
  for (let index = 0; index < 26; index++) {
    draft = change(draft, setFollowUp("left", index % 2 === 0 ? "A:C" : "D:B"));
  }
  draft = change(draft, check, { kind: "close" });
  const restored = readLibraryBalance(JSON.parse(JSON.stringify(draft)));
  expect(restored).toEqual(draft);
  expect(restored.undo).toHaveLength(20);
  expect(libraryBalanceResult(restored)).toBeUndefined();
  expect(libraryBalanceResult(change(restored, open))).toMatchObject({ kind: "missing-follow-up", first: "balance" });
  expect(change(restored, open, undo).plan.followUps.left).toBe("A:C");

  const ordinary: LibraryDraft = { ...blankLibraryDraft, value: "3", hint: true, balance: restored };
  expect(editLibraryDraft(2, ordinary, { kind: "enter", value: "2" }).balance).toEqual(restored);
  expect(editLibraryDraft(2, ordinary, { kind: "retry" })).toEqual(blankLibraryDraft);
});

test("recovers blank and corrupt plans or histories while preserving the number and hint", () => {
  const ordinary: LibraryDraft = { ...blankLibraryDraft, value: "3", hint: true };
  const blank = readLibraryBalance(undefined);
  const draft = change(undefined, open, setOpening("AB:CD"), setFollowUp("left", "A:B"));
  for (const balance of [
    undefined,
    { ...draft, open: "yes" },
    { ...draft, checked: 1 },
    { ...draft, plan: { opening: "A:A", followUps: {} } },
    { ...draft, plan: { opening: null, followUps: { left: "A:B" } } },
    { ...draft, plan: { opening: "A:B", followUps: { left: "A:A" } } },
    { ...draft, plan: { opening: "A:B", followUps: { equivalent: "A:C" } } },
    { ...draft, plan: { opening: "AB:CD", followUps: { balance: "A:B" } } },
    { ...draft, undo: [{ opening: "CD:AB", followUps: { balance: "C:D" } }] },
    { ...draft, undo: Array(21).fill(draft.plan) },
    { ...draft, undo: Array(1) },
  ]) {
    const profile = { ...blankProfile(), slices: { [libraryDraftKey("M028")]: { ...ordinary, balance } } };
    const saved = readLibraryDraft(profile, "M028");
    expect(readLibraryBalance(saved.balance)).toEqual(blank);
    expect(saved).toMatchObject(ordinary);
  }
  expect(isLibraryBalancePlan({ opening: "A:B", followUps: null })).toBe(false);
  expect(isLibraryBalancePlan({ opening: "A:B", followUps: [] })).toBe(false);
  expect(isLibraryBalancePlan({ opening: "A:B", followUps: { left: undefined } })).toBe(false);
});

test("agrees with independent physical readings across all 18^4 comparison choices", () => {
  const model = new Map(comparisonIds.map(id => [id, numericalCases.map(odd => physicalReading(id, odd))]));
  let guaranteed = 0;
  let tested = 0;
  let impossible = 0;
  for (const opening of comparisonIds) {
    const first = model.get(opening)!;
    for (const left of comparisonIds) for (const balance of comparisonIds) for (const right of comparisonIds) {
      const followUps = { left, balance, right };
      const verdict = checkLibraryBalancePlan({ opening, followUps });
      tested++;
      if (!first.includes("balance")) {
        if (verdict !== undefined) throw new Error("Accepted an unreachable balance branch for " + opening);
        impossible++;
        continue;
      }

      const leaves = new Map<string, Set<string>>();
      for (const [index, odd] of numericalCases.entries()) {
        const second = model.get(followUps[first[index]])![index];
        const path = first[index] + "/" + second;
        const candidates = leaves.get(path) ?? new Set<string>();
        candidates.add(odd.tile);
        leaves.set(path, candidates);
      }
      const expected = [...leaves.values()].every(candidates => candidates.size === 1);
      const actual = verdict?.kind === "guaranteed";
      if (actual !== expected) throw new Error("Unexpected verdict for " + JSON.stringify({ opening, followUps, verdict }));
      if (actual) guaranteed++;
    }

    if (!first.includes("balance")) {
      for (const left of comparisonIds) for (const right of comparisonIds) {
        const verdict = checkLibraryBalancePlan({ opening, followUps: { left, right } });
        if (verdict?.kind !== "unresolved") throw new Error("Expected an ambiguous reachable path for " + opening);
      }
    }
  }
  expect(tested).toBe(18 ** 4);
  expect(impossible).toBe(6 * 18 ** 3);
  expect(guaranteed).toBe(9600);
});
