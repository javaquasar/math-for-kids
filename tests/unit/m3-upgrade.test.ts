import { describe, expect, it } from "vitest";
import { editions, type Edition } from "../../src/content/editions";
import { choosePractice, initialRun } from "../../src/practice-session";
import { blankProfile } from "../../src/storage/learner";
import { nextPracticeIndex } from "../../src/review-catalog";
import { applyReview, buildQueue, caseAssistance, emptyReview, historyKey, pauseRound, recordExposure,
  reserveReview, resumeRound, reviewSkills, startRound, studyClock, type ReviewCase } from "../../src/learning/review";

const publication = editions();
const workbook = (locale: ReviewCase["locale"]): Edition["workbook"] => {
  const edition: Edition = JSON.parse(publication.steps[publication.resources[locale].path]);
  return edition.workbook;
};
const clock = studyClock("2026-05-04T10:00:00Z", "UTC");
const wordCards = ["C06", "C11", "C15"];

function item(cardId: keyof typeof reviewSkills, revision: number): ReviewCase {
  return { cardId, caseId: "B", equivalenceId: cardId + "-B", revision, checkId: cardId + "-check", skillId: reviewSkills[cardId],
    scope: wordCards.includes(cardId) ? "language" : "mathematics", locale: "en", available: true, topic: "test" };
}

describe("M3 compatible practice drafts", () => {
  const cases = [
    ["C05", "B", "en", 1, 2, 2, true, true],
    ["C05", "A", "uk", 1, 2, undefined, false, false],
    ["C10", "B", "en", 1, 2, 2, true, true],
    ["C10", "B", "uk", 1, 2, 2, false, false],
    ["C10", "H", "en", 1, 2, 3, true, false],
    ["C10", "H", "uk", 1, 2, 3, true, false],
    ["C10", "H", "ru", 1, 2, 3, true, false],
    ["C10", "D", "ru", 1, 2, undefined, false, true],
    ["C13", "G", "ru", 1, 2, 3, false, false],
    ["C11", "A", "en", 1, 3, 2, true, false],
    ["C11", "A", "uk", 1, 3, undefined, false, false],
    ["C11", "C", "en", 2, 3, 3, false, false],
    ["C15", "A", "ru", 1, 2, 3, true, false],
    ["C15", "B", "ru", 1, 2, 3, false, false],
  ] as const;

  it.each(cases)("migrates %s %s draft in %s from %s to %s", (id, caseId, locale, oldRevision, revision, version, clueChanged, solutionChanged) => {
    const source = workbook(locale).inventory.cards.find(card => card.id === id)!;
    const card = { ...source, revision };
    const index = card.cases.findIndex(entry => entry.caseId === caseId);
    const practice = card.cases[index];
    const solution = JSON.parse(publication.steps[practice.solution.path]);
    const profile = blankProfile();
    const clue = "cached clue";
    const attempt = { eventId: "historical", revision: oldRevision, locale, outcome: "assisted" };
    const run = { ...initialRun, index, revision: oldRevision, check: id + "-check", identity: practice.equivalenceId,
      deliveryVersion: version, phase: "explanation", draft: { ...initialRun.draft, text: "my work" }, attempts: [attempt],
      outcome: "assisted", helped: true, hinted: true, exposed: true, clue, clueOpen: true, solution } as const;
    const key = `${locale}/${id}/${index}`;
    profile.slices.practice = { current: { [id]: run }, drafts: { [key]: run } };
    const upgraded = choosePractice(profile, card, index);
    const book = upgraded.slices.practice as { current: Record<string, typeof run>; drafts: Record<string, typeof run> };
    expect(book.current[id]).toEqual(book.drafts[key]);
    expect(book.current[id]).toMatchObject({ index, revision, deliveryVersion: version, identity: practice.equivalenceId,
      draft: { text: "my work" }, attempts: [attempt], phase: "explanation", helped: true, hinted: true, exposed: true, outcome: "assisted" });
    expect(book.current[id].clue).toBe(clueChanged ? undefined : clue);
    expect(book.current[id].clueOpen).toBe(!clueChanged);
    expect(book.current[id].solution).toBe(solutionChanged ? undefined : solution);
    expect(upgraded.review).toBe(profile.review);
    expect(nextPracticeIndex(card, index, book.current[id].deliveryVersion)).toBe(nextPracticeIndex(card, index, version));
  });

  it("rejects an unreviewed revision, changed check, or mismatched case", () => {
    const card = { ...workbook("en").inventory.cards.find(card => card.id === "C10")!, revision: 2 };
    const old = { ...initialRun, revision: 1, check: "C10-check", identity: "C10-A", draft: { ...initialRun.draft, text: "18" } };
    for (const change of [{ revision: 0 }, { revision: 3 }, { check: "different" }, { identity: "C10-B" }]) {
      const run = { ...old, ...change };
      const profile = blankProfile();
      profile.slices.practice = { current: { C10: run }, drafts: { "en/C10/0": run } };
      const book = choosePractice(profile, card, 0).slices.practice as { current: Record<string, typeof old> };
      expect(book.current.C10.draft.text).toBe("");
    }
  });
});

