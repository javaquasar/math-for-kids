import { createHash } from "node:crypto";
import { copyFileSync, cpSync, existsSync, mkdtempDisposableSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { publicationInventory } from "../../scripts/artifact.mjs";
import { editions } from "../../src/content/editions";
import { blankLibraryFilters, findLibraryProblems } from "../../src/content/find-library";
import { libraryWords } from "../../src/content/library-copy";
import { readLibrary } from "../../src/content/library-publication";
import { type LibraryEdition } from "../../src/content/library";
import { blankLibraryDraft, editLibraryDraft, libraryResult } from "../../src/learning/library";

const locales = ["en", "uk", "ru"] as const;
const ids = Array.from({ length: 118 }, (_, index) => "M" + String(index + 1).padStart(3, "0"));
const required = [
  "M005", "M013", "M024", "M033", "M042", "M045", "M049", "M056",
  "M057", "M058", "M064", "M065", "M066", "M067", "M071", "M079",
  "M089", "M091", "M093", "M100", "M101", "M102", "M104", "M105",
  "M108", "M109", "M111", "M113", "M114", "M115", "M117", "M118",
];

function fixture() {
  return ids.map(id => {
    const illustrated = required.includes(id);
    return {
      id,
      topic: "logic",
      level: 2,
      answer: id === "M001" ? 0 : false,
      en: ["An original test case", "Try a test clue", "A test explanation", ...illustrated ? ["Two cells"] : []],
      uk: ["Навчальний приклад", "Перевір підказку", "Тестове пояснення", ...illustrated ? ["Дві клітинки"] : []],
      ru: ["Учебный пример", "Проверь подсказку", "Проверочное объяснение", ...illustrated ? ["Две клетки"] : []],
      ...(illustrated ? { figure: { kind: "grid", rows: ["A B"] } } : {}),
    };
  });
}

test("publishes 118 ordered stable IDs per locale and leaves the pilot usable without the optional source", () => {
  using directory = mkdtempDisposableSync(join(tmpdir(), "optional-library-"));
  const root = directory.path;
  cpSync("content", root, { recursive: true, filter: source => !source.endsWith("library.json") });
  const absent = editions(root);
  expect(readLibrary(root)).toBeUndefined();
  expect(publicationInventory(absent).routeEntries.has("practice/library/index.html")).toBe(false);
  expect(absent.routes).toContain("/practice");
  expect(Object.keys(absent.steps).filter(file => file.includes("library"))).toEqual([]);
  for (const locale of locales) {
    expect(JSON.parse(absent.steps[absent.resources[locale].path])).not.toHaveProperty("library");
  }

  const source = join(root, "library.json");
  const actual = existsSync("content/library.json");
  if (actual) copyFileSync("content/library.json", source);
  else writeFileSync(source, JSON.stringify(fixture()));
  const release = editions(root);
  const routes = publicationInventory(release).routeEntries;
  expect(routes.has("practice/library/index.html")).toBe(true);
  expect(Object.keys(release.steps).filter(file => /^steps\/library-/.test(file)).sort()).toEqual(
    locales.map(locale => "steps/library-" + locale + ".json").sort(),
  );
  const baseline = readLibrary(root)!;
  expect(baseline.filter(item => item.figure).map(item => item.id)).toEqual(expect.arrayContaining(required));
  for (const locale of locales) {
    const edition = JSON.parse(release.steps[release.resources[locale].path]);
    const body = release.steps["steps/library-" + locale + ".json"];
    expect(edition.library).toEqual({
      path: "steps/library-" + locale + ".json",
      sha256: createHash("sha256").update(body).digest("hex"),
    });
    const data = JSON.parse(body) as LibraryEdition;
    expect(data.locale).toBe(locale);
    expect(data.problems.map(item => item.id)).toEqual(ids);
    for (const [index, item] of data.problems.entries()) {
      const expected = baseline[index];
      expect(item.answer).toBe(expected.answer);
      expect([item.question, item.hint, item.solution]).toEqual(expected[locale].slice(0, 3));
      expect(item.figure).toEqual(expected.figure ? { ...expected.figure, alt: expected[locale][3] } : undefined);
    }
  }

  const unsorted = JSON.parse(readFileSync(source, "utf8")) as unknown[];
  writeFileSync(source, JSON.stringify(unsorted.reverse()));
  expect(editions(root).steps).toEqual(release.steps);
});

type Candidate = ReturnType<typeof fixture>;
const corruptions: [string, (cases: Candidate) => void, RegExp][] = [
  ["missing ID", cases => { cases.pop(); }, /118/],
  ["unknown ID", cases => { cases[0].id = "M119"; }, /unknown problem ID/],
  ["duplicate ID", cases => { cases[0].id = cases[1].id; }, /duplicate or unknown problem ID/],
  ["negative answer", cases => { cases[0].answer = -1; }, /answer/],
  ["fractional answer", cases => { cases[0].answer = 0.5; }, /answer/],
  ["unsafe integer", cases => { cases[0].answer = 2 ** 53; }, /answer/],
  ["missing required figure", cases => { delete cases[92].figure; }, /M093: required figure is missing/],
  ["missing adapted sight-line figure", cases => { delete cases[113].figure; }, /M114: required figure is missing/],
  ["missing local alternative", cases => { cases[92].uk.pop(); }, /M093\/uk/],
  ["mismatched grid", cases => { cases[92].figure!.rows = ["A B", "C"]; }, /rectangular grid/],
  ["wrong script in teaching text", cases => { cases[92].en[0] = cases[92].ru[0]; }, /M093\/en/],
];
test.each(corruptions)("rejects %s using an isolated package", (_, change, error) => {
  using directory = mkdtempDisposableSync(join(tmpdir(), "invalid-library-"));
  const cases = fixture();
  change(cases);
  writeFileSync(join(directory.path, "library.json"), JSON.stringify(cases));
  expect(() => readLibrary(directory.path)).toThrow(error);
});

test.each([
  [0, "", "blank"], [0, "0", "correct"], [0, "000", "correct"],
  [0, "1", "incorrect"], [0, "-1", "invalid"], [0, "0.5", "invalid"], [0, "1e2", "invalid"],
  [0, "9007199254740992", "invalid"], [false, "", "blank"], [false, true, "incorrect"],
  [false, false, "correct"], [true, true, "correct"], [true, false, "incorrect"],
] as const)("checks %s against %j as %s", (expected, value, result) => {
  const draft = editLibraryDraft(expected, blankLibraryDraft, { kind: "enter", value });
  expect(libraryResult(expected, editLibraryDraft(expected, draft, { kind: "check" }))).toBe(result);
});

test("disclosure persists through editing and retry restores a fresh attempt", () => {
  const entered = editLibraryDraft(0, blankLibraryDraft, { kind: "enter", value: "1" });
  const hint = editLibraryDraft(0, entered, { kind: "hint" });
  const revealed = editLibraryDraft(0, hint, { kind: "reveal" });
  expect(revealed).toMatchObject({ hint: true, value: "1" });
  expect(libraryResult(0, revealed)).toBe("revealed");
  expect(editLibraryDraft(0, revealed, { kind: "enter", value: "0" })).toEqual(revealed);
  expect(editLibraryDraft(0, revealed, { kind: "retry" })).toEqual(blankLibraryDraft);
});

test("intersects public catalogue fields and keeps typed searches separate by language", () => {
  const items = [
    { id: "M001", topic: "logic", level: 2, answer: false,
      question: "Can a ribbon join the pegs?", hint: "A private clue", solution: "A private explanation",
      figure: { kind: "grid", rows: ["A B"], alt: "Two cells" } },
    { id: "M002", topic: "geometry", level: 1, answer: 0,
      question: "Count the pegs.", hint: "Another clue", solution: "Another explanation" },
  ] satisfies LibraryEdition["problems"];
  const search = (queries: typeof blankLibraryFilters.queries) => ({
    ...blankLibraryFilters, topic: "logic", level: 2, pictures: "with", queries,
  } as const);
  const find = (queries: typeof blankLibraryFilters.queries, locale: typeof locales[number]) =>
    findLibraryProblems(items, search(queries), libraryWords(locale).topics, locale).map(item => item.id);
  expect(find({ en: "m0001" }, "en")).toEqual(["M001"]);
  expect(find({ en: "PEGS ribbon" }, "en")).toEqual(["M001"]);
  expect(find({ en: "private" }, "en")).toEqual([]);
  expect(find({ en: "m002" }, "en")).toEqual([]);
  expect(find({ en: "m002" }, "uk")).toEqual(["M001"]);
});
