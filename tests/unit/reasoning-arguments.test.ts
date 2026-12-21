import { describe, expect, it } from "vitest";
import { argument } from "../../src/content/reasoning-arguments";
import { argumentAnswer, assessArgument } from "../../src/learning/reasoning-arguments";

const locales = ["en", "uk", "ru"] as const;
const cases = {
  mistake: [
    [4316, [6], false, "4 + 3 + 1 + 6 = 14"],
    [7312, [8], true, "312 = 39 × 8"],
    [5265, [9], true, "5 + 2 + 6 + 5 = 18"],
    [3129, [7], true, "312 − 2 × 9 = 294"],
    [4620, [24], false, "4620 = 24 × 192 + 12"],
    [3487, [11], true, "11 − 11 = 0"],
  ],
  method: [
    [2745, [15], true, "2 + 7 + 4 + 5 = 18"],
    [8175, [25], true, "75 = 3 × 25"],
    [2728, [11], true, "15 − 4 = 11"],
    [7392, [4, 6], true, "92 = 23 × 4"],
    [5832, [8], true, "832 = 104 × 8"],
    [3962, [7], true, "396 − 2 × 2 = 392"],
  ],
} as const;
const protectedForms = {
  en: /\b(?:remainder|factors?|digit sum|sum of (?:the )?digits)\b/i,
  uk: /(?<!\p{L})(?:остач\p{L}*|множник\p{L}*|сум[аиуою] цифр)(?!\p{L})/iu,
  ru: /(?<!\p{L})(?:остат\p{L}*|множител\p{L}*|сумм[ауыо] цифр)(?!\p{L})/iu,
};

describe("Find the mistake and Choose a method", () => {
  it("pins the two starters with their selected lines and reasons", () => {
    const mistake = argument("mistake", 0, "en");
    expect(mistake.prompt).toBe("Is 4316 divisible by 6? Find the first flawed step.");
    expect(mistake.lines).toEqual([
      "4316 ends in 6, so it is even.",
      "The last two digits are 16, which is divisible by 4.",
      "4316 is even and divisible by 4, so it is divisible by 6.",
    ]);
    expect(mistake.reasons[1]).toBe("The argument also needs a check for divisibility by 3.");
    expect(argumentAnswer("mistake", 0)).toEqual({ choice: 2, reason: 1 });
    const method = argument("method", 0, "en");
    expect(method.prompt).toBe("2745 is divisible by 15. Choose a method that proves it.");
    expect(method.lines[1]).toBe("2745 ends in 5. The digit total is 18, a multiple of 3.");
    expect(method.reasons[2]).toBe("The tests for 3 and 5 together cover divisibility by 15.");
    expect(argumentAnswer("method", 0)).toEqual({ choice: 1, reason: 2 });
  });

  it("ships twelve original, stable arguments with matching mathematics in every locale", () => {
    const ids = new Set<string>();
    const numbers = new Set<number>();
    for (const mode of ["mistake", "method"] as const) {
      const truths = new Set<boolean>();
      const choices: number[] = [];
      const reasons: number[] = [];
      cases[mode].forEach(([number, ds, truth, equation], index) => {
        expect(ds.every(d => number % d === 0)).toBe(truth);
        truths.add(truth);
        numbers.add(number);
        const answer = argumentAnswer(mode, index);
        choices.push(answer.choice);
        reasons.push(answer.reason);
        const id = argument(mode, index, "en").id;
        ids.add(id);
        const prompts = new Set<string>();
        for (const locale of locales) {
          const view = argument(mode, index, locale);
          expect(Object.keys(view).sort()).toEqual(["explanation", "id", "lines", "prompt", "reasons"]);
          expect(view.id).toBe(id);
          expect(view.prompt).toContain(String(number));
          expect(view.explanation).toContain(equation);
          prompts.add(view.prompt);
          expect(new Set(view.lines).size).toBe(3);
          expect(new Set(view.reasons).size).toBe(3);
          expect([view.prompt, view.explanation, ...view.lines, ...view.reasons].join(" ")).not.toMatch(protectedForms[locale]);
        }
        expect(prompts.size).toBe(3);
      });
      expect([...choices].sort()).toEqual([0, 0, 1, 1, 2, 2]);
      expect([...reasons].sort()).toEqual([0, 0, 1, 1, 2, 2]);
      expect(truths.size).toBe(mode === "mistake" ? 2 : 1);
    }
    expect(ids.size).toBe(12);
    expect(numbers.size).toBe(12);
    expect(() => argument("mistake", 6, "en")).toThrow(RangeError);
  });

  it("requires both selections and awards exactly one combination for every argument", () => {
    for (const mode of ["mistake", "method"] as const) for (let index = 0; index < 6; index++) {
      const answer = argumentAnswer(mode, index);
      let passed = 0;
      for (let choice = 0; choice < 3; choice++) {
        expect(assessArgument(mode, index, choice, null)).toBe("empty");
        expect(assessArgument(mode, index, null, choice)).toBe("empty");
        for (let reason = 0; reason < 3; reason++) {
          const verdict = assessArgument(mode, index, choice, reason);
          expect(verdict).toBe(choice !== answer.choice ? "choice" : reason !== answer.reason ? "reason" : "right");
          if (verdict === "right") passed++;
        }
      }
      expect(passed).toBe(1);
    }
  });
});
