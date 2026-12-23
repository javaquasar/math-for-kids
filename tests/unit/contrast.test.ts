import { expect, test } from "vitest";
import { editions, type Edition } from "../../src/content/editions";
import type { Prompt, Solution } from "../../src/content/inventory-schema";
import { transferCases } from "../../src/content/transfer";
import { validateTransfer } from "../../src/math/transfer";
import { comparisons } from "../../src/learning/contrast";
import { applyReview, buildQueue, emptyReview, recordExposure, studyClock } from "../../src/learning/review";
import { hintTerms, nextPracticeIndex, reviewCase } from "../../src/review-catalog";
import { disclosed, numeralKey, rectangleKey } from "../../src/learning/model-exposure";

const release = editions();
const load = <T>(path: string): T => JSON.parse(release.steps[path]);

for (const locale of ["en", "uk", "ru"] as const) {
  const { workbook } = load<Edition>(release.resources[locale].path);
  const get = (id: string) => workbook.inventory.cards.find(card => card.id === id)!;

  test(`C11 across all cases asks for a multiplication role in ${locale}`, () => {
    const term = { en: "factor", uk: "множник", ru: "множитель" }[locale];
    for (const item of get("C11").cases) {
      const clue = load<string>(item.clue.path);
      expect(clue.toLowerCase()).not.toContain(term);
      expect(clue).toMatch(/multipl|множ/i);
      if (locale === "en" && ["A", "C", "E"].includes(item.caseId)) {
        expect(clue).toMatch(/rows.*tiles in one row/);
        expect(clue).not.toMatch(/divid/i);
      }
      expect(load<Solution>(item.solution.path).answer).toEqual([term]);
    }
  });

  test(`the ticket decision has four different reasons with no cue or visible total in ${locale}`, () => {
    const card = get("C13");
    expect(nextPracticeIndex(card, 5, 2)).toBe(6);
    const targets = ["both", "neither", "left", "right"];
    for (const [i, item] of card.cases.slice(6, 10).entries()) {
      const prompt = load<Prompt>(item.prompt.path);
      const solution = load<Solution>(item.solution.path);
      const labels = prompt.choices.map(option => option.label);
      expect(new Set(labels).size).toBe(4);
      expect(solution.answer).toBe(targets[i]);
      expect(prompt.scenes.every(s => s.kind === "digits" && s.sum === undefined)).toBe(true);
      expect([prompt.question, ...labels, load<string>(item.clue.path), solution.reason].join(" "))
        .not.toMatch(/digit sum|sum of (the )?digits|сум[ауыі] цифр|остач|остаток/i);
      expect(reviewCase(card, i + 6, workbook).suppliesTerms).toEqual([]);
      expect(hintTerms(card, i + 6)).toEqual([]);
    }
  });

  for (const id of ["C10", "C13"]) {
    test(`${locale} ${id} retains delayed review and skips seen cases and hints`, () => {
      const card = get(id);
      const clock = studyClock("2026-04-03T10:00:00Z", "UTC");
      const later = studyClock("2026-04-06T10:00:00Z", "UTC");
      const keys = new Set(id === "C10" ? [rectangleKey(14, 5, 3)] : [numeralKey(342), numeralKey(372)]);
      // Bound the supply to the contrast release so exhaustion stays reachable.
      const cases = card.cases.slice(0, id === "C10" ? 9 : 10).map((c, i) => ({ ...reviewCase(card, i, workbook), explored: disclosed(c.modelKeys, keys) }));
      expect(cases[6].explored).toBe(true);
      let state = applyReview(emptyReview(), { eventId: "first", clock, case: cases[0], outcome: "independent" }).state;
      for (const item of cases.slice(1, 6)) state = recordExposure(state, { case: item, exposed: true, clock });
      expect(buildQueue(state, cases, { locale, clock }).choices).toHaveLength(0);
      expect(buildQueue(state, cases.slice(0, 6), { locale, clock: later }).held[0].reason).toBe("exhausted");
      expect(buildQueue(state, cases, { locale, clock: later }).choices[0]).toMatchObject({
        case: { caseId: "H" }, kind: "due", date: later.day,
      });
      state = recordExposure(state, { case: cases[7], clock: later, helped: true });
      expect(buildQueue(state, cases, { locale, clock: later }).choices[0].case.caseId).toBe("I");
      state = applyReview(state, { eventId: "miss", clock: later, case: cases[8], outcome: "miss" }).state;
      const next = buildQueue(state, cases, { locale, clock: studyClock("2026-04-07T10:00:00Z", "UTC") });
      if (id === "C13") expect(next.choices[0]).toMatchObject({ kind: "retry", case: { caseId: "J" } });
      else expect(next.held[0].reason).toBe("exhausted");
    });
  }
}

test("unscored predictions and checked ticket pairs have disjoint quantities", () => {
  const taught = new Set(comparisons.digits.items.flatMap(item =>
    item.before.map(scene => "numeral" in scene ? scene.numeral : "")));
  for (const item of transferCases("en")) {
    expect(item.scenes.some(s => s.kind === "digits" && taught.has(s.numeral))).toBe(false);
    expect(() => validateTransfer({ ...item, answer: "other" })).toThrow();
    expect(() => validateTransfer({ ...item, choices: item.choices.slice(1) })).toThrow();
  }
});
