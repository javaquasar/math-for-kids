import { describe, expect, it } from "vitest";
import type { ProblemCatalogue, ProblemExpected, ProblemId, ProblemSummary } from "../../src/content/problem-schema";
import { checkProblem, emptyProblemDraft, findProblems, getProblemCase, problemResponse, reduceProblem, selectChallenge,
  type ProblemDraft } from "../../src/learning/problems";
import { applyReview, caseAssistance, emptyReview, historyKey, recordComparison, recordExposure, reviewSkills,
  startRound, studyClock, type ReviewCase } from "../../src/learning/review";
import { frame } from "../../src/math/arrays";
import { completeSharing } from "../../src/math/sharing";
import { blankProfile, problemSubmission } from "../../src/storage/learner";

const clock = studyClock("2026-05-01T10:00:00Z", "Europe/Malta");
const resource = { path: "steps/example.json", sha256: "f".repeat(64) };

function summary(id: ProblemId, fields: Partial<ProblemSummary> = {}): ProblemSummary {
  const [cardId, method] = {
    P01: ["C05", "number"], P02: ["C04", "self-assessment"], P03: ["C10", "combined"],
  }[id] as [ProblemSummary["cardId"], ProblemSummary["method"]];
  const example = (caseId: "A" | "B") => ({ caseId, checkId: `${id}-check`,
    equivalenceId: (id === "P03" ? cardId : id) + "-" + caseId, prompt: resource, hints: resource, solution: resource });
  return {
    id, revision: 1, title: id, description: "Garden club", path: `/problems/${id}`, cardId, method,
    skillId: reviewSkills[cardId], topic: id === "P03" ? "arrays" : "sharing", challenge: id !== "P01",
    rulePath: "/reference/rule/R2", hasPictures: true, searchText: "Plant something in the garden.",
    cases: [example("A"), example("B")], ...fields,
  };
}

const catalogue: ProblemCatalogue = {
  locale: "en", rule: resource,
  collection: { id: "garden-club", revision: 1, title: "Garden club", intro: "In the garden.", entries: [
    { id: "one", problemId: "P01" }, { id: "two", problemId: "P02" }, { id: "three", problemId: "P03" },
  ] },
  problems: [
    summary("P01", { title: "Five pots", searchText: "These seeds go in five pots." }),
    summary("P02", { title: "One more round?", searchText: "Can Mia stop with her seeds?" }),
    summary("P03", { title: "Room for all?", searchText: "Fill the tray with seedlings." }),
  ],
};

function grade(draft: ProblemDraft, expected: ProblemExpected, options: { item?: ReviewCase; eventId?: string; mediaReady?: boolean } = {}) {
  const { item = getProblemCase(catalogue.problems[0], 0, "en"), eventId = "submission", mediaReady = true } = options;
  const checked = checkProblem({ draft, item, answer: expected, eventId, mediaReady, kind: expected.kind });
  if (checked.kind !== "graded") throw new Error("Expected a complete response");
  return checked;
}

function number(text: string): ProblemDraft {
  return reduceProblem(emptyProblemDraft(), { type: "text", value: text });
}

const sharing = completeSharing({ total: 17, plates: 5, each: 0, outside: 17 });
const count: ProblemExpected = { kind: "number", count: sharing.outside, perPot: sharing.each };
const explanation: ProblemExpected = { kind: "self-assessment" };
const tray: ProblemExpected = { kind: "combined", capacity: 18, fit: "no" };