describe("M3 dated evidence and active seats", () => {
  it.each([
    ["C05", 1, 2], ["C10", 1, 2], ["C13", 1, 2], ["C15", 1, 2], ["C11", 1, 3], ["C11", 2, 3],
  ] as const)("keeps %s revision %s's paused position at revision %s", (id, oldRevision, revision) => {
    const old = item(id, oldRevision);
    const latest = item(id, revision);
    const paused = pauseRound(reserveReview(startRound(emptyReview(), "saved"), { case: old, key: historyKey(old), kind: "new" }));
    const input = { clock, locale: "en" } as const;
    expect(buildQueue(paused, [latest], input).active).toEqual(paused.round?.active);
    const original = resumeRound(paused);
    const event = { clock, eventId: "pending", roundId: "saved", position: original.round!.active!.position, outcome: "independent" } as const;
    const saved = applyReview(original, { ...event, case: old });
    expect(saved.decision?.submission.case.revision).toBe(oldRevision);
    expect(applyReview(saved.state, { ...event, case: latest })).toMatchObject({ status: "duplicate", decision: saved.decision });
    expect(applyReview(original, { ...event, case: latest }).status).toBe("committed");
    for (const wrong of [{ revision: 0 }, { revision: revision + 1 }, { skillId: reviewSkills.C03 },
      { checkId: "different" }, { locale: "uk" as const }, { equivalenceId: id + "-A" }]) {
      expect(applyReview(original, { ...event, case: { ...latest, ...wrong } }).status).toBe("stale");
    }
    const fresh = reserveReview(startRound(emptyReview(), "saved"), { case: latest, key: historyKey(latest), kind: "new" });
    expect(applyReview(fresh, { ...event, case: old }).status).toBe("stale");
  });

  it("continues to share C10/P03 mathematics and isolate historical recall by language", () => {
    const old = item("C10", 1);
    const problem: ReviewCase = { ...old, cardId: "P03", activityKind: "problem", checkId: "P03-check", locale: "ru" };
    const shared = recordExposure(emptyReview(), { case: old, clock, exposed: true });
    expect(caseAssistance(shared, problem).exposed).toBe(true);
    expect(caseAssistance(recordExposure(emptyReview(), { case: problem, clock, exposed: true }), item("C10", 2)).exposed).toBe(true);
    const lexical = recordExposure(emptyReview(), { case: item("C11", 1), clock, exposed: true });
    expect(caseAssistance(lexical, item("C11", 3)).exposed).toBe(true);
    expect(caseAssistance(lexical, { ...item("C11", 3), locale: "uk" }).fresh).toBe(true);
  });
});
