import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { blankLibraryFilters, findLibraryProblems, type LibraryFilters } from "../../src/content/find-library";
import { libraryWords } from "../../src/content/library-copy";
import type { LibraryProblem } from "../../src/content/library";
import { libraryEdition, readLibrary } from "../../src/content/library-publication";
import { isFoundationLibraryProblem, relatedLibraryCase } from "../../src/content/library-related";
import { libraryPaths } from "../../src/content/library-paths";
import { strategyCardForProblem } from "../../src/content/library-strategy-cards";
import { blankLibraryDraft, editLibraryDraft, libraryResult } from "../../src/learning/library";

const locales = ["en", "uk", "ru"] as const;
const pairs = [["M121", "M046"], ["M122", "M094"], ["M123", "M024"]] as const;
const starterIds = pairs.map(([starter]) => starter);
const allIds = Array.from({ length: 123 }, (_, index) => "M" + String(index + 1).padStart(3, "0"));

test.each(locales)("W24 uses different, localized prompts in each direction without changing any paths (%s)", locale => {
  const localProse = locale === "en" ? /[a-z]/i : /\p{Script=Cyrillic}/u;
  const otherScript = locale === "en" ? /\p{Script=Cyrillic}/u : /[a-z]{2,}/i;
  expect(allIds.filter(isFoundationLibraryProblem)).toEqual(starterIds);
  expect(allIds.filter(id => relatedLibraryCase(id, locale)?.kind === "foundation"))
    .toEqual(["M024", "M046", "M094", ...starterIds]);
  for (const [starter, challenge] of pairs) {
    const forward = relatedLibraryCase(starter, locale)!;
    const backward = relatedLibraryCase(challenge, locale)!;
    expect(forward).toMatchObject({ id: challenge, kind: "foundation", direction: "challenge" });
    expect(backward).toMatchObject({ id: starter, kind: "foundation", direction: "starter" });
    expect(forward.contrast).not.toBe(backward.contrast);
    expect(forward.reflection).not.toBe(backward.reflection);
    for (const { contrast, reflection } of [forward, backward]) {
      expect(reflection).toMatch(/\?$/);
      for (const line of [contrast, reflection]) {
        expect(line).toMatch(localProse);
        expect(line).not.toMatch(otherScript);
        expect(line).not.toMatch(/\d|\bremainders?\b|остач|остат/iu);
      }
    }
    expect(strategyCardForProblem(starter, locale)).toBeUndefined();
  }
  expect(relatedLibraryCase("M124", locale)).toBeUndefined();
  expect(isFoundationLibraryProblem("M124")).toBe(false);
  const paths = libraryPaths(locale);
  const steps = paths.flatMap(path => path.steps.map(step => step.id));
  expect(paths).toHaveLength(6);
  expect(steps).toHaveLength(22);
  for (const id of starterIds) expect(steps).not.toContain(id);
});

test("W24 writes distinct EN, UK and RU comparison copy for all six links", () => {
  for (const id of pairs.flat()) {
    const editions = locales.map(locale => relatedLibraryCase(id, locale)!);
    expect(new Set(editions.map(item => item.contrast)).size).toBe(3);
    expect(new Set(editions.map(item => item.reflection)).size).toBe(3);
  }
});

test("W24 activity includes precisely the starters and combines with the other filters", () => {
  const sample = [
    { id: "M001", topic: "logic", question: "Another easy problem" },
    { id: "M046", topic: "logic", question: "Boat race" },
    { id: "M121", topic: "logic", question: "Robots leave a garage" },
    { id: "M122", topic: "counting", question: "Make a badge" },
    { id: "M123", topic: "games", question: "Two apple trees" },
  ] satisfies Pick<LibraryProblem, "id" | "topic" | "question">[];
  const items = sample.map<LibraryProblem>(item => ({
    ...item, level: 1, answer: 0, hint: "Hint", solution: "Solution",
    ...(item.id === "M046" ? {} : { figure: { kind: "grid", rows: ["A B"], alt: "Two cells" } }),
  }));
  const findIds = (extra: Partial<LibraryFilters> = {}, locale: typeof locales[number] = "en") =>
    findLibraryProblems(items, { ...blankLibraryFilters, activity: "foundation", ...extra }, libraryWords(locale).topics, locale)
      .map(item => item.id);
  expect(findIds()).toEqual(starterIds);
  expect(findIds({ topic: "logic", level: 1, pictures: "with" })).toEqual(["M121"]);
  expect(findIds({ topic: "logic", level: 2 })).toEqual([]);
  expect(findIds({ pictures: "without" })).toEqual([]);
  expect(findIds({ queries: { en: "m0122", uk: "M123" } })).toEqual(["M122"]);
  expect(findIds({ queries: { en: "garage", uk: "M123" } })).toEqual(["M121"]);
  expect(findIds({ queries: { en: "garage", uk: "M123" } }, "uk")).toEqual(["M123"]);
  expect(findIds({ queries: { en: "M046" } })).toEqual([]);
  expect(findIds({ queries: { en: "M046" }, activity: "" })).toEqual(["M046"]);
});

