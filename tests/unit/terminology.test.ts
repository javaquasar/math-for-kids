import { describe, expect, it } from "vitest";
import { terminologyOperands } from "../../src/content/terminology";
import type { Locale } from "../../src/content/publication";
import {
  checkTerminologyAnswer, createTerminologyRound, terminologyClue, terminologyFeedback, terminologyQuestionView,
  type TerminologyRound, type TerminologyScope,
} from "../../src/learning/terminology";
import { terminologyEquation, terminologyFamilies, type TerminologyFamily } from "../../src/math/terminology";

const editions = ["en", "uk", "ru"] as const;
const reviewedTerms = {
  en: {
    addition: ["First addend", "Second addend", "Sum"],
    subtraction: ["Minuend", "Subtrahend", "Difference"],
    multiplication: ["First factor", "Second factor", "Product"],
    "exact-division": ["Dividend", "Divisor", "Quotient"],
    "division-with-remainder": ["Dividend", "Divisor", "Whole-number quotient", "Remainder"],
  },
  uk: {
    addition: ["Перший доданок", "Другий доданок", "Сума"],
    subtraction: ["Зменшуване", "Від’ємник", "Різниця"],
    multiplication: ["Перший множник", "Другий множник", "Добуток"],
    "exact-division": ["Ділене", "Дільник", "Частка"],
    "division-with-remainder": ["Ділене", "Дільник", "Неповна частка", "Остача"],
  },
  ru: {
    addition: ["Первое слагаемое", "Второе слагаемое", "Сумма"],
    subtraction: ["Уменьшаемое", "Вычитаемое", "Разность"],
    multiplication: ["Первый множитель", "Второй множитель", "Произведение"],
    "exact-division": ["Делимое", "Делитель", "Частное"],
    "division-with-remainder": ["Делимое", "Делитель", "Неполное частное", "Остаток"],
  },
} satisfies Record<Locale, Record<TerminologyFamily, string[]>>;

function rounds(scope: TerminologyScope, count: number) {
  const result: TerminologyRound[] = [];
  for (let index = 0; index < count; index++) result.push(createTerminologyRound(scope, result.at(-1)));
  return result;
}

describe("terminology arithmetic", () => {
  it.each(terminologyFamilies)("shows distinct correct numbers in every %s example", family => {
    for (const [first, second] of terminologyOperands[family]) {
      const equation = terminologyEquation(family, first, second);
      const numbers = equation.flatMap(token => token.kind === "number" ? [token.value] : []);
      const operators = equation.flatMap(token => token.kind === "symbol" ? [token.text] : []);
      expect(numbers.slice(0, 2)).toEqual([first, second]);
      expect(new Set(numbers).size).toBe(numbers.length);
      const [, , result, remainder] = numbers;
      switch (family) {
        case "addition":
          expect(numbers).toHaveLength(3);
          expect(first + second).toBe(result);
          expect(operators).toEqual(["+", "="]);
          break;
        case "subtraction":
          expect(numbers).toHaveLength(3);
          expect(first - second).toBe(result);
          expect(operators).toEqual(["−", "="]);
          break;
        case "multiplication":
          expect(numbers).toHaveLength(3);
          expect(first * second).toBe(result);
          expect(operators).toEqual(["×", "="]);
          break;
        case "exact-division":
          expect(numbers).toHaveLength(3);
          expect(first).toBe(second * result);
          expect(operators).toEqual(["÷", "="]);
          break;
        case "division-with-remainder":
          expect(numbers).toHaveLength(4);
          expect(first).toBe(second * result + remainder);
          expect(remainder).toBeGreaterThan(0);
          expect(remainder).toBeLessThan(second);
          expect(operators).toEqual(["÷", "→", "…"]);
          break;
      }
    }
  });

  it("rejects repeated values and a division in the wrong family", () => {
    expect(() => terminologyEquation("addition", 3, 3)).toThrow();
    expect(() => terminologyEquation("exact-division", 18, 7)).toThrow();
    expect(() => terminologyEquation("division-with-remainder", 21, 7)).toThrow();
  });
});

