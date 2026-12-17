import { describe, expect, it } from "vitest";
import { editions, type Edition } from "../../src/content/editions";
import type { Prompt, Solution } from "../../src/content/inventory-schema";
import type { ProblemCatalogue } from "../../src/content/problem-schema";
import { getProblemCase } from "../../src/learning/problems";
import { applyReview, caseAssistance, emptyReview, recordComparison, recordExposure,
  recordWorkedResult, reviewSkills, studyClock, type ReviewCase } from "../../src/learning/review";
import { restoreWorkedResults } from "../../src/learning/worked-history";

const publication = editions();
const clock = studyClock("2026-04-04T10:00:00Z", "UTC");
function edition(locale: ReviewCase["locale"]): Edition {
  return JSON.parse(publication.steps[publication.resources[locale].path]);
}
function problem(id: string, index: number, locale: ReviewCase["locale"] = "en") {
  const { problems } = edition(locale);
  const catalogue: ProblemCatalogue = JSON.parse(publication.steps[problems.path]);
  return getProblemCase(catalogue.problems.find(p => p.id === id)!, index, locale);
}
function card(id: keyof typeof reviewSkills, caseId: string, locale: ReviewCase["locale"] = "en"): ReviewCase {
  const { workbook } = edition(locale);
  const summary = workbook.inventory.cards.find(c => c.id === id)!;
  const sharing = id === "C04" ? workbook.prompts.find(p => p.identity.caseId === caseId)!.identity : undefined;
  const item = sharing ?? summary.cases.find(item => item.caseId === caseId)!;
  return { cardId: id, caseId, locale, revision: summary.revision, equivalenceId: item.equivalenceId,
    checkId: sharing?.checkId ?? id + "-check", skillId: reviewSkills[id], topic: summary.lesson, available: true,
    scope: ["C01", "C06", "C08", "C11"].includes(id) ? "language" : "mathematics" };
}

