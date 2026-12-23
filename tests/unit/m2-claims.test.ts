import { expect, test } from "vitest";
import { editions, type Edition } from "../../src/content/editions";
import type { Prompt, Solution } from "../../src/content/inventory-schema";
import { applyReview, buildQueue, emptyReview, reserveReview, reviewedWorkedCase, startRound, studyClock } from "../../src/learning/review";

const release = editions();
const locales = ["en", "uk", "ru"] as const;
const terms = {
  en: { factor: "factor", multiple: "multiple" },
  uk: { factor: "множник", multiple: "кратне" },
  ru: { factor: "множитель", multiple: "кратно" },
} as const;

test.each(locales)("%s C09 holds the leading value fixed and varies the relationship", locale => {
  const { workbook }: Edition = JSON.parse(release.steps[release.resources[locale].path]);
  const card = workbook.inventory.cards.find(card => card.id === "C09")!;
  const smallerFirst: string[] = [];
  const productFirst: string[] = [];
  for (const item of card.cases) {
    const prompt: Prompt = JSON.parse(release.steps[item.prompt.path]);
    const solution: Solution = JSON.parse(release.steps[item.solution.path]);
    const fact = prompt.scenes[0];
    if (fact.kind !== "fact") throw new Error("Missing multiplication fact");
    const starts = prompt.choices.map(option => Number(option.label.match(/^\d+/)?.[0]));
    expect(starts[0], item.caseId).toBe(starts[1]);
    expect(prompt.choices.map(option => option.id)).toEqual(["q", "p"]);
    expect(solution.answer).toBe(["A", "C", "E", "K", "N", "O"].includes(item.caseId) ? "p" : "q");
    const beginsWithProduct = starts[0] === fact.product;
    for (const option of prompt.choices) {
      const values = option.label.match(/\d+/g)?.map(Number);
      expect(values, item.caseId + "/" + option.id).toHaveLength(4);
      const other = values![1];
      expect(values).toEqual([starts[0], other, other, starts[0]]);
      if (beginsWithProduct) expect([fact.left, fact.right]).toContain(other);
      else expect(other).toBe(fact.product);
      const factorIndex = option.label.indexOf(terms[locale].factor);
      const multipleIndex = option.label.indexOf(terms[locale].multiple);
      expect(factorIndex).toBeGreaterThan(0);
      expect(multipleIndex).toBeGreaterThan(0);
      expect(factorIndex < multipleIndex).toBe((option.id === solution.answer) !== beginsWithProduct);
    }
    if (beginsWithProduct) productFirst.push(item.caseId);
    else {
      expect([fact.left, fact.right]).toContain(starts[0]);
      smallerFirst.push(item.caseId);
    }
  }
  expect(smallerFirst).toEqual(["A", "C", "E", "K", "N", "O"]);
  expect(productFirst).toEqual(["B", "D", "F", "L", "M", "P"]);
  expect(card.revision).toBe(2);
});

test.each(["C01", "C09"])("accepts a saved revision-one %s seat at the same revision-two case", cardId => {
  const original = reviewedWorkedCase(cardId + "-B", "uk");
  const latest = { ...original, revision: 2 };
  const old = { ...original, revision: 1 };
  const clock = studyClock("2026-12-17T10:00:00Z", "UTC");
  const state = reserveReview(startRound(emptyReview(), "m2"), {
    case: old, key: old.scope === "language" ? old.skillId + "/uk" : old.skillId, kind: "new",
  });
  const active = buildQueue(state, [latest], { clock, locale: "uk" }).active;
  expect(active).toEqual(state.round?.active);
  const event = { clock, roundId: "m2", position: state.round!.active!.position, eventId: "check", outcome: "independent" } as const;
  expect(applyReview(state, { ...event, case: old }).decision?.submission.case.revision).toBe(1);
  const result = applyReview(state, { ...event, case: latest });
  expect(result.decision?.submission.case.revision).toBe(2);
  expect(applyReview(result.state, { ...event, case: old }).status).toBe("duplicate");
  for (const incompatible of [{ revision: 3 }, { checkId: "different" }, { equivalenceId: cardId + "-A" }, { locale: "en" }] as const) {
    expect(applyReview(state, { ...event, case: { ...latest, ...incompatible } }).status).toBe("stale");
  }
});
