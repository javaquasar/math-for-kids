import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { findLibraryProblems, blankLibraryFilters } from "../../src/content/find-library";
import { libraryWords } from "../../src/content/library-copy";
import { libraryPaths } from "../../src/content/library-paths";
import { libraryEdition, readLibrary } from "../../src/content/library-publication";
import { relatedLibraryCase } from "../../src/content/library-related";
import { strategyCardForProblem } from "../../src/content/library-strategy-cards";

const locales = ["en", "uk", "ru"] as const;
const pairs = [["M013", "M119"], ["M050", "M120"]] as const;

test.each(locales)("W23 keeps its two pairs in both directions using only the selected locale (%s)", locale => {
  const localProse = locale === "en" ? /[a-z]/i : /\p{Script=Cyrillic}/u;
  const otherScript = locale === "en" ? /\p{Script=Cyrillic}/u : /[a-z]/i;
  const allIds = Array.from({ length: 123 }, (_, index) => "M" + String(index + 1).padStart(3, "0"));
  expect(allIds.filter(id => {
    const related = relatedLibraryCase(id, locale);
    return related && related.kind === undefined;
  })).toEqual(["M013", "M050", "M119", "M120"]);

  for (const [first, second] of pairs) {
    const forward = relatedLibraryCase(first, locale)!;
    expect(forward.id).toBe(second);
    expect(relatedLibraryCase(second, locale)).toEqual({ ...forward, id: first });
    for (const line of [forward.contrast, forward.reflection]) {
      expect(line).toMatch(localProse);
      expect(line).not.toMatch(otherScript);
      expect(line).not.toMatch(/\d|\bremainders?\b|остач|остат/iu);
    }
    expect(forward.reflection).toMatch(/\?$/);
  }
  expect(relatedLibraryCase("M124", locale)).toBeUndefined();
  expect(relatedLibraryCase("constructor", locale)).toBeUndefined();
  expect(libraryPaths(locale).flatMap(path => path.steps).map(step => step.id)).not.toContain("M119");
  expect(libraryPaths(locale).flatMap(path => path.steps).map(step => step.id)).not.toContain("M120");
  expect(strategyCardForProblem("M119", locale)).toBeUndefined();
  expect(strategyCardForProblem("M120", locale)).toBeUndefined();
});

test("W23 writes different comparison copy for each locale", () => {
  for (const [first] of pairs) {
    const editions = locales.map(locale => relatedLibraryCase(first, locale)!);
    expect(new Set(editions.map(item => item.contrast)).size).toBe(3);
    expect(new Set(editions.map(item => item.reflection)).size).toBe(3);
  }
});

function winningGamePositions(lastWins: boolean) {
  const turns = [1, 2, 3, 4];
  // When the pile is empty, the side to move wins only if the previous move lost.
  const wins = [!lastWins];
  for (let remaining = 1; remaining <= 18; remaining++) {
    wins.push(turns.some(take => take <= remaining && !wins[remaining - take]));
  }
  return { openings: turns.filter(take => !wins[18 - take]), wins };
}

function rearrange(digits: readonly string[]): string[] {
  if (digits.length === 0) return [""];
  return digits.flatMap((first, index) => rearrange(digits.toSpliced(index, 1)).map(rest => first + rest));
}

test.skipIf(!existsSync("content/library.json"))("W23 publishes original figures and independently checked keys across all three editions", () => {
  const cases = readLibrary("content")!;
  const game = winningGamePositions(true);
  expect(game.openings).toEqual([3]);
  const shellsGame = winningGamePositions(false);
  expect(shellsGame.openings).toEqual([2]);
  expect([17, 16, 14].map((left, index) => game.wins[left - [2, 1, 4][index]])).toEqual([false, false, false]);

  const tiles = ["0", "2", "2", "5", "8"];
  const numbers = [...new Set(rearrange(tiles))].filter(number => !number.startsWith("0"));
  const even = numbers.filter(number => Number(number) % 2 === 0);
  expect(["0", "2", "8"].map(last => even.filter(number => number.endsWith(last)).length)).toEqual([12, 18, 9]);
  const odd = numbers.filter(number => Number(number) % 2 === 1);
  expect(even).toHaveLength(39);
  expect(odd).toHaveLength(9);

  for (const locale of locales) {
    const { problems } = libraryEdition(cases, locale);
    const [stars, robot] = problems.slice(118, 120);
    expect(problems.find(item => item.id === "M013")?.answer, "M013/" + locale + " answer").toBe(shellsGame.openings[0]);
    expect(problems.find(item => item.id === "M050")?.answer, "M050/" + locale + " answer").toBe(odd.length);
    expect(stars).toMatchObject({ id: "M119", topic: "games", level: 3, answer: game.openings[0] });
    expect(robot).toMatchObject({ id: "M120", topic: "counting", level: 3, answer: even.length });
    expect(stars.figure?.kind).toBe("grid");
    expect(stars.figure?.rows.map(row => row.split(" "))).toEqual([Array(9).fill("★"), Array(9).fill("★")]);
    expect(robot.figure).toMatchObject({ kind: "grid", rows: [tiles.join(" ")] });
    expect(robot.figure?.alt).toMatch(/0, 2, 2, 5 .+ 8/);
    const starsAlt = {
      en: /eighteen.+two rows of nine.+one pile/i,
      uk: /вісімнадцять.+двох рядах по дев’ять.+одну купку/i,
      ru: /восемнадцать.+двух рядах по девять.+одну кучку/i,
    };
    expect(stars.figure?.alt).toMatch(starsAlt[locale]);
    const opening = { en: "on the opening move", uk: "першим ходом", ru: "первым ходом" };
    expect(stars.question).toContain(opening[locale]);
    const strategy = stars.solution.split("\n\n");
    expect(strategy).toHaveLength(2);
    expect(strategy[0]).toMatch(/3.+15.+10.+5/);
    expect(strategy[1]).toMatch(/17, 16.+14.+15, 15.+10/);
    const byEnding = robot.solution.split("\n\n");
    expect(byEnding).toHaveLength(4);
    expect(byEnding[3]).toContain("12 + 18 + 9 = 39");
    expect([robot.question, robot.hint, robot.figure?.alt].join(" ")).not.toMatch(/\b39\b/);

    const filter = { ...blankLibraryFilters, pictures: "with", queries: { [locale]: "M120" } } as const;
    expect(findLibraryProblems(problems, filter, libraryWords(locale).topics, locale)).toEqual([robot]);
    expect(findLibraryProblems(problems, { ...filter, activity: "interactive" }, libraryWords(locale).topics, locale))
      .toEqual([]);
  }
});