describe("directed worked facts", () => {
  it("protects other calculations during the original comparison without grading the explanation", () => {
    const source = problem("P02", 0);
    const target = card("C05", "C", "uk");
    const review = recordComparison(emptyReview(), { case: source, comparisonId: "own", clock });
    expect(caseAssistance(review, source, "own").fresh).toBe(true);
    expect(caseAssistance(review, source).fresh).toBe(false);
    expect(caseAssistance(review, target)).toEqual({ fresh: false, helped: false, exposed: true });
    expect(caseAssistance(review, card("C05", "A")).fresh).toBe(true);
    expect(caseAssistance(review, problem("P01", 0)).fresh).toBe(true);
    expect(Object.keys(review.events)).toHaveLength(0);
    const grade = applyReview(review, { eventId: "target", case: target, outcome: "independent", clock });
    expect(grade.decision).toMatchObject({ outcome: "assisted", context: { fresh: false, exposed: true } });
    expect(grade.state.skills[source.skillId]).toBeUndefined();
    expect(applyReview(grade.state, { eventId: "target", case: target, outcome: "independent", clock }).state).toBe(grade.state);
  });

  it("blocks only named later computations and preserves source independence in the reverse direction", () => {
    const edges = [
      [problem("P02", 1), problem("P01", 0)], [card("C03", "A"), card("C05", "D")],
      [card("C03", "B"), card("C05", "C")], [card("C03", "E"), card("C05", "A")],
      [card("C03", "F"), problem("P01", 0)], [card("C04", "D"), card("C05", "D")],
      [card("C02", "A"), card("C05", "B")], [card("C02", "D"), problem("P01", 1)],
      [card("C01", "C", "uk"), problem("P01", 0, "ru")], [card("C06", "D", "ru"), problem("P01", 0, "uk")],
    ];
    for (const [source, target] of edges) {
      const initial = emptyReview();
      expect(caseAssistance(initial, target).fresh).toBe(true);
      expect(caseAssistance(recordExposure(initial, { case: source, clock, helped: true }), target).fresh).toBe(true);
      const loaded = applyReview(initial, { eventId: "miss", case: source, outcome: "miss", clock, exposed: true }).state;
      expect(caseAssistance(loaded, target).fresh).toBe(true);
      expect(caseAssistance(recordWorkedResult(initial, { case: source, clock }), target).exposed).toBe(true);
      expect(recordWorkedResult(initial, { case: { ...source, revision: source.revision + 1 }, clock })).toBe(initial);
      const reversed = recordExposure(initial, { case: target, clock, exposed: true });
      expect(caseAssistance(reversed, source).fresh).toBe(true);
    }
  });

  it("preserves old events and cues, and restores only an identified worked view or saved P02 comparison", () => {
    const source = card("C03", "B");
    const target = card("C05", "C");
    const entry = edition("en").workbook.inventory.cards.find(c => c.id === "C03")!.cases[1];
    const solution = JSON.parse(publication.steps[entry.solution.path]);
    const sourceDraft = { identity: source.equivalenceId, revision: source.revision, check: source.checkId,
      index: 1, solution, exposed: true, phase: "explanation" };
    const review = applyReview(emptyReview(), { eventId: "success", case: source, outcome: "independent", clock }).state;
    expect(caseAssistance(restoreWorkedResults(review, {}), target).fresh).toBe(true);
    const slices = (phase: string, identity = source.equivalenceId) => ({
      practice: { drafts: { "en/C03/1": { ...sourceDraft, phase, identity } } },
    });
    expect(caseAssistance(restoreWorkedResults(review, slices("explanation")), target).fresh).toBe(true);
    const exposed = recordExposure(review, { case: source, clock, exposed: true });
    expect(caseAssistance(restoreWorkedResults(exposed, slices("miss")), target).fresh).toBe(true);
    expect(caseAssistance(restoreWorkedResults(exposed, slices("explanation", "C03-A")), target).fresh).toBe(true);
    const otherEntry = edition("en").workbook.inventory.cards.find(c => c.id === "C03")!.cases[4];
    const otherSolution = JSON.parse(publication.steps[otherEntry.solution.path]);
    const swapped = { practice: { drafts: { "en/C03/1": { ...sourceDraft, solution: otherSolution } } } };
    expect(caseAssistance(restoreWorkedResults(exposed, swapped), target).fresh).toBe(true);
    const repaired = restoreWorkedResults(exposed, slices("explanation"));
    expect(caseAssistance(repaired, target).exposed).toBe(true);
    expect(repaired.events).toBe(review.events);
    expect(repaired.skills).toBe(review.skills);
    expect(repaired.cues).toBe(review.cues);
    expect(restoreWorkedResults(repaired, slices("explanation"))).toBe(repaired);
    const problemSource = problem("P02", 1);
    const historic = recordExposure(review, { case: problemSource, clock, exposed: true });
    expect(caseAssistance(restoreWorkedResults(historic, {}), problem("P01", 0)).exposed).toBe(true);
    const compared = recordComparison(review, { case: problemSource, comparisonId: "interrupted", clock });
    const earlier = { ...compared, evidence: Object.fromEntries(Object.entries(compared.evidence)
      .filter(([key]) => !key.includes("P01-A"))) };
    const recovered = restoreWorkedResults(earlier, {});
    expect(caseAssistance(recovered, problemSource, "interrupted").fresh).toBe(true);
    expect(caseAssistance(recovered, problem("P01", 0)).exposed).toBe(true);
  });
});


