import { expect, test } from "vitest";
import { blankLibraryFilters, searchLibraryCatalogue, type LibraryFilters } from "../../src/content/find-library";
import { libraryWords } from "../../src/content/library-copy";
import { libraryEdition, readLibrary } from "../../src/content/library-publication";

const locales = ["en", "uk", "ru"] as const;
const library = readLibrary("content");
const protectedWord = { en: "remainder", uk: "остачею", ru: "остатком" };
const sharedWord = { en: "ticket", uk: "комірці", ru: "билет" };
const previewOnlyWord = { en: "eight", uk: "вісім", ru: "восемь" };

test.runIf(Boolean(library)).each(locales)("W62 detects a game or experiment hidden only by Activity in %s", locale => {
  const { problems } = libraryEdition(library!, locale);
  const search = (filters: LibraryFilters) => searchLibraryCatalogue(problems, filters, libraryWords(locale).topics, locale);
  for (const [query, subject, id] of [["m0013", "games", "M013"], ["118", "probability", "M118"]] as const) {
    const active: LibraryFilters = {
      queries: { en: "M001", uk: "M002", ru: "M003", [locale]: query },
      activity: "interactive", subject, topic: "games", level: 3, pictures: "with",
    };
    const lifted = search({ ...active, activity: "" });
    expect(lifted.results.map(item => item.id)).toEqual([id]);
    expect(search(active)).toEqual({ results: [], firstWithoutActivity: lifted.results[0] });
    for (const conflicting of [
      { topic: "logic" }, { level: 2 }, { pictures: "without" }, { subject: "geometry" },
      { queries: { [locale]: "no-catalogue-matches" } }, { activity: "foundation" },
    ] satisfies Partial<LibraryFilters>[]) {
      expect(search({ ...active, ...conflicting })).toEqual({ results: [], firstWithoutActivity: undefined });
    }
  }
  const unfiltered = search({ ...blankLibraryFilters, activity: "interactive" });
  expect(unfiltered.results.map(item => item.id)).toEqual(["M071", "M079", "M102", "M104", "M107", "M113"]);
  expect(unfiltered.firstWithoutActivity).toBeUndefined();
  expect(search({ ...blankLibraryFilters, activity: "foundation" }).results.map(item => item.id)).toEqual(["M121", "M122", "M123"]);
});

test.runIf(Boolean(library)).each(locales)("W62 requires the same candidate to match the real question and safe preview in %s", locale => {
  const { problems } = libraryEdition(library!, locale);
  const ticket = problems.find(item => item.id === "M078")!;
  const narrow = { ...blankLibraryFilters, activity: "interactive", topic: "logic", subject: "pigeonhole" } as const;
  const search = (query: string, activity: LibraryFilters["activity"] = "interactive") =>
    searchLibraryCatalogue(problems, { ...narrow, queries: { [locale]: query }, activity }, libraryWords(locale).topics, locale);
  expect(search("78").firstWithoutActivity).toBe(ticket);
  expect(search("M078 " + sharedWord[locale]).firstWithoutActivity).toBe(ticket);
  for (const query of [protectedWord[locale], "M078 " + sharedWord[locale] + " " + protectedWord[locale]]) {
    expect(search(query, "").results).toContain(ticket);
    expect(search(query)).toEqual({ results: [], firstWithoutActivity: undefined });
  }
  expect(search("M078 " + previewOnlyWord[locale], "").results).toEqual([]);
  expect(search("M078 " + previewOnlyWord[locale])).toEqual({ results: [], firstWithoutActivity: undefined });
});
