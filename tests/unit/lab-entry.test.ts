import { describe, expect, it } from "vitest";
import { editions, type Edition } from "../../src/content/editions";
import { blankProfile } from "../../src/storage/learner";
import { applyReview, historyKey, recordExposure, reserveReview, startRound, studyClock } from "../../src/learning/review";
import { labEntry, practiceCase, reviewCase } from "../../src/review-catalog";

const { resources, steps } = editions();
const clock = studyClock("2026-05-01T10:00:00Z", "UTC");

describe.each(["en", "uk", "ru"] as const)("lab selection in %s", locale => {
  const { workbook }: Edition = JSON.parse(steps[resources[locale].path]);
  const cards = workbook.inventory.cards;
  const frame = cards.find(card => card.id === "C10")!;
  const first = reviewCase(frame, 0, workbook);
  const second = reviewCase(frame, 1, workbook);

  it("uses the same model, help and assessment exclusions as the queue, in delivery order", () => {
    const profile = blankProfile();
    profile.review = recordExposure(profile.review, { case: first, clock, helped: true });
    expect(labEntry(frame, workbook, profile)).toEqual({ index: 1, mode: "fresh" });
    profile.slices.seen = new Set(frame.cases[1].modelKeys);
    expect(labEntry(frame, workbook, profile)).toEqual({ index: 6, mode: "fresh" });
    profile.review = applyReview(profile.review, { eventId: "miss", clock, outcome: "miss",
      case: reviewCase(frame, 6, workbook) }).state;
    expect(labEntry(frame, workbook, profile)).toEqual({ index: 3, mode: "fresh" });
    profile.slices.seen = new Set(frame.cases.slice(1).flatMap(c => c.modelKeys ?? []));
    expect(labEntry(frame, workbook, profile)).toEqual({ index: 0, mode: "supported" });
    expect(labEntry(frame, workbook, profile, 4)).toEqual({ index: 4, mode: "resume" });
  });

  it("retains the reserved case even when a different example is fresh", () => {
    const profile = blankProfile();
    profile.review = reserveReview(startRound(profile.review, "r"), {
      kind: "new", key: historyKey(second), case: second,
    });
    expect(labEntry(frame, workbook, profile)).toEqual({ index: 1, mode: "resume" });
    expect(profile.review.round?.used).toBe(0);
  });

  it("matches the shown distribution to reconstruction givens without publishing the total", () => {
    const profile = blankProfile();
    const card = cards.find(card => card.id === "C03")!;
    expect(card.cases[0].modelKeys).toEqual(["groups/3/4/1"]);
    profile.slices.division = { seen: new Set(["13/4", "14/4"]) };
    expect(practiceCase(card, 0, workbook, profile).explored).toBeFalsy();
    expect(practiceCase(card, 1, workbook, profile).explored).toBe(true);
    profile.slices.division = { seen: new Set(["13/3"]) };
    expect(practiceCase(card, 0, workbook, profile).explored).toBe(true);
    expect(practiceCase(card, 1, workbook, profile).explored).toBeFalsy();
  });

  it("separates division and numeral views from an unrelated example", () => {
    const profile = blankProfile();
    const division = cards.find(card => card.id === "C05")!;
    const digits = cards.find(card => card.id === "C12")!;
    profile.slices.division = { seen: new Set(["11/4"]) };
    expect(labEntry(division, workbook, profile)).toEqual({ index: 1, mode: "fresh" });
    expect(labEntry(digits, workbook, profile)).toEqual({ index: 0, mode: "fresh" });
    profile.slices.seen = new Set(["digits/203"]);
    expect(labEntry(digits, workbook, profile)).toEqual({ index: 1, mode: "fresh" });
  });
});
