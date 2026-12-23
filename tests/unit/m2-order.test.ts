import { describe, expect, it } from "vitest";
import { editions, type Edition } from "../../src/content/editions";
import type { ProblemCatalogue } from "../../src/content/problem-schema";
import { getProblemCase } from "../../src/learning/problems";
import { historyKey, pauseRound, recordExposure, reserveReview, startRound, studyClock } from "../../src/learning/review";
import { choosePractice, initialRun } from "../../src/practice-session";
import { nextPracticeCase, nextPracticeIndex, practiceEntry, practiceOrder, reviewCase } from "../../src/review-catalog";
import { blankProfile } from "../../src/storage/learner";

const { resources, steps } = editions();
const edition: Edition = JSON.parse(steps[resources.en.path]);
const { workbook } = edition;
const clock = studyClock("2026-05-01T10:00:00Z", "UTC");
const card = (id: string) => workbook.inventory.cards.find(item => item.id === id)!;
const frame = card("C10");
const transfer = card("C13");

describe("versioned practice delivery", () => {
  it("keeps canonical indices and historical continuation with the three new orders", () => {
    for (const [id, order] of [["C10", "ABGDCEFHIKLMNOP"], ["C13", "AGHBCDEFIJKLMNOP"], ["C14", "ABDCEFKLMNOP"]]) {
      const item = card(id);
      expect(practiceOrder(item).map(index => item.cases[index].caseId).join("")).toBe(order);
    }
    expect(nextPracticeIndex(frame, 1, 2)).toBe(3);
    expect(nextPracticeIndex(transfer, 0, 2)).toBe(1);
    expect(nextPracticeIndex(frame, 2)).toBe(3);
    expect(nextPracticeIndex(frame, 3)).toBe(4);
    expect(nextPracticeIndex(frame, 1, 3)).toBe(6);
    expect(nextPracticeIndex(transfer, 0, 3)).toBe(6);
    expect(nextPracticeIndex(card("C14"), 1, 3)).toBe(3);
    expect(nextPracticeIndex(card("C14"), 1, 2)).toBe(2);
  });

  it("skips disclosed direct entry and next cases without changing a saved or reserved position", () => {
    const catalogue: ProblemCatalogue = JSON.parse(steps[edition.problems.path]);
    const p03 = catalogue.problems.find(problem => problem.id === "P03")!;
    const profile = blankProfile();
    profile.review = recordExposure(profile.review, { case: getProblemCase(p03, 0, "uk"), clock, exposed: true });
    expect(practiceEntry(frame, workbook, profile)).toEqual({ index: 1, mode: "fresh" });
    for (const index of [1, 6]) {
      profile.review = recordExposure(profile.review, { case: reviewCase(frame, index, workbook), clock, exposed: true });
    }
    expect(nextPracticeCase(frame, 1, 3, workbook, profile)).toBe(3);
    expect(nextPracticeCase(frame, 1, 2, workbook, profile)).toBe(3);
    expect(practiceEntry(frame, workbook, profile, 6)).toEqual({ index: 6, mode: "resume" });
    const reserved = reviewCase(frame, 1, workbook);
    profile.review = pauseRound(reserveReview(startRound(profile.review, "saved"), {
      case: reserved, key: historyKey(reserved), kind: "new",
    }));
    expect(practiceEntry(frame, workbook, profile)).toEqual({ index: 1, mode: "resume" });
    expect(profile.review.round?.used).toBe(0);
  });

  it("continues digits through eligible examples rather than revisiting a shown one", () => {
    const profile = blankProfile();
    profile.review = recordExposure(profile.review, { case: reviewCase(transfer, 6, workbook), clock, exposed: true });
    expect(nextPracticeCase(transfer, 0, 3, workbook, profile)).toBe(7);
    expect(nextPracticeCase(transfer, 0, 2, workbook, profile)).toBe(1);
    const mistake = card("C14");
    profile.review = recordExposure(profile.review, { case: reviewCase(mistake, 3, workbook), clock, exposed: true });
    expect(nextPracticeCase(mistake, 1, 3, workbook, profile)).toBe(2);
    for (let index = 0; index < mistake.cases.length; index++) {
      profile.review = recordExposure(profile.review, { case: reviewCase(mistake, index, workbook), clock, exposed: true });
    }
    expect(nextPracticeCase(mistake, 1, 3, workbook, profile)).toBeUndefined();
    expect(practiceEntry(mistake, workbook, profile)).toEqual({ index: 0, mode: "supported" });
  });

  it.each([2, undefined] as const)("keeps a reserved run's %s delivery through an edition switch", version => {
    const profile = blankProfile();
    const item = reviewCase(frame, 2, workbook);
    const draft = { ...initialRun, deliveryVersion: version, index: 2, revision: item.revision,
      check: item.checkId, identity: item.equivalenceId, helped: true, draft: { ...initialRun.draft, text: "12" } };
    profile.slices.practice = { current: { C10: draft }, drafts: { "en/C10/2": draft } };
    const book: Edition = JSON.parse(steps[resources.uk.path]);
    const localized = book.workbook.inventory.cards.find(value => value.id === "C10")!;
    const selected = choosePractice(profile, localized, 2).slices.practice as {
      current: Record<string, typeof draft>; drafts: Record<string, typeof draft>;
    };
    expect(selected.current.C10).toMatchObject({ index: 2, identity: item.equivalenceId, helped: true, draft: { text: "" } });
    expect(selected.current.C10.deliveryVersion).toBe(version);
    expect(selected.drafts["en/C10/2"].draft.text).toBe("12");
    expect(nextPracticeIndex(localized, 2, version)).toBe(version === 2 ? 4 : 3);
  });

  it.each([["C01", "loose"], ["C09", "p"]])("keeps the previous revision's stable choice, help, and delivery in %s", (id, choice) => {
    const item = { ...card(id), revision: 2 };
    const profile = blankProfile();
    const draft = { ...initialRun, revision: 1, deliveryVersion: 2, identity: item.cases[0].equivalenceId,
      check: id + "-check", phase: "explanation", draft: { ...initialRun.draft, choice },
      outcome: "assisted", helped: true, exposed: true, clue: "previous clue" } as const;
    profile.slices.practice = { current: { [id]: draft }, drafts: { [`en/${id}/0`]: draft } };
    const saved = choosePractice(profile, item, 0).slices.practice as { current: Record<string, typeof draft> };
    expect(saved.current[id]).toMatchObject({ ...draft, revision: 2 });
  });
});