describe("QA12 counts and evidence", () => {
  it("rejects blank and malformed numbers and grades complete decimal integer strings exactly", () => {
    const item = getProblemCase(catalogue.problems[0], 0, "en");
    const check = (text: string) => checkProblem({ draft: number(text), item, eventId: "ready", mediaReady: true, kind: "number", answer: count });
    for (const empty of ["", "  \t"]) expect(check(empty)).toMatchObject({ kind: "invalid", key: "blankCount", field: "text" });
    for (const text of ["2.5", "2,0", "-2", "+2", "2 seeds", "1 + 1", "2e0", "٢"]) {
      expect(check(text)).toMatchObject({ kind: "invalid", key: "wholeNumber", field: "text" });
    }
    for (const text of ["2", "02", " 002 ", "0".repeat(200) + "2"]) {
      expect(check(text)).toMatchObject({ kind: "graded", attempt: { outcome: "independent" } });
    }
    for (const text of ["0", "9".repeat(350), "90071992547409926792"]) {
      expect(check(text)).toMatchObject({ kind: "graded", attempt: { outcome: "miss" } });
    }
    expect(check("3")).toMatchObject({ kind: "graded", feedback: "perPot", attempt: { outcome: "miss", helped: false } });
    const exactly = completeSharing({ total: 15, plates: 5, each: 0, outside: 15 });
    expect(grade(number("0"), { kind: "number", count: exactly.outside, perPot: exactly.each }).attempt.outcome).toBe("independent");
    expect(checkProblem({ draft: number("2"), item, eventId: "missing figure", mediaReady: false, kind: "number", answer: count })).toEqual({ kind: "blocked" });
  });

  it("changes only the targeted skill when a rule is read and an assisted answer is saved", () => {
    const draft = reduceProblem(reduceProblem(number("3"), { type: "rule" }), { type: "text", value: "2" });
    const item = getProblemCase(catalogue.problems[0], 0, "en");
    const { attempt } = grade(draft, count, { item });
    const profile = blankProfile();
    const event = problemSubmission(profile, "problems", draft, attempt, item, problemResponse(draft), clock);
    expect(event).toMatchObject({ position: "practice/0", response: { text: "2" }, attempt: { helped: true, outcome: "assisted" } });
    expect(event.input.roundId).toBeUndefined();
    const saved = applyReview(profile.review, event.input);
    expect(saved.decision).toMatchObject({ skill: { due: "2026-05-02", independent: 0 }, change: "assisted" });
    expect(Object.keys(saved.state.skills)).toEqual([reviewSkills.C05]);
    expect(applyReview(saved.state, event.input).status).toBe("duplicate");
  });

  it("grades all capacity/fit combinations as one attempt in each edition", () => {
    for (const locale of ["en", "uk", "ru"] as const) {
      const item = getProblemCase(catalogue.problems[2], 0, locale);
      const partial = { item, eventId: "needs fit", mediaReady: true, kind: "combined" as const, answer: tray };
      expect(checkProblem({ ...partial, draft: number("18") })).toMatchObject({ kind: "invalid", field: "choice", key: "fitChoice" });
      for (const supply of [17, 18, 19]) {
        const given = frame(supply, 3, 6);
        const expected = { kind: "combined" as const, capacity: given.product, fit: given.exact ? "yes" as const : "no" as const };
        for (const text of ["18", "16"]) {
          for (const choice of ["yes", "no"] as const) {
            const result = grade(reduceProblem(number(text), { type: "choice", value: choice }), expected, { item });
            const capacityCorrect = text === "18";
            const fitCorrect = choice === expected.fit;
            expect(result.attempt).toMatchObject({ locale, method: "combined", skillId: reviewSkills.C10,
              outcome: capacityCorrect && fitCorrect ? "independent" : "miss", eventId: "submission" });
            expect(result.feedback).toBe(capacityCorrect === fitCorrect ? undefined : capacityCorrect ? "capacityCorrect" : "fitCorrect");
          }
        }
      }
    }
  });

  it("preserves equivalent card/problem assistance in both directions and uses no guided slot", () => {
    const problem = getProblemCase(catalogue.problems[2], 0, "en");
    const c10: ReviewCase = { ...problem, activityKind: undefined, cardId: "C10", checkId: "C10-check", locale: "uk" };
    const round = startRound(emptyReview(), "guided");
    const working = recordExposure(round, { case: c10, clock, exposed: true, studied: true });
    expect(caseAssistance(working, problem)).toEqual({ helped: false, exposed: true, fresh: false });
    const draft = reduceProblem(number("18"), { type: "choice", value: "no" });
    const { attempt } = grade(draft, tray, { item: problem });
    const event = problemSubmission({ ...blankProfile(), review: working }, "problems", draft, attempt, problem, problemResponse(draft), clock);
    const applied = applyReview(working, event.input);
    expect(applied.decision).toMatchObject({ outcome: "assisted", skill: { due: "2026-05-02", attempts: 1 } });
    expect(Object.keys(applied.state.skills)).toEqual([historyKey(c10)]);
    expect(applied.state.round?.used).toBe(0);

    const revealedProblem = recordExposure(emptyReview(), { case: { ...problem, revision: 2 }, clock, helped: true, exposed: true });
    expect(caseAssistance(revealedProblem, c10)).toMatchObject({ helped: true, exposed: true });
    expect(caseAssistance(revealedProblem, getProblemCase(catalogue.problems[2], 1, "uk")).fresh).toBe(true);
  });
});

