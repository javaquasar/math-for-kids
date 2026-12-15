import { expect, test } from "vitest";
import { initialSession, reduceSession, type Action, type ChoiceCase, type Session } from "../../src/learning/c04";

const identity = { cardId: "C04", revision: 1, checkId: "can-stop", skillId: "division.explain-bound", locale: "en" } as const;
const first: ChoiceCase = { ...identity, caseId: "A", equivalenceId: "sharing-round-A", optionIds: ["equal", "round"] };
const fresh: ChoiceCase = { ...identity, caseId: "B", equivalenceId: "sharing-round-B", optionIds: ["enough", "stop"] };

function open() {
  return initialSession([first, fresh]);
}

function check(overrides: Partial<Extract<Action, { type: "check" }>> = {}): Action {
  return { type: "check", eventId: "check-1", caseId: "A", expectedOptionId: "round", mediaReady: true, ...overrides };
}

function run(state: Session, ...actions: Action[]) {
  return actions.reduce(reduceSession, state);
}

test("asks for a missing choice without recording a miss", () => {
  const start = open();
  const blank = run(start, check());
  expect(blank).toMatchObject({ phase: "prompt", error: "blank", outcome: null, attempts: [] });
  expect(start.error).toBeNull();
  expect(run(blank, { type: "select", optionId: "ROUND" })).toBe(blank);
  expect(run(blank, { type: "select", optionId: "round" })).toMatchObject({ selected: "round", error: null });
});

test("records one localized independent attempt for a deliberate, exact check", () => {
  const result = run(open(), { type: "select", optionId: "round" }, check());
  expect(result).toMatchObject({ phase: "explanation", outcome: "independent", exposed: true, error: null });
  expect(result.attempts).toEqual([{
    ...identity,
    caseId: "A", equivalenceId: first.equivalenceId, eventId: "check-1",
    optionId: "round", responseKind: "choice", helped: false, exposed: false, outcome: "independent",
  }]);
  expect(run(result, check(), check({ eventId: "rapid-second-click" }))).toBe(result);
});

test("a clue and rule detour preserve the draft and make a later success assisted", () => {
  const clue = run(open(), { type: "select", optionId: "equal" }, { type: "clue" });
  expect(clue).toMatchObject({ selected: "equal", phase: "prompt", clueOpen: true, helped: true, attempts: [] });
  const returned = run(clue, { type: "rule" }, { type: "hideClue" });
  expect(returned).toMatchObject({ selected: "equal", clueOpen: false, helped: true, attempts: [] });
  const result = run(returned, { type: "select", optionId: "round" }, check());
  expect(result.attempts).toEqual([expect.objectContaining({ helped: true, exposed: false, outcome: "assisted" })]);
  expect(run(open(), { type: "rule" })).toMatchObject({ helped: true, attempts: [] });
});

test("an immediate unaided retry is a correction and keeps the original miss", () => {
  const miss = run(open(), { type: "select", optionId: "equal" }, check());
  expect(miss).toMatchObject({ phase: "miss", selected: "equal", outcome: "miss", helped: false, exposed: false });
  const retry = run(miss, { type: "retry" });
  expect(retry).toMatchObject({ phase: "prompt", selected: null, outcome: null, helped: false, exposed: false });
  const edited = run(retry, { type: "select", optionId: "round" });
  expect(run(edited, check())).toBe(edited);
  const result = run(edited, check({ eventId: "correction-1" }));
  expect(result.outcome).toBe("correction");
  expect(result.attempts).toEqual([
    miss.attempts[0],
    expect.objectContaining({ eventId: "correction-1", helped: false, exposed: false, outcome: "correction" }),
  ]);
});

test("revealing after a miss keeps the attempt and makes a same-case success assisted", () => {
  const miss = run(open(), { type: "select", optionId: "equal" }, check());
  const shown = run(miss, { type: "reveal", caseId: "A", mediaReady: true });
  expect(shown).toMatchObject({ phase: "explanation", selected: "equal", outcome: "miss", exposed: true });
  expect(shown.attempts).toBe(miss.attempts);
  const result = run(shown, { type: "retry" }, { type: "select", optionId: "round" }, check({ eventId: "assisted-1" }));
  expect(result.attempts).toEqual([
    miss.attempts[0], expect.objectContaining({ helped: false, exposed: true, outcome: "assisted" }),
  ]);
});

test("requesting the explanation after help creates exposure without an attempt", () => {
  const start = open();
  const reveal: Action = { type: "reveal", caseId: "A", mediaReady: true };
  expect(run(start, reveal)).toBe(start);
  const shown = run(start, { type: "clue" }, { type: "hideClue" }, reveal);
  expect(shown).toMatchObject({ phase: "explanation", outcome: null, attempts: [], helped: true, exposed: true });
});

test("a retry after a successful explanation cannot earn independent evidence again", () => {
  const result = run(open(), { type: "select", optionId: "round" }, check());
  const repeated = run(result, { type: "retry" }, { type: "select", optionId: "round" }, check({ eventId: "after-solution" }));
  expect(repeated.attempts.map(({ outcome }) => outcome)).toEqual(["independent", "assisted"]);
});

test("missing media, stale cases and invalid answer keys do not consume submissions", () => {
  const draft = run(open(), { type: "select", optionId: "round" }, { type: "clue" });
  for (const action of [
    check({ mediaReady: false }),
    check({ caseId: "B", expectedOptionId: "enough" }),
    check({ expectedOptionId: "enough" }),
    check({ eventId: " " }),
    { type: "reveal", caseId: "B", mediaReady: true },
    { type: "reveal", caseId: "A", mediaReady: false },
  ] satisfies Action[]) {
    expect(run(draft, action)).toBe(draft);
  }
  expect(run(draft, check()).attempts).toHaveLength(1);
});

test("the fresh B case clears the prior markings, retains history and cannot be recycled", () => {
  const shownA = run(open(), { type: "clue" }, { type: "select", optionId: "round" }, check());
  const draftB = run(shownA, { type: "next" });
  expect(draftB).toMatchObject({
    caseId: "B", phase: "prompt", selected: null, clueOpen: false, helped: false, exposed: false, outcome: null,
  });
  expect(run(draftB, { type: "select", optionId: "round" })).toBe(draftB);
  const editedB = run(draftB, { type: "select", optionId: "enough" });
  expect(run(editedB, check({ caseId: "B", expectedOptionId: "enough" }))).toBe(editedB);
  const checkedB = run(editedB, check({ caseId: "B", expectedOptionId: "enough", eventId: "check-2" }));
  expect(checkedB.attempts).toEqual([
    shownA.attempts[0],
    expect.objectContaining({ caseId: "B", equivalenceId: fresh.equivalenceId, outcome: "independent", eventId: "check-2" }),
  ]);
  expect(run(checkedB, { type: "next" })).toBe(checkedB);
});

test("a fresh attempt requires a distinct equivalence group and a prior explanation", () => {
  const start = open();
  expect(run(start, { type: "next" })).toBe(start);
  const missed = run(start, { type: "select", optionId: "equal" }, check());
  expect(run(missed, { type: "next" })).toBe(missed);
  for (const cases of [[first], [first, { ...fresh, equivalenceId: first.equivalenceId }]]) {
    const shown = run(initialSession(cases), { type: "select", optionId: "round" }, check());
    expect(run(shown, { type: "next" })).toBe(shown);
  }
});
