import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { caseCount, modes, reasonCase } from "../../src/content/reasoning";
import { reasonPresentation, reasoningVersion } from "../../src/content/reasoning-presentation";
import { gradeReason, initialResponse, solvedResponse } from "../../src/learning/reasoning";

const locales = ["en", "uk", "ru"] as const;
const recallTerms = {
  en: /\b(?:remainders?|factors?|digit sums?|sums? of (?:the )?digits)\b/i,
  uk: /остач[а-яіїє]*|множник[а-яіїє]*|сум[а-яіїє]* цифр/i,
  ru: /остат(?:ок|к[а-я]*)|множител[а-я]*|сумм[а-я]* цифр/i,
};

describe("D5 versioned reasoning presentation", () => {
  it("replays the historical copy, positions and verdicts in all 90 editions when a book has no version", () => {
    const historical = modes.flatMap(mode => Array.from({ length: caseCount }, (_, index) => {
      const cases = locales.map(locale => {
        const original = reasonCase(mode, index, locale);
        const { choiceOrder, reasonOrder, ...restored } = reasonPresentation(mode, index, locale);
        expect(restored).toEqual(original);
        expect(choiceOrder.map(id => restored.lines[id])).toEqual(original.lines);
        expect(reasonOrder.map(id => restored.reasons[id])).toEqual(original.reasons);
        return restored;
      });
      const answer = solvedResponse(mode, index);
      const verdicts = [null, 0, 1, 2].flatMap(choice => [null, 0, 1, 2].map(reason =>
        gradeReason(mode, index, { ...initialResponse, ...answer, choice, reason })));
      return { cases, answer, verdicts };
    }));
    expect(createHash("sha256").update(JSON.stringify(historical)).digest("hex"))
      .toBe("ca4ae8e5d07233d7638b51033101bf8a10b0120dd8a014ea1706e54f284f51d0");
  });

  it.each(locales)("runs the same paired-slot schedule as stable semantic answers in %s", locale => {
    const pairs = [[3, 1], [1, 3], [2, 2], [1, 1], [3, 2], [2, 3]];
    const offsets: number[] = [];
    for (let index = 0; index < caseCount; index++) {
      const original = reasonCase("method", index, locale);
      const view = reasonPresentation("method", index, locale, reasoningVersion);
      const correct = solvedResponse("method", index);
      expect(view.id).toBe(original.id);
      expect(view.prompt).toBe(original.prompt);
      expect(view.explanation).toBe(original.explanation);
      expect([...view.choiceOrder].sort()).toEqual([0, 1, 2]);
      expect([...view.reasonOrder].sort()).toEqual([0, 1, 2]);
      const [method, reason] = pairs[index];
      expect([view.choiceOrder[method - 1], view.reasonOrder[reason - 1]]).toEqual([correct.choice, correct.reason]);
      offsets.push((reason - method + 3) % 3);
      for (const option of view.choiceOrder) for (const why of view.reasonOrder) {
        expect(gradeReason("method", index, { ...initialResponse, choice: option, reason: why }))
          .toBe(option !== correct.choice ? "choice" : why !== correct.reason ? "reason" : "right");
      }
    }
    expect(offsets.sort()).toEqual([0, 0, 1, 1, 2, 2]);
    for (const method of [1, 2, 3]) {
      expect(new Set(pairs.filter(([slot]) => slot === method).map(([, reason]) => reason)).size).toBe(2);
    }
  });

  it.each(locales)("balances method and completion option lengths without recall cues in %s", locale => {
    for (const [mode, group] of [["method", "lines"], ["method", "reasons"], ["complete", "reasons"]] as const) {
      let longest = 0;
      let shortest = 0;
      for (let index = 0; index < caseCount; index++) {
        const view = reasonPresentation(mode, index, locale, reasoningVersion);
        const options = view[group];
        const answer = solvedResponse(mode, index);
        const correct = group === "lines" ? answer.choice! : answer.reason!;
        const lengths = options.map(option => option.length);
        const max = Math.max(...lengths);
        const min = Math.min(...lengths);
        expect(max / min).toBeLessThan(1.35);
        if (lengths.filter(length => length >= lengths[correct]).length === 1) longest++;
        if (lengths.filter(length => length <= lengths[correct]).length === 1) shortest++;
        expect(options.join(" ")).not.toMatch(recallTerms[locale]);
        if (mode === "complete") expect(view.reasonOrder).toEqual([0, 1, 2]);
      }
      expect(longest).toBeLessThanOrEqual(2);
      expect(shortest).toBeLessThanOrEqual(2);
    }
  });
});