describe("QA12 self-assessed work", () => {
  const item = getProblemCase(catalogue.problems[1], 0, "en");
  const start = () => reduceProblem(number("Six can supply one more seed per pot."), { type: "compare", id: "frozen" });

  it("requires completed work or the paper indicator and a deliberate rating", () => {
    const empty = emptyProblemDraft();
    expect(reduceProblem(empty, { type: "compare", id: "blank" })).toBe(empty);
    const paper = reduceProblem(reduceProblem(empty, { type: "paper", value: true }), { type: "compare", id: "paper" });
    expect(paper).toMatchObject({ phase: "compare", comparison: "original", frozen: { paper: true, rating: "" } });
    expect(checkProblem({ draft: paper, item, kind: "self-assessment", answer: explanation, eventId: "blank choice", mediaReady: true }))
      .toMatchObject({ kind: "invalid", field: "rating", key: "selfRating" });
    const rated = reduceProblem(paper, { type: "rating", value: "miss" });
    expect(grade(rated, explanation, { item }).attempt).toMatchObject({ method: "self-assessment", declaredChoice: "miss", outcome: "miss" });
    const stuck = checkProblem({ draft: empty, item, kind: "self-assessment", eventId: "stuck", mediaReady: true, dontKnow: true });
    expect(stuck).toMatchObject({ kind: "graded", attempt: { outcome: "miss" } });
  });

  it("preserves frozen work after edits and awards independent evidence only once", () => {
    const viewed = start();
    const review = recordComparison(emptyReview(), { case: item, comparisonId: "frozen", clock });
    expect(Object.keys(review.events)).toHaveLength(0);
    expect(caseAssistance(review, item)).toMatchObject({ exposed: true, fresh: false });
    const rated = reduceProblem(viewed, { type: "rating", value: "independent" });
    const editing = reduceProblem(reduceProblem(rated, { type: "edit" }), { type: "text", value: "Four more, then two remain." });
    const revised = reduceProblem(reduceProblem(editing, { type: "compare", id: "second-freeze" }), { type: "rating", value: "independent" });
    expect(grade(revised, explanation, { item }).attempt).toMatchObject({ declaredChoice: "independent", exposed: true, outcome: "assisted" });
    expect(problemResponse(revised).text).toBe("Four more, then two remain.");
    const recovered = reduceProblem(JSON.parse(JSON.stringify(revised)) as ProblemDraft, { type: "original" });
    expect(problemResponse(recovered).text).toBe("Six can supply one more seed per pot.");
    const { attempt } = grade(recovered, explanation, { item });
    expect(attempt).toMatchObject({ declaredChoice: "independent", comparisonId: "frozen", outcome: "independent" });
    const staged = problemSubmission({ ...blankProfile(), review }, "problems", recovered, attempt, item, problemResponse(recovered), clock);
    const committed = applyReview(review, staged.input);
    expect(committed.decision).toMatchObject({ outcome: "independent", change: "independent", skill: { independent: 1, due: "2026-05-04" },
      submission: { method: "self-assessment", declaredChoice: "independent" } });
    expect(applyReview(committed.state, { ...staged.input, eventId: "different" }).decision?.outcome).toBe("assisted");
    expect(applyReview(review, { ...staged.input, case: { ...item, locale: "uk" } }).decision?.outcome).toBe("assisted");
    expect(applyReview(review, { ...staged.input, case: { ...item, revision: 2 } }).decision?.outcome).toBe("assisted");
  });

  it("retains reported choice when previous disclosure or extra help changes effective outcome", () => {
    const draft = reduceProblem(reduceProblem(reduceProblem(number("My idea"), { type: "reveal" }),
      { type: "compare", id: "after disclosure" }), { type: "rating", value: "independent" });
    const { attempt } = grade(draft, explanation, { item });
    expect(attempt).toMatchObject({ exposed: true, declaredChoice: "independent", outcome: "assisted" });
    const rated = reduceProblem(start(), { type: "rating", value: "assisted" });
    const stated = grade(rated, explanation, { item });
    expect(stated.attempt).toMatchObject({ declaredChoice: "assisted", outcome: "assisted", helped: false });
  });
});