describe("terminology rounds", () => {
  it.each([
    ["addition", 6, 6], ["subtraction", 6, 6], ["multiplication", 6, 6], ["division", 7, 14], ["mixed", 6, 32],
  ] as const)("replays %s with fresh examples and every role in both directions", (scope, length, combinations) => {
    const attempts = rounds(scope, 6);
    expect(attempts.map(round => round.questions.length)).toEqual(Array(6).fill(length));
    expect(attempts[1].questions.map(question => question.equation))
      .not.toEqual(attempts[0].questions.map(question => question.equation));
    const questions = attempts.flatMap(round => round.questions);
    const coverage = questions.slice(0, combinations).map(({ family, slot, mode }) => [family, slot, mode].join("/"));
    expect(new Set(coverage).size).toBe(combinations);
    for (const [index, question] of questions.entries()) {
      expect(question.mode).toBe(index % 2 === 0 ? "name" : "number");
    }
  });


  it("includes all arithmetic operations and three ordinary positions at every mixed round start", () => {
    for (const { questions, sequence } of rounds("mixed", 16)) {
      const operations = questions.map(({ family }) =>
        family === "exact-division" || family === "division-with-remainder" ? "division" : family);
      expect(new Set(operations), `mixed round ${sequence + 1}`)
        .toEqual(new Set(["addition", "subtraction", "multiplication", "division"]));
      const slots = new Set(questions.map(({ slot }) => slot));
      expect(slots, `mixed round ${sequence + 1}`).toContain("first");
      expect(slots, `mixed round ${sequence + 1}`).toContain("second");
      expect(slots, `mixed round ${sequence + 1}`).toContain("result");
    }
  });

  it("mixes target positions and actions from its first round", () => {
    const { questions } = createTerminologyRound("mixed");
    expect(new Set(questions.map(({ slot }) => slot)).size).toBe(4);
    expect(new Set(questions.map(({ family }) => family)).size).toBe(5);
  });
});

