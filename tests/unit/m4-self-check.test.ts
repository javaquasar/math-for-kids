import { expect, test } from "vitest";
import { checkProblem, emptyProblemDraft, problemReflection, problemResponse, reduceProblem,
  type ProblemDraft } from "../../src/learning/problems";
import { emptyReview, recordComparison, recordExposure, reviewedWorkedCase, studyClock } from "../../src/learning/review";

const clock = studyClock("2026-12-17T10:00:00Z", "UTC");

function compare(state: ProblemDraft, id = "first") {
  return reduceProblem(state, { type: "compare", id });
}

function reflection(state: ProblemDraft, point: "anotherRound" | "lastRound", checked = true) {
  return reduceProblem(state, { type: "reflect", point, checked });
}

test.each([
  ["bare", "No."],
  ["partial", "There are enough seeds for one more in each pot."],
  ["full", "Give another seed to each pot. There are too few left for another full round."],
  ["paper", ""],
] as const)("P02 accepts %s work without filling in the reflection or rating", (kind, text) => {
  const item = reviewedWorkedCase("P02-A", "en");
  let draft = emptyProblemDraft();
  expect(reflection(draft, "anotherRound")).toBe(draft);
  draft = reduceProblem(draft, { type: "text", value: text });
  if (kind === "paper") draft = reduceProblem(draft, { type: "paper", value: true });
  const first = compare(draft);
  expect(first).toMatchObject({ phase: "compare", frozen: { rating: "" }, rating: "" });
  expect(problemReflection(first)).toEqual({});
  const filled = reflection(reflection(first, "anotherRound"), "lastRound");
  expect(problemReflection(filled)).toEqual({ anotherRound: true, lastRound: true });
  expect(problemResponse(filled)).toEqual({ text, paper: kind === "paper", choice: "" });
  expect(checkProblem({ draft: filled, item, kind: "self-assessment", eventId: "explicit", mediaReady: true }))
    .toMatchObject({ kind: "invalid", field: "rating", key: "selfRating" });

  const checkChoice = (draft: ProblemDraft) => checkProblem({
    draft: reduceProblem(draft, { type: "rating", value: "miss" }),
    item, kind: "self-assessment", eventId: "explicit", mediaReady: true,
  });
  const result = checkChoice(first);
  expect(result).toMatchObject({ kind: "graded", attempt: { method: "self-assessment", declaredChoice: "miss", outcome: "miss" } });
  expect(checkChoice(filled)).toEqual(result);
});

test("reflection belongs only to one comparison and restores its own work after a reload", () => {
  const item = reviewedWorkedCase("P02-B", "uk");
  const history = recordComparison(emptyReview(), { case: item, comparisonId: "first", clock });
  const draft = reduceProblem(emptyProblemDraft(), { type: "text", value: "One more seed for each pot." });
  const original = reflection(reduceProblem(compare(draft), { type: "rating", value: "independent" }), "anotherRound");
  const reloaded: ProblemDraft = JSON.parse(JSON.stringify(original));
  expect(problemReflection(reloaded)).toEqual({ anotherRound: true });
  expect(reflection(reloaded, "anotherRound")).toBe(reloaded);
  expect(problemReflection(reflection(reloaded, "anotherRound", false))).toEqual({ anotherRound: false });

  const editing = reduceProblem(reloaded, { type: "edit" });
  expect(problemReflection(editing)).toEqual({});
  const changedText = reduceProblem(editing, { type: "text", value: "A revised explanation." });
  const revised = compare(changedText, "second");
  expect(problemReflection(revised)).toEqual({});
  const rated = reduceProblem(reflection(revised, "lastRound"), { type: "rating", value: "independent" });
  const revisedGrade = checkProblem({ draft: rated, item, history, kind: "self-assessment", eventId: "revised", mediaReady: true });
  expect(revisedGrade).toMatchObject({ kind: "graded", attempt: { declaredChoice: "independent", outcome: "assisted" } });
  expect(problemReflection(JSON.parse(JSON.stringify(rated)))).toEqual({ lastRound: true });

  const recovered = reduceProblem(reduceProblem(rated, { type: "edit" }), { type: "original" });
  expect(problemResponse(recovered).text).toBe("One more seed for each pot.");
  expect(problemReflection(recovered)).toEqual({ anotherRound: true });
  const originalGrade = checkProblem({ draft: recovered, item, history, kind: "self-assessment", eventId: "original", mediaReady: true });
  expect(originalGrade).toMatchObject({ kind: "graded", attempt: { declaredChoice: "independent", comparisonId: "first", outcome: "independent" } });
  expect(problemReflection(compare(reduceProblem(rated, { type: "edit" }), "third"))).toEqual({});
});

test("self-check reflections cannot erase earlier help or survive a deliberate retry", () => {
  const item = reviewedWorkedCase("P02-B", "ru");
  let history = recordExposure(emptyReview(), { case: item, clock, helped: true });
  history = recordComparison(history, { case: item, comparisonId: "first", clock });
  const paper = reduceProblem(emptyProblemDraft(), { type: "paper", value: true });
  const initial = compare(paper);
  const oldDraft: ProblemDraft = JSON.parse(JSON.stringify(initial));
  expect(problemReflection(oldDraft)).toEqual({});
  const reflected = reflection(reflection(initial, "anotherRound"), "lastRound");
  const rated = reduceProblem(reflected, { type: "rating", value: "independent" });
  const grade = checkProblem({ draft: rated, item, history, kind: "self-assessment", eventId: "saved", mediaReady: true });
  expect(grade).toMatchObject({ kind: "graded", attempt: { helped: true, outcome: "assisted", declaredChoice: "independent" } });
  const result = reduceProblem(rated, { type: "record", eventId: "saved" });
  expect(reflection(result, "lastRound")).toBe(result);
  expect(problemReflection(result)).toEqual({});
  expect(problemReflection(reduceProblem(result, { type: "retry" }))).toEqual({});
});
