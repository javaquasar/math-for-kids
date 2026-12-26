import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { libraryPaths, libraryPathWords } from "../../src/content/library-paths";
import { readLibrary } from "../../src/content/library-publication";

const locales = ["en", "uk", "ru"] as const;
const order = [
  ["reverse", ["M012", "M014", "M034"]],
  ["pairs", ["M051", "M052", "M058", "M009"]],
  ["remainders", ["M073", "M088", "M080", "M095"]],
  ["always", ["M065", "M066", "M067", "M075"]],
  ["boards", ["M102", "M071", "M079"]],
  ["cuts", ["M007", "M070", "M043", "M041"]],
] as const;

test.each(locales)("W17 authors all six trails in the required order for %s", locale => {
  const trails = libraryPaths(locale);
  expect(trails.map(trail => [trail.id, trail.steps.map(step => step.id)])).toEqual(order);
  const localProse = locale === "en" ? /[a-z]/i : /\p{Script=Cyrillic}/u;
  const otherScript = locale === "en" ? /\p{Script=Cyrillic}/u : /[a-z]{3,}/i;
  for (const trail of trails) {
    for (const copy of [trail.title, trail.goal, ...trail.steps.map(step => step.prompt)]) {
      expect(copy).toMatch(localProse);
      expect(copy).not.toMatch(otherScript);
    }
    expect(new Set(trail.steps.map(step => step.prompt)).size).toBe(trail.steps.length);
  }
  const words = libraryPathWords(locale);
  expect(words.title).toMatch(localProse);
  expect(words.reflection).toMatch(localProse);
  for (const [current, total] of [[1, 3], [4, 4]] as const) {
    expect(words.position(current, total)).toMatch(localProse);
    expect(words.position(current, total)).toContain(String(current));
    expect(words.position(current, total)).toContain(String(total));
  }
});

test.each(locales)("W17 keeps the protected C06 word out of strategy path copy for %s", locale => {
  const protectedWord = /\bremainders?\b|остач|остат/iu;
  const words = libraryPathWords(locale);
  const copy = [words.title, words.backToCatalogue, words.backToTrail, words.reflection, words.position(1, 3)];
  for (const trail of libraryPaths(locale)) {
    copy.push(trail.title, trail.goal, ...trail.steps.map(step => step.prompt));
  }
  for (const line of copy) expect(line).not.toMatch(protectedWord);
});

test.skipIf(!existsSync("content/library.json"))("W17 references published W15 identities in every edition", () => {
  const problems = readLibrary("content")!;
  expect(problems).toHaveLength(123);
  for (const locale of locales) {
    for (const trail of libraryPaths(locale)) {
      for (const step of trail.steps) {
        const problem = problems.find(item => item.id === step.id);
        expect(problem, step.id).toBeDefined();
        expect(problem?.[locale][0], step.id).toBeTruthy();
      }
    }
  }
});