function moves([left, right]: readonly [number, number]): [number, number][] {
  return [
    ...Array.from({ length: left }, (_, leftAfter) => [leftAfter, right] as [number, number]),
    ...Array.from({ length: right }, (_, rightAfter) => [left, rightAfter] as [number, number]),
  ];
}

function sideToMoveCanWin(trees: readonly [number, number]): boolean {
  return moves(trees).some(after => !sideToMoveCanWin(after));
}

test.skipIf(!existsSync("content/library.json"))("W24 gives each starter its own figure and independently checked answer in all editions", () => {
  const cases = readLibrary("content")!;
  const labels = [1, 2, 3];
  const orders = labels.flatMap(first => labels.flatMap(second => labels.map(third => [first, second, third])))
    .filter(order => new Set(order).size === 3);
  const possible = orders.filter(order => order.indexOf(2) > order.indexOf(1) && order.indexOf(1) > order.indexOf(3));
  expect(possible).toEqual([[3, 1, 2]]);

  const letters = ["A", "B"];
  const shapes = ["○", "△", "□"];
  const badges = new Set(letters.flatMap(letter => shapes.map(shape => letter + shape)));
  expect(badges.size).toBe(6);

  const openings = moves([2, 2]);
  expect(openings).toEqual([[0, 2], [1, 2], [2, 0], [2, 1]]);
  expect(openings.every(sideToMoveCanWin)).toBe(true);
  for (const opening of openings) {
    const replies = moves(opening).filter(after => !sideToMoveCanWin(after));
    expect(replies).toEqual([opening.includes(0) ? [0, 0] : [1, 1]]);
  }

  for (const locale of locales) {
    const { problems } = libraryEdition(cases, locale);
    const [robots, badge, trees] = problems.slice(-3);
    expect(robots).toMatchObject({ id: "M121", topic: "logic", level: 1, answer: possible[0][0] });
    expect(badge).toMatchObject({ id: "M122", topic: "counting", level: 1, answer: badges.size });
    expect(trees).toMatchObject({ id: "M123", topic: "games", level: 1, answer: !sideToMoveCanWin([2, 2]) });
    expect(robots.figure).toMatchObject({ kind: "grid", rows: ["□ □ □", labels.join(" ")] });
    expect(badge.figure).toMatchObject({ kind: "grid", rows: [letters.join(" ") + " │ " + shapes.join(" ")] });
    expect(trees.figure).toMatchObject({ kind: "grid", rows: ["1 ● ●", "2 ● ●"] });

    const altCoverage = {
      en: [/1, 2 and 3.*not the order/, /A and B.*left.*circle, triangle and square.*right/, /Tree 1 has two apples.*Tree 2 also has two/],
      uk: [/1, 2 і 3.*а не порядок/, /Ліворуч.*A і B.*Праворуч.*коло, трикутник і квадрат/i, /дереві 1 два яблука.*дереві 2 теж два/i],
      ru: [/1, 2 и 3.*а не порядок/, /Слева.*A и B.*Справа.*круг, треугольник и квадрат/i, /дереве 1 два яблока.*дереве 2 тоже два/i],
    };
    const localProse = locale === "en" ? /[a-z]/i : /\p{Script=Cyrillic}/u;
    const otherScript = locale === "en" ? /\p{Script=Cyrillic}/u : /[a-z]{2,}/i;
    for (const [index, item] of [robots, badge, trees].entries()) {
      expect(item.figure?.alt).toMatch(altCoverage[locale][index]);
      for (const text of [item.question, item.hint, item.solution, item.figure?.alt]) {
        expect(text).toMatch(localProse);
        expect(text).not.toMatch(otherScript);
      }
      const value = typeof item.answer === "number" ? String(item.answer) : item.answer;
      const draft = editLibraryDraft(item.answer, blankLibraryDraft, { kind: "enter", value });
      expect(libraryResult(item.answer, editLibraryDraft(item.answer, draft, { kind: "check" }))).toBe("correct");
    }
    expect(badge.solution).toContain("3 + 3 = 6");
    expect([badge.question, badge.hint, badge.figure?.alt].join(" ")).not.toMatch(/\b6\b/);
    const filters = { ...blankLibraryFilters, activity: "interactive" } as const;
    expect(findLibraryProblems(problems, filters, libraryWords(locale).topics, locale).map(item => item.id))
      .toEqual(["M071", "M079", "M102", "M104", "M107", "M113"]);
  }
});