describe("terminology prompts and answers", () => {
  it.each(editions)("uses reviewed terms and withholds the answer in %s", locale => {
    const questions = rounds("mixed", 6).flatMap(round => round.questions).slice(0, 32);
    for (const question of questions) {
      const { slot, family, mode } = question;
      const view = terminologyQuestionView(question, locale);
      const clue = terminologyClue(question, locale);
      const feedback = terminologyFeedback(question, locale);
      const index = ["first", "second", "result", "remainder"].indexOf(slot);
      const term = reviewedTerms[locale][family][index];
      const protectedWords = family === "multiplication" && slot !== "result" ? ["C11"] : slot === "remainder" ? ["C06"] : [];

      expect(feedback.term).toBe(term);
      expect(feedback.protectedWords).toEqual(protectedWords);
      expect(clue.protectedWords).toEqual([]);
      expect(clue.text.toLocaleLowerCase(locale)).not.toContain(term.toLocaleLowerCase(locale));
      expect(Boolean(view.context)).toBe(family === "division-with-remainder");
      expect(view.context ?? "").not.toMatch(/remainder|остача|остаток|factor|множник|множитель/iu);
      const numbers = view.equation.flatMap(token => token.kind === "number" ? [token] : []);
      expect(numbers.find(number => number.slot === slot)?.value).toBe(feedback.value);
      expect(numbers.filter(number => number.highlighted).map(number => number.slot))
        .toEqual(mode === "name" ? [slot] : []);
      expect(view.protectedWords).toEqual(mode === "name" ? [] : protectedWords);

      if (view.mode === "name") {
        expect(view).not.toHaveProperty("term");
        expect(checkTerminologyAnswer(question, locale, term)).toBe("correct");
        expect(checkTerminologyAnswer(question, locale, String(feedback.value))).toBe("blank");
      } else {
        expect(view.term).toBe(term);
        expect(checkTerminologyAnswer(question, locale, slot)).toBe("correct");
        for (const number of numbers.filter(number => number.slot !== slot)) {
          expect(checkTerminologyAnswer(question, locale, number.slot)).toBe("retry");
        }
      }
      expect(checkTerminologyAnswer(question, locale, " ")).toBe("blank");
    }
  });

  it.each([
    ["en", "addition", "addend", "second addend"],
    ["en", "multiplication", "factor", "second factor"],
    ["uk", "addition", "доданок", "другий доданок"],
    ["uk", "multiplication", "множник", "другий множник"],
    ["ru", "addition", "слагаемое", "второе слагаемое"],
    ["ru", "multiplication", "множитель", "второй множитель"],
  ] as const)("accepts a generic %s %s name but preserves the given ordinal", (locale, scope, generic, explicitSecond) => {
    const { questions } = createTerminologyRound(scope);
    const [first, second] = ["first", "second"].map(slot => questions.find(question => question.slot === slot && question.mode === "name")!);
    expect(checkTerminologyAnswer(first, locale, generic)).toBe("correct");
    expect(checkTerminologyAnswer(second, locale, generic)).toBe("correct");
    expect(checkTerminologyAnswer(first, locale, explicitSecond)).toBe("retry");
    expect(checkTerminologyAnswer(second, locale, explicitSecond)).toBe("correct");
  });


  it.each([
    ["en", "This counts what stays outside the groups."],
    ["uk", "Стільки предметів лишається поза групами."],
    ["ru", "Столько предметов остаётся вне групп."],
  ] as const)("avoids a sharing proof in the %s remainder clue", (locale, expected) => {
    const { questions } = createTerminologyRound("division");
    const remainder = questions.find(question => question.slot === "remainder")!;
    expect(terminologyClue(remainder, locale).text).toBe(expected);
  });

  it("accepts local typographic variants and one ending period", () => {
    const first = createTerminologyRound("addition").questions[0];
    const subtrahend = createTerminologyRound("subtraction").questions.find(question => question.slot === "second" && question.mode === "name")!;
    expect(checkTerminologyAnswer(first, "en", "  FIRST ‑  ADDEND.  ")).toBe("correct");
    expect(checkTerminologyAnswer(first, "en", "first addend..")).toBe("retry");
    expect(checkTerminologyAnswer(first, "uk", "первое слагаемое")).toBe("retry");
    expect(checkTerminologyAnswer(first, "uk", "перший доданок")).toBe("correct");
    for (const apostrophe of ["'", "’", "ʼ"]) {
      expect(checkTerminologyAnswer(subtrahend, "uk", "ВІД" + apostrophe + "ЄМНИК .")).toBe("correct");
    }
    expect(checkTerminologyAnswer(subtrahend, "uk", "відємник")).toBe("retry");
  });

  it.each(editions)("accepts the general and the precise whole-quotient names in %s", locale => {
    const division = rounds("division", 2).flatMap(round => round.questions);
    const whole = division.find(question => question.family === "division-with-remainder" &&
      question.slot === "result" && question.mode === "name")!;
    const exact = division.find(question => question.family === "exact-division" &&
      question.slot === "result" && question.mode === "name")!;
    const generic = reviewedTerms[locale]["exact-division"][2];
    const precise = reviewedTerms[locale]["division-with-remainder"][2];
    expect(checkTerminologyAnswer(whole, locale, generic)).toBe("correct");
    expect(checkTerminologyAnswer(whole, locale, precise)).toBe("correct");
    expect(checkTerminologyAnswer(exact, locale, generic)).toBe("correct");
    expect(checkTerminologyAnswer(exact, locale, precise)).toBe("retry");
    if (locale === "en") {
      expect(checkTerminologyAnswer(whole, locale, "whole quotient")).toBe("correct");
      expect(checkTerminologyAnswer(exact, locale, "whole quotient")).toBe("retry");
    }
  });
});