describe("QA12 catalogue and challenge selection", () => {
  const filters = { topic: "", collectionId: "", pictures: "any" as const, query: "" };
  it("only matches whole local words in reviewed search text and preserves set order", () => {
    const ids = (query: string) => findProblems(catalogue, { ...filters, query }, { sharing: "Sharing" }).map(p => p.id);
    expect(ids("  SEEDS ")).toEqual(["P01", "P02"]);
    expect(ids("seeds   pots")).toEqual(["P01"]);
    expect(ids("SHARING")).toEqual(["P01", "P02"]);
    expect(ids("seed")).toEqual([]);
    expect(ids("remainder")).toEqual([]);
    expect(ids("")).toEqual(["P01", "P02", "P03"]);
    expect(findProblems(catalogue, { ...filters, pictures: "without" })).toEqual([]);
    const moved = { ...catalogue, problems: [...catalogue.problems, catalogue.problems[1]],
      collection: { ...catalogue.collection, entries: [...catalogue.collection.entries].reverse() } };
    expect(findProblems(moved, { ...filters, collectionId: "garden-club" }).map(p => p.id)).toEqual(["P03", "P02", "P01"]);
    const uk: ProblemCatalogue = { ...catalogue, locale: "uk", problems: [summary("P01", { searchText: "Розклади п’ять насінин." })] };
    expect(findProblems(uk, { ...filters, query: "ять" })).toEqual([]);
    expect(findProblems(uk, { ...filters, query: "П’ЯТЬ" })).toHaveLength(1);
  });

  it("prefers a compatible unfinished challenge, then a fresh case in the selected topic", () => {
    const item = getProblemCase(catalogue.problems[2], 0, "en");
    const review = recordExposure(emptyReview(), { case: item, clock, exposed: true });
    expect(selectChallenge(catalogue, { review, topic: "arrays" })).toMatchObject({ problem: { id: "P03" }, caseIndex: 1 });
    expect(selectChallenge(catalogue, { review, topic: "arrays", unfinished: { problemId: "P02", caseId: "B" } }))
      .toMatchObject({ problem: { id: "P02" }, caseIndex: 1 });
    expect(selectChallenge(catalogue, { review, topic: "arrays", available: () => false })).toBeNull();
    expect(selectChallenge(catalogue, { review, topic: "digits" })).toBeNull();
  });
});

it("stages disclosed P03 answers as assisted before the scheduler receives them", () => {
  const item = getProblemCase(catalogue.problems[2], 0, "uk");
  const draft = reduceProblem(number("18"), { type: "choice", value: "no" });
  const answer = { kind: "combined", capacity: 18, fit: "no" } as const;
  const history = recordExposure(emptyReview(), { case: { ...item, cardId: "C10", locale: "en" }, clock, helped: true });
  const input = { item, draft, kind: answer.kind, answer, eventId: "first", mediaReady: true };
  expect(checkProblem({ ...input, history })).toMatchObject({ attempt: { helped: true, outcome: "assisted" } });
  expect(checkProblem({ ...input, item: { ...item, explored: true } })).toMatchObject({
    attempt: { exposed: true, outcome: "assisted" },
  });
});