describe("worked arrays and tray decisions", () => {
  const edges = [
    ["C07", "C", "H"], ["C07", "F", "E"], ["C08", "A", "H"], ["C08", "B", "F"],
    ["C08", "E", "B"], ["C08", "F", "D"], ["C11", "C", "H"], ["C11", "E", "D"],
  ] as const;

  function resource(item: ReviewCase) {
    const { workbook } = edition(item.locale);
    return workbook.inventory.cards.find(c => c.id === item.cardId)!.cases.find(c => c.caseId === item.caseId)!;
  }

  it("matches published dimensions and supply in each edition without confusing language evidence or unrelated facts", () => {
    for (const locale of ["en", "uk", "ru"] as const) for (const [id, sourceId, targetId] of edges) {
      const source = card(id, sourceId, locale);
      const target = card("C10", targetId, locale === "ru" ? "en" : "ru");
      const solution: Solution = JSON.parse(publication.steps[resource(source).solution.path]);
      const prompt: Prompt = JSON.parse(publication.steps[resource(target).prompt.path]);
      const [array] = solution.scenes;
      const [tray] = prompt.scenes;
      expect(array.kind).toBe("array");
      expect(tray.kind).toBe("frame");
      if (array.kind !== "array" || tray.kind !== "frame") throw new Error("Expected a worked array and waiting frame");
      expect([array.rows, array.columns].sort()).toEqual([tray.rows, tray.columns].sort());
      expect(array.rows * array.columns + array.spare).toBe(tray.supply);
      const state = emptyReview();
      const helped = recordExposure(state, { case: source, clock, helped: true });
      expect(caseAssistance(helped, target).fresh).toBe(true);
      const missed = applyReview(state, { eventId: "miss", case: source, outcome: "miss", clock, exposed: true }).state;
      expect(caseAssistance(missed, target).fresh).toBe(true);
      const worked = recordWorkedResult(state, { case: source, clock });
      expect(caseAssistance(worked, target)).toEqual({ fresh: false, helped: false, exposed: true });
      expect(caseAssistance(worked, card("C10", "G")).fresh).toBe(true);
      expect(caseAssistance(worked, card("C10", "I")).fresh).toBe(true);
      expect(caseAssistance(worked, { ...source, locale: target.locale }).fresh).toBe(true);
      expect(worked.skills).toBe(state.skills);
      expect(worked.cues).toBe(state.cues);
      expect(caseAssistance(recordExposure(state, { case: target, clock, exposed: true }), source).fresh).toBe(true);
      if (targetId === "B") {
        expect(caseAssistance(worked, problem("P03", 1, target.locale)).exposed).toBe(true);
        expect(caseAssistance(worked, problem("P03", 0, target.locale)).fresh).toBe(true);
      }
    }
    const unmatched = recordWorkedResult(emptyReview(), { case: card("C08", "C"), clock });
    expect(caseAssistance(unmatched, card("C10", "C")).fresh).toBe(true);
    expect(caseAssistance(unmatched, card("C10", "E")).fresh).toBe(true);
  });

  it("shares full rows and explicit leftovers only with the same dividend and divisor", () => {
    const edges = [
      [card("C07", "B"), card("C05", "C", "uk"), 14, 4],
      [card("C07", "F"), card("C05", "D", "ru"), 13, 3],
      [card("C07", "C"), problem("P01", 1, "uk"), 15, 5],
    ] as const;
    for (const [source, target, total, divisor] of edges) {
      const solution: Solution = JSON.parse(publication.steps[resource(source).solution.path]);
      const [scene] = solution.scenes;
      if (scene.kind !== "array") throw new Error("Expected a worked array");
      expect(scene.rows * scene.columns + scene.spare).toBe(total);
      expect(scene.columns).toBe(divisor);
      expect(scene.spare).toBe(total % divisor);
      const review = recordWorkedResult(emptyReview(), { case: source, clock });
      expect(caseAssistance(review, target).exposed).toBe(true);
      expect(caseAssistance(review, problem("P01", 0, "uk")).fresh).toBe(true);
      expect(caseAssistance(review, card("C05", "F", "ru")).fresh).toBe(true);
    }
  });

  it("recovers a verified older rectangle only with matching phase, exposure, language and geometry", () => {
    for (const [id, sourceId, targetId] of edges) {
      const source = card(id, sourceId, "uk");
      const old = { ...source, revision: 1 };
      const target = card("C10", targetId, "ru");
      const solution: Solution = JSON.parse(publication.steps[resource(source).solution.path]);
      const [scene] = solution.scenes;
      if (scene.kind !== "array") throw new Error("Expected a worked array");
      const index = "ABCDEF".indexOf(sourceId);
      const run = { revision: old.revision, check: old.checkId, identity: old.equivalenceId, index,
        phase: "explanation", exposed: true, solution };
      const slices = (draft: unknown, locale = "uk") => ({ practice: { drafts: { [`${locale}/${id}/${index}`]: draft } } });
      const clean = emptyReview();
      const prior = recordExposure(clean, { case: old, clock, exposed: true });
      const recovered = restoreWorkedResults(prior, slices(run));
      expect(caseAssistance(recovered, target).exposed).toBe(true);
      expect(caseAssistance(restoreWorkedResults(clean, slices(run)), target).fresh).toBe(true);
      expect(caseAssistance(restoreWorkedResults(prior, slices({ ...run, phase: "miss" })), target).fresh).toBe(true);
      expect(caseAssistance(restoreWorkedResults(prior, slices({ ...run, solution: {
        ...solution, scenes: [{ ...scene, spare: scene.spare + 1 }],
      } })), target).fresh).toBe(true);
      if (id !== "C07") expect(caseAssistance(restoreWorkedResults(prior, slices(run, "ru")), target).fresh).toBe(true);
      expect(recovered.events).toBe(prior.events);
    }
  });
});


