import { describe, expect, it } from "vitest";
import { constructionFeedback } from "../../src/content/library-construction-copy";
import type { LibraryProblem } from "../../src/content/library";
import { explorationForLibraryProblem } from "../../src/content/library-models";
import { libraryPaths } from "../../src/content/library-paths";
import { libraryEdition, readLibrary } from "../../src/content/library-publication";
import { libraryQuestionPreview, libraryRecallWords } from "../../src/content/library-recall-words";
import { editLibraryConstruction, libraryConstructionResult } from "../../src/learning/library-construction";
import { checkTicketList } from "../../src/math/library-construction";
import { librarySnapshot } from "../../src/math/library-exploration";

const source = readLibrary("content");
const locales = ["en", "uk", "ru"] as const;

const leadingZero = {
  en: /(?:must start with a nonzero digit|cannot start with zero)/iu,
  uk: /перша цифра (?:номера )?не може бути нулем/iu,
  ru: /первая цифра (?:номера )?не может быть нулём/iu,
};

const basketRule = {
  en: [/replace one basket with two new baskets/iu, /all its shells/iu, /must be nonempty/iu, /other baskets untouched/iu],
  uk: [/заміни один кошик двома новими/iu, /всі мушлі з вибраного кошика/iu, /мають бути непорожніми/iu, /інші кошики залиш без змін/iu],
  ru: [/замени одну корзинку двумя новыми/iu, /все ракушки из выбранной корзинки/iu, /должны быть непустыми/iu, /остальные корзинки оставь без изменений/iu],
};

const bannerDigits = {
  en: [/only the digits 1, 4 and 7/iu, /each at least once/iu],
  uk: [/лише цифри 1, 4 і 7/iu, /кожну треба використати хоча б раз/iu],
  ru: [/только цифры 1, 4 и 7/iu, /каждую нужно использовать хотя бы раз/iu],
};

const sumOperation = {
  en: [/add a number from 0 to 9 to their sum/iu, /\+ sign/u],
  uk: [/знак \+/iu, /додати до їхньої суми число від 0 до 9/iu],
  ru: [/к сумме прибавь/iu],
};

const remainderOfSum = {
  en: /sum of the three numbers leaves a remainder of 2 \+ 2 \+ 2 = 6/iu,
  uk: /діленні суми трьох чисел на 7 остача дорівнює 2 \+ 2 \+ 2 = 6/iu,
  ru: /делении суммы трёх чисел на 7 остаток равен 2 \+ 2 \+ 2 = 6/iu,
};
const remainderCue = { en: /\bremainders?\b/iu, uk: /остач/iu, ru: /остат(?:ок|к)/iu };
const digitSumCue = { en: /\bdigit sum\b/iu, uk: /сумою цифр/iu, ru: /сумме цифр/iu };

const snapshotTotal = {
  en: [/count the lit lamps in seven snapshots/iu, /starting with the picture/iu, /what is the total/iu],
  uk: [/малюнок — це перший знімок/iu, /лампи на кожному знімку/iu, /сума цих семи чисел/iu],
  ru: [/рисунок — это первый снимок/iu, /лампы на каждом снимке/iu, /сумма этих семи чисел/iu],
};

const snapshotPair = { en: /pair consecutive snapshots/iu, uk: /сусідні знімки в пари/iu, ru: /соседние снимки в пары/iu };

const jumpBounds = {
  en: /up to two jumps of 4, up to three jumps of 2 and up to two jumps of 1/iu,
  uk: /до двох стрибків на 4, до трьох на 2 і до двох на 1/iu,
  ru: /до двух прыжков на 4, до трёх на 2 и до двух на 1/iu,
};

