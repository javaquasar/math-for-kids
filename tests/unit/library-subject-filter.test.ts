import { expect, test } from "vitest";
import { blankLibraryFilters, clearLibraryFilters, findLibraryProblems, type LibraryFilters } from "../../src/content/find-library";
import type { LibraryProblem } from "../../src/content/library";
import { libraryWords } from "../../src/content/library-copy";
import { libraryEdition, readLibrary } from "../../src/content/library-publication";
import { librarySubjectWords } from "../../src/content/library-subjects";
import type { Locale } from "../../src/content/publication";

const locales = ["en", "uk", "ru"] as const;
const library = readLibrary("content");

function findIds(problems: LibraryProblem[], filters: LibraryFilters, locale: Locale = "en") {
  return findLibraryProblems(problems, filters, libraryWords(locale).topics, locale).map(problem => problem.id);
}

test.runIf(Boolean(library)).each(locales)("W51 combines subject with the existing catalogue filters in %s", locale => {
  const { problems } = libraryEdition(library!, locale);
  const probability = { ...blankLibraryFilters, subject: "probability" } as const;
  const counting = { ...blankLibraryFilters, subject: "counting" } as const;
  expect(findIds(problems, probability, locale)).toContain("M118");
  expect(findIds(problems, counting, locale).filter(id => id === "M118")).toEqual(["M118"]);

  const combined = { ...probability, topic: "games", level: 3, pictures: "with", queries: { [locale]: "M118" } } as const;
  expect(findIds(problems, combined, locale)).toEqual(["M118"]);
  expect(findIds(problems, { ...combined, topic: "logic" }, locale)).toEqual([]);
  expect(findIds(problems, { ...combined, level: 2 }, locale)).toEqual([]);
  expect(findIds(problems, { ...combined, pictures: "without" }, locale)).toEqual([]);
  expect(findIds(problems, { ...combined, activity: "interactive" }, locale)).toEqual([]);
});

const tiles: LibraryProblem = {
  id: "M118", topic: "games", level: 3, answer: 0,
  question: "Draw two tiles from a bag.", hint: "", solution: "",
};

test("W51 keeps subject labels out of the text search", () => {
  const filters = { ...blankLibraryFilters, subject: "probability" } as const;
  const idsFor = (query: string) => findIds([tiles], { ...filters, queries: { en: query } });
  expect(idsFor("m0118")).toEqual(["M118"]);
  expect(idsFor("two tiles")).toEqual(["M118"]);
  expect(idsFor(libraryWords("en").topics.games)).toEqual(["M118"]);
  expect(idsFor(librarySubjectWords("en").subjects.probability)).toEqual([]);
});

test.each([[undefined], ["unknown-subject"], ["__proto__"], [["probability"]]])(
  "W51 treats an absent or invalid saved subject as unrestricted (%j)", subject => {
    const shells = { ...tiles, id: "M013", question: "Choose an opening move." };
    const games = [tiles, shells];
    const older = { ...blankLibraryFilters, topic: "games", level: 3, queries: { en: "118", uk: "M001" }, subject };
    const saved: LibraryFilters = JSON.parse(JSON.stringify(older));
    expect(findIds(games, saved)).toEqual(["M118"]);
    expect(findIds(games, saved, "uk")).toEqual([]);
    expect(findIds(games, { ...saved, topic: "geometry" })).toEqual([]);
    expect(findIds(games, { ...saved, queries: {} })).toEqual(["M118", "M013"]);
  },
);

test("W51 clears the subject, other filters and only the active language search", () => {
  const original: LibraryFilters = {
    queries: { en: "M118", uk: "M001", ru: "M003" }, topic: "games", level: 3,
    pictures: "with", activity: "interactive", subject: "probability",
  };
  const cleared = clearLibraryFilters(original, "uk");
  expect(cleared).toEqual({
    queries: { en: "M118", uk: "", ru: "M003" }, topic: "", level: "", pictures: "", activity: "", subject: "",
  });
  expect(original.subject).toBe("probability");
  expect(original.queries.uk).toBe("M001");
  expect(findIds([tiles], cleared, "uk")).toEqual(["M118"]);
});