describe("worked totals and multiplication facts", () => {
  it("protects exactly the C03 totals an actual worked view supplies, without following a chain of exposures", () => {
    const cases = [
      [card("C05", "D"), "A"], [card("C04", "D"), "A"], [card("C07", "F"), "A"],
      [card("C05", "C"), "B"], [problem("P02", 0), "B"], [card("C07", "B"), "B"],
      [card("C02", "E"), "D"], [card("C05", "A"), "E"],
      [card("C01", "C", "uk"), "F"], [card("C06", "D", "ru"), "F"],
      [problem("P02", 1), "F"], [problem("P01", 0), "F"],
    ] as const;
    for (const [source, targetId] of cases) {
      const target = card("C03", targetId, "uk");
      const prior = emptyReview();
      expect(caseAssistance(recordExposure(prior, { case: source, clock, exposed: true }), target).fresh).toBe(true);
      const worked = recordWorkedResult(prior, { case: source, clock });
      expect(caseAssistance(worked, target).exposed).toBe(true);
      expect(caseAssistance(worked, card("C03", "C")).fresh).toBe(true);
      expect(caseAssistance(worked, source).fresh).toBe(true);
    }
    const source = card("C05", "D");
    const state = recordWorkedResult(emptyReview(), { case: source, clock });
    expect(caseAssistance(state, source).fresh).toBe(true);
    expect(caseAssistance(state, card("C03", "A")).exposed).toBe(true);
  });

  it("recovers a revision-one C01 worked result without changing its language scope", () => {
    const source = card("C01", "C", "uk");
    const target = problem("P01", 0, "ru");
    const entry = edition("uk").workbook.inventory.cards.find(card => card.id === "C01")!.cases[2];
    const solution: Solution = JSON.parse(publication.steps[entry.solution.path]);
    const old = { ...source, revision: 1 };
    const prior = recordExposure(emptyReview(), { case: old, clock, exposed: true });
    const run = { revision: 1, check: old.checkId, identity: old.equivalenceId, index: 2,
      phase: "explanation", exposed: true, solution };
    const recovered = restoreWorkedResults(prior, { practice: { drafts: { "uk/C01/2": run } } });
    expect(caseAssistance(recovered, target).exposed).toBe(true);
    expect(caseAssistance(recovered, source).exposed).toBe(true);
    expect(caseAssistance(recovered, card("C01", "C", "en")).fresh).toBe(true);
  });

  it("uses both factors and the product when recovering a worked C09 result", () => {
    for (const [sourceId, targetId] of [["B", "B"], ["D", "F"]] as const) {
      const source = card("C09", sourceId);
      const target = card("C10", targetId, "uk");
      const { workbook } = edition("en");
      const entry = workbook.inventory.cards.find(c => c.id === "C09")!.cases.find(c => c.caseId === sourceId)!;
      const solution: Solution = JSON.parse(publication.steps[entry.solution.path]);
      const targetCard = edition("uk").workbook.inventory.cards.find(c => c.id === "C10")!.cases.find(c => c.caseId === targetId)!;
      const targetPrompt: Prompt = JSON.parse(publication.steps[targetCard.prompt.path]);
      const [fact] = solution.scenes;
      const [frame] = targetPrompt.scenes;
      if (fact.kind !== "fact" || frame.kind !== "frame") throw new Error("Expected a fact and a frame");
      expect(fact.product).toBe(frame.supply);
      expect([fact.left, fact.right].sort()).toEqual([frame.rows, frame.columns].sort());
      const state = emptyReview();
      expect(caseAssistance(recordWorkedResult(state, { case: source, clock }), target).exposed).toBe(true);
      const past = recordExposure(state, { case: source, clock, exposed: true });
      const index = sourceId === "B" ? 1 : 3;
      const run = { revision: source.revision, check: source.checkId, identity: source.equivalenceId, index,
        phase: "explanation", exposed: true, solution };
      const slices = (draft: unknown) => ({ practice: { drafts: { [`en/C09/${index}`]: draft } } });
      expect(caseAssistance(restoreWorkedResults(past, slices(run)), target).exposed).toBe(true);
      const saved = { ...source, revision: 1 };
      const prior = recordExposure(state, { case: saved, clock, exposed: true });
      expect(caseAssistance(restoreWorkedResults(prior, slices({ ...run, revision: 1 })), target).exposed).toBe(true);
      const sameProduct = { kind: "fact", left: 2, right: fact.product / 2, product: fact.product };
      expect(caseAssistance(restoreWorkedResults(past, slices({ ...run, solution: { ...solution, scenes: [sameProduct] } })), target).fresh).toBe(true);
    }
  });

  it("recovers an exact former P01 result only after the worked result has recorded exposure", () => {
    const source = problem("P01", 0, "uk");
    const target = card("C03", "F", "ru");
    const key = "problem/P01/1/P01-check/A/P01-A/uk";
    const reviewed = applyReview(emptyReview(), { eventId: "success", case: source, outcome: "independent", clock }).state;
    const saved = { [key]: { phase: "result", eventId: "success", exposed: false } };
    expect(caseAssistance(restoreWorkedResults(reviewed, saved), target).fresh).toBe(true);
    const exposed = recordExposure(reviewed, { case: source, clock, exposed: true });
    expect(caseAssistance(restoreWorkedResults(exposed, saved), target).exposed).toBe(true);
    expect(caseAssistance(restoreWorkedResults(exposed, { [key]: { phase: "result", eventId: "unknown" } }), target).fresh).toBe(true);
    expect(caseAssistance(restoreWorkedResults(exposed, { "problem/P01/1/P01-check/B/P01-B/uk": saved[key] }), target).fresh).toBe(true);
  });

  it("checks the saved C04 final arrangement even with a matching case and earlier exposure", () => {
    const source = card("C04", "D");
    const target = card("C03", "A");
    const { workbook } = edition("en");
    const prompt = workbook.prompts.find(p => p.identity.caseId === "D")!;
    const solution = JSON.parse(publication.steps[prompt.solution.path]);
    const review = recordExposure(emptyReview(), { case: source, clock, exposed: true });
    const slices = (shown: unknown) => ({
      choice: { drafts: { enD: { phase: "explanation", caseId: "D", exposed: true, cases: [prompt.identity] } } },
      choiceExtras: { "en/D/1/can-stop/C04-D": { solution: shown } },
    });
    expect(caseAssistance(restoreWorkedResults(review, slices(solution)), target).exposed).toBe(true);
    const stale = { ...solution, after: { ...solution.after, values: { ...solution.after.values, outside: 2 } } };
    expect(caseAssistance(restoreWorkedResults(review, slices(stale)), target).fresh).toBe(true);
  });
});