const rulerPosition = {
  en: { question: /camera's position on the ruler when the flags align/iu, solution: /position on the ruler is 10 − 4 = 6 metres/iu },
  uk: { question: /на якій позначці шкали тоді перебуває камера/iu, solution: /камера перебуває на позначці 6 метрів/iu },
  ru: { question: /на какой отметке шкалы в этот момент находится камера/iu, solution: /камера находится на отметке 6 метров/iu },
};

function checkLeadingZeroText(text: string, locale: typeof locales[number], field: "question" | "list feedback") {
  expect(text, "M020/" + locale + " " + field + " leading-zero rule").toMatch(leadingZero[locale]);
}

function checkLeadingZeroResult(result: ReturnType<typeof checkTicketList>) {
  expect(result, "M020 list parser must reject 066").toBe("list-invalid");
}

function checkJumpSolution(solution: string, locale: typeof locales[number], expected: number[][]) {
  // The reviewed solutions give the short-jump sums for one and two long jumps in successive sentences.
  const field = "M107/" + locale + " solution";
  const sentences = solution.split(".").map(sentence => sentence.trim()).filter(Boolean);
  expect(sentences, field + " uses the reviewed four-part explanation").toHaveLength(4);
  const sums = sentences.slice(1, 3).map(sentence => sentence.split(/\bwith | як | как /u)[1] ?? "");
  const shown = sums.flatMap((sum, index) => sum.split(/ or | або | или /u).map(option => {
    const expression = option.trim();
    expect(expression, field + " contains an unsupported jump operand").toMatch(/^[12](?:\s*\+\s*[12])*$/u);
    const jumps = expression.split(/\s*\+\s*/u);
    return [index + 1, jumps.filter(jump => jump === "2").length, jumps.filter(jump => jump === "1").length];
  }));
  expect(new Set(shown.map(triple => triple.join(","))).size, field + " jump triples contain a duplicate").toBe(shown.length);
  expect(shown.toSorted(), field + " jump triples").toEqual(expected.toSorted());
  expect(sentences[3].match(/\d+/gu), field + " stated total").toEqual([String(expected.length)]);
}

function expectRules(value: string, rules: readonly RegExp[]) {
  for (const rule of rules) expect.soft(value).toMatch(rule);
}

describe.skipIf(!source).each(locales)("W45 wording and answer boundaries in %s", locale => {
  const { problems } = libraryEdition(source ?? [], locale);

  function problem(id: string): LibraryProblem {
    const found = problems.find(item => item.id === id);
    if (!found) throw new Error("Missing " + id + " in " + locale);
    return found;
  }

  it("M020 gives the same leading-zero rule before and after the list check", () => {
    const item = problem("M020");
    const entered = editLibraryConstruction("list", undefined, { kind: "enter", value: "066" });
    const checked = editLibraryConstruction("list", entered, { kind: "check" });
    const result = libraryConstructionResult("list", checked);
    expect(result).toEqual({ kind: "list-invalid" });
    if (!result) throw new Error("No result after checking 066");
    const feedback = constructionFeedback(locale, result);
    checkLeadingZeroText(item.question, locale, "question");
    checkLeadingZeroText(feedback, locale, "list feedback");
    checkLeadingZeroResult(checkTicketList("066"));
    expect(feedback).not.toMatch(/\b(?:066|366|660|663|666|669|966|6)\b/u);
    expect(feedback).not.toMatch(digitSumCue[locale]);

    const tickets = Array.from({ length: 900 }, (_, index) => index + 100)
      .filter(number => /^(?:66.|.66)$/u.test(String(number)) && number % 3 === 0);
    expect(tickets).toEqual([366, 660, 663, 666, 669, 966]);
    expect(checkTicketList(tickets.join(" "))).toBe("correct");
    expect(checkTicketList("660")).toBe("list-incomplete");
    expect(checkTicketList(tickets.join(" ") + " 666")).toBe("list-duplicate");
    expect(item.answer).toBe(tickets.length);
    expect(item.hint).toMatch(digitSumCue[locale]);
    expect(libraryRecallWords(item.id, locale, "hint")).toEqual(["C15"]);
  });

  it("M020 rejects omitted leading-zero guidance without needing a change to the key", () => {
    const { question } = problem("M020");
    const omitted = question.replace(leadingZero[locale], "");
    expect(() => checkLeadingZeroText(omitted, locale, "question"))
      .toThrow("M020/" + locale + " question leading-zero rule");
    const feedback = constructionFeedback(locale, { kind: "list-invalid" });
    expect(() => checkLeadingZeroText(feedback.replace(leadingZero[locale], ""), locale, "list feedback"))
      .toThrow("M020/" + locale + " list feedback leading-zero rule");
  });

  it("M043 permits an unequal split and excludes putting shells into occupied baskets", () => {
    const item = problem("M043");
    expectRules(item.question, basketRule[locale]);
    const start = [7, 8, 10];
    const validSplit = [1, 6, 8, 10];
    const occupiedRedistribution = [9, 16];
    const shellCount = start.reduce((sum, count) => sum + count, 0);
    for (const alternative of [validSplit, occupiedRedistribution]) {
      expect(alternative.reduce((sum, count) => sum + count, 0)).toBe(shellCount);
    }
    expect(validSplit.length - start.length).toBe(1);
    expect(occupiedRedistribution.length - start.length).toBe(-1);
    const turns = shellCount - start.length;
    expect(turns).toBe(22);
    expect(item.answer).toBe(turns % 4 + 1);
    expect(item.solution).toMatch(/\b22\b/u);
    expect(libraryPaths(locale).find(path => path.id === "cuts")?.steps.map(step => step.id))
      .toEqual(["M007", "M070", item.id, "M041"]);
  });

  it("M060 excludes larger multiples that contain a digit outside the allowed set", () => {
    const item = problem("M060");
    expectRules(item.question, bannerDigits[locale]);
    const digits = ["1", "4", "7"];
    const sixDigitCandidates = Array.from({ length: 3 ** 6 }, (_, index) =>
      [...index.toString(3).padStart(6, "0")].map(choice => digits[Number(choice)]).join(""));
    const allowed = (candidate: string) => /^[147]{6}$/u.test(candidate) &&
      digits.every(digit => candidate.includes(digit));
    const counterexample = "997641";
    expect(digits.every(digit => counterexample.includes(digit))).toBe(true);
    expect(Number(counterexample) % 9).toBe(0);
    expect(allowed(counterexample)).toBe(false);
    const greatest = Math.max(...sixDigitCandidates.filter(allowed).map(Number).filter(value => value % 9 === 0));
    expect(Number(counterexample)).toBeGreaterThan(greatest);
    expect(greatest).toBe(777411);
    expect(item.answer).toBe(greatest);
    expect(item.solution).toMatch(/\b777411\b/u);
  });

  it("M095 asks for addition, keeps the catalogue preview neutral and records its disclosure phases", () => {
    const item = problem("M095");
    expectRules(item.question, sumOperation[locale]);
    const preview = libraryQuestionPreview(item.id, locale, item.question);
    expect(preview).toEqual(expect.any(String));
    expect(preview).not.toMatch(remainderCue[locale]);
    expect(preview).not.toMatch(/\b8\b/u);
    if (locale === "uk") expect(preview).toMatch(/число від 0 до 9.*додати до суми трьох чисел/iu);
    if (locale === "en") expect(preview).toBe(item.question);
    expect(libraryRecallWords(item.id, locale, "question")).toEqual(locale === "en" ? [] : ["C06"]);
    expect(remainderCue[locale].test(item.question)).toBe(locale !== "en");
    expect(libraryRecallWords(item.id, locale, "hint")).toEqual(["C06"]);
    expect(libraryRecallWords(item.id, locale, "solution")).toEqual(["C06"]);
    expect(item.hint).toMatch(remainderCue[locale]);
    expect(item.hint).not.toMatch(/\b(?:1|6|8|14)\b/u);
    expect(libraryPaths(locale).find(path => path.id === "remainders")?.steps.map(step => step.id))
      .toEqual(["M073", "M088", "M080", item.id]);
  });

  it("M095 explains that 6 is the remainder of the sum and 8 is the greater allowed addend", () => {
    const item = problem("M095");
    expect.soft(item.solution).toMatch(remainderOfSum[locale]);
    expect.soft(item.solution).toContain("6 + 1 = 7");
    expect.soft(item.solution).toContain("6 + 8 = 14");
    expect(item.solution).toMatch(/\b15\b/u);

    const example = [9, 16, 23];
    expect(example.map(value => value % 7)).toEqual([2, 2, 2]);
    const sum = example.reduce((total, value) => total + value, 0);
    expect(sum % 7).toBe(6);
    const oneDigitNumbers = Array.from({ length: 10 }, (_, number) => number);
    const addends = oneDigitNumbers.filter(number => (sum + number) % 7 === 0);
    const appendable = oneDigitNumbers.filter(digit => (10 * sum + digit) % 7 === 0);
    expect(addends).toEqual([1, 8]);
    expect(appendable).toEqual([3]);
    expect(item.answer).toBe(Math.max(...addends));
  });

  it("M104 counts every lit lamp once per snapshot from the original picture", () => {
    const item = problem("M104");
    expectRules(item.question, snapshotTotal[locale]);
    expect(item.hint).toMatch(snapshotPair[locale]);
    expect(item.hint).not.toMatch(/\b22\b/u);
    const model = explorationForLibraryProblem(item);
    if (model?.kind !== "snapshots") throw new Error("Missing M104 snapshot model");
    const start = [1, 0, 1, 1, 1, 0];
    const flipped = [0, 1, 0, 0, 0, 1];
    const states = [start, flipped, start, flipped, start, flipped, start];
    const litCounts = states.map((cells, index) => {
      expect(librarySnapshot(model, index + 1)).toEqual({ number: index + 1, cells });
      return cells.filter(Boolean).length;
    });
    expect(litCounts.filter(count => count > 0)).toHaveLength(7);
    expect(litCounts).toEqual([4, 2, 4, 2, 4, 2, 4]);
    expect(item.answer).toBe(litCounts.reduce((total, count) => total + count, 0));
    expect(item.solution).toMatch(/\b22\b/u);
  });

  it("M107 sets three independent upper bounds and counts jump triples without order", () => {
    const item = problem("M107");
    expect(item.question).toMatch(jumpBounds[locale]);
    const triples = [0, 1, 2].flatMap(fours =>
      [0, 1, 2, 3].flatMap(twos => [0, 1, 2].map(ones => [fours, twos, ones])));
    const distance = ([fours, twos, ones]: number[]) => 4 * fours + 2 * twos + ones;
    expect(triples).toHaveLength(36);
    expect(triples.filter(([, twos, ones]) => twos === 3 && ones === 2).map(distance)).toEqual([8, 12, 16]);
    const valid = triples.filter(counts => distance(counts) === 10);
    expect(valid).toEqual([[1, 2, 2], [1, 3, 0], [2, 0, 2], [2, 1, 0]]);
    expect(item.answer).toBe(valid.length);
    checkJumpSolution(item.solution, locale, valid);
    const duplicate = item.solution.replace("2 + 2 + 1 + 1", "2 + 2 + 2");
    expect(() => checkJumpSolution(duplicate, locale, valid))
      .toThrow("M107/" + locale + " solution jump triples contain a duplicate");
    const unsupported = item.solution.replace("2 + 2 + 1 + 1", "2 + 2 + 1 + 1 + 7");
    expect(() => checkJumpSolution(unsupported, locale, valid))
      .toThrow("M107/" + locale + " solution contains an unsupported jump operand");
    const wrongTotal = item.solution.replace(/4([^0-9]*)$/u, "5$1");
    expect(() => checkJumpSolution(wrongTotal, locale, valid)).toThrow("M107/" + locale + " solution stated total");
  });

  it("M114 asks for the ruler coordinate shared by routes of different lengths", () => {
    const item = problem("M114");
    expect.soft(item.question).toMatch(rulerPosition[locale].question);
    expect.soft(item.solution).toMatch(rulerPosition[locale].solution);
    const position = 2 * 10 - 14;
    const routes = [[0, position], [0, 2, 1, position]];
    expect(routes.map(route => route.at(-1))).toEqual([position, position]);
    const length = (route: number[]) =>
      route.slice(1).reduce((total, stop, index) => total + Math.abs(stop - route[index]), 0);
    expect(routes.map(length)).toEqual([6, 8]);
    expect((position + 14) / 2).toBe(10);
    expect(item.answer).toBe(position);
    expect(item.figure?.kind).toBe("diagram");
    expect(item.figure?.rows.join(" ")).toMatch(/0─+\?/u);
    expect(item.figure?.alt).toMatch(/\b10\b.*\b14\b/u);
    expect([item.question, item.hint, item.figure?.alt, ...item.figure?.rows ?? []].join(" ")).not.toMatch(/\b6\b/u);
  });
});

it("M020 rejects an isolated parser result that accepts 066 as a valid partial entry", () => {
  expect(() => checkLeadingZeroResult("list-incomplete")).toThrow("M020 list parser must reject 066");
});

it.runIf(Boolean(source))("W65 gives M028 a hint for every possible reading in each edition", () => {
  const hints = {
    en: "Weigh one tile against another. For each possible reading, find a tile that must have the standard weight.",
    uk: "Порівняй на терезах дві плитки. За будь-якого результату знайди плитку, що точно має звичайну вагу.",
    ru: "Сравни на весах две плитки. При любом результате найди плитку, которая точно имеет обычный вес.",
  };
  for (const locale of locales) {
    const item = libraryEdition(source!, locale).problems.find(problem => problem.id === "M028");
    expect(item, locale).toMatchObject({ answer: 2, hint: hints[locale] });
  }
});