it("restores C05 and C11 calculations across approved revisions with the exact archived worked view", () => {
  for (const [id, sourceId, previous, proofRevision, targetId, targetCase] of [
    ["C05", "C", 1, 2, "C03", "B"],
    ["C11", "C", 2, 1, "C10", "H"],
  ] as const) {
    const source = card(id, sourceId, "uk");
    const target = card(targetId, targetCase, "ru");
    const { workbook } = edition("uk");
    const practice = workbook.inventory.cards.find(value => value.id === id)!;
    const index = practice.cases.findIndex(value => value.caseId === sourceId);
    const solution = JSON.parse(publication.steps[practice.cases[index].solution.path]);
    const run = { revision: previous, check: source.checkId, identity: source.equivalenceId, index,
      phase: "explanation", exposed: true, solution };
    const record = recordExposure(emptyReview(), { case: { ...source, revision: proofRevision }, clock, exposed: true });
    const restore = (draft: unknown, locale = "uk") => restoreWorkedResults(record,
      { practice: { drafts: { [`${locale}/${id}/${index}`]: draft } } });
    expect(caseAssistance(restore(run), target).exposed).toBe(true);
    expect(caseAssistance(restore({ ...run, revision: 0 }), target).fresh).toBe(true);
    expect(caseAssistance(restore({ ...run, revision: 4 }), target).fresh).toBe(true);
    if (id === "C11") expect(caseAssistance(restore(run, "ru"), target).fresh).toBe(true);
  }
});
