import { createHash } from "node:crypto";
import { copyFileSync, cpSync, existsSync, mkdtempDisposableSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { publicationInventory } from "../../scripts/artifact.mjs";
import { editions } from "../../src/content/editions";
import { blankLibraryFilters, findLibraryProblems } from "../../src/content/find-library";
import { libraryWords } from "../../src/content/library-copy";
import { libraryEdition, readLibrary } from "../../src/content/library-publication";
import { libraryHintLevels, type LibraryEdition } from "../../src/content/library";
import {
  blankLibraryDraft, editLibraryDraft, libraryMistakeFeedback, libraryResult, openLibraryHint,
} from "../../src/learning/library";

const locales = ["en", "uk", "ru"] as const;
const ids = Array.from({ length: 123 }, (_, index) => "M" + String(index + 1).padStart(3, "0"));
const required = [
  "M005", "M013", "M024", "M033", "M042", "M045", "M049", "M056",
  "M057", "M058", "M064", "M065", "M066", "M067", "M071", "M079",
  "M089", "M091", "M093", "M100", "M101", "M102", "M104", "M105",
  "M108", "M109", "M111", "M113", "M114", "M115", "M117", "M118",
  "M119", "M120", "M121", "M122", "M123",
];

type Candidate = NonNullable<ReturnType<typeof readLibrary>>;

function fixture(): Candidate {
  return ids.map(id => {
    const illustrated = required.includes(id);
    const starterRows = new Map([
      ["M121", ["□ □ □", "1 2 3"]],
      ["M122", ["A B │ ○ △ □"]],
      ["M123", ["1 ● ●", "2 ● ●"]],
    ]);
    return {
      id,
      topic: "logic",
      level: 2,
      answer: id === "M001" || id === "M080" ? 0 : false,
      ...(id === "M045" ? {
        extraHints: {
          en: ["An English reminder", "An English clue"],
          uk: ["Приклад нагадування", "Приклад підказки"],
          ru: ["Пример напоминания", "Пример подсказки"],
        },
      } : {}),
      ...(id === "M080" ? {
        mistakeFeedback: {
          value: 17,
          en: "Check the last group",
          uk: "Перевір останню групу",
          ru: "Проверь последнюю группу",
        },
      } : {}),
      en: ["An original test case", "Try a test clue", "A test explanation", ...illustrated ? ["Two cells"] : []],
      uk: ["Навчальний приклад", "Перевір підказку", "Тестове пояснення", ...illustrated ? ["Дві клітинки"] : []],
      ru: ["Учебный пример", "Проверь подсказку", "Проверочное объяснение", ...illustrated ? ["Две клетки"] : []],
      ...(illustrated ? { figure: { kind: "grid", rows: starterRows.get(id) ?? ["A B"] } } : {}),
    };
  });
}

test("publishes 123 ordered stable IDs per locale and leaves the pilot usable without the optional source", () => {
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
  expect(baseline.filter(item => item.figure).map(item => item.id)).toEqual(required);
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
      const extra = expected.extraHints?.[locale];
      expect(item.hints).toEqual(extra ? [extra[0], expected[locale][1], extra[1]] : undefined);
      const feedback = expected.mistakeFeedback;
      expect(item.mistakeFeedback).toEqual(feedback ? { value: feedback.value, text: feedback[locale] } : undefined);
    }
  }

  const unsorted = JSON.parse(readFileSync(source, "utf8")) as unknown[];
  writeFileSync(source, JSON.stringify(unsorted.reverse()));
  expect(editions(root).steps).toEqual(release.steps);
});

const corruptions: [string, (cases: Candidate) => void, RegExp][] = [
  ["missing ID", cases => { cases.pop(); }, /123/],
  ["W22 inventory without additions", cases => { cases.splice(118); }, /123/],
  ["W23 inventory without the starters", cases => { cases.splice(120); }, /123/],
  ["unknown ID", cases => { cases[0].id = "M124"; }, /unknown problem ID/],
  ["duplicate ID", cases => { cases[0].id = cases[1].id; }, /duplicate or unknown problem ID/],
  ["negative answer", cases => { cases[0].answer = -1; }, /answer/],
  ["fractional answer", cases => { cases[0].answer = 0.5; }, /answer/],
  ["unsafe integer", cases => { cases[0].answer = 2 ** 53; }, /answer/],
  ["missing required figure", cases => { delete cases[92].figure; }, /M093: required figure is missing/],
  ["missing adapted sight-line figure", cases => { delete cases[113].figure; }, /M114: required figure is missing/],
  ["missing first related figure", cases => { delete cases[118].figure; }, /M119: required figure is missing/],
  ["missing second related figure", cases => { delete cases[119].figure; }, /M120: required figure is missing/],
  ["missing robot figure", cases => { delete cases[120].figure; }, /M121: required figure is missing/],
  ["missing badge figure", cases => { delete cases[121].figure; }, /M122: required figure is missing/],
  ["missing apple tree figure", cases => { delete cases[122].figure; }, /M123: required figure is missing/],
  ["missing starter alternative", cases => { cases[122].uk.pop(); }, /M123\/uk/],
  ["missing robot labels", cases => { cases[120].figure!.rows.pop(); }, /M121: expected the starter figure grid/],
  ["missing badge group divider", cases => { cases[121].figure!.rows = ["A B ○ △ □"]; }, /M122: expected the starter figure grid/],
  ["unequal apple groups", cases => { cases[122].figure!.rows = ["1 ● ●", "2 ● ·"]; }, /M123: expected the starter figure grid/],
  ["unexpected extra figure", cases => {
    cases[0].figure = { kind: "grid", rows: ["A B"] };
    cases[0].en.push("Two cells");
    cases[0].uk.push("Дві клітинки");
    cases[0].ru.push("Две клетки");
  }, /M001: unexpected figure/],
  ["missing local alternative", cases => { cases[92].uk.pop(); }, /M093\/uk/],
  ["mismatched grid", cases => { cases[92].figure!.rows = ["A B", "C"]; }, /rectangular grid/],
  ["wrong script in teaching text", cases => { cases[92].en[0] = cases[92].ru[0]; }, /M093\/en/],
  ["missing hint locale", cases => { Reflect.deleteProperty(cases[44].extraHints!, "ru"); }, /extraHints/],
  ["missing specific clue", cases => { cases[44].extraHints!.en.pop(); }, /extraHints/],
  ["repeated hint step", cases => { cases[44].extraHints!.en[0] = cases[44].en[1]; }, /three distinct hints/],
  ["wrong script in extra clue", cases => { cases[44].extraHints!.en[1] = cases[44].ru[1]; }, /M045\/en/],
  ["missing feedback locale", cases => { Reflect.deleteProperty(cases[79].mistakeFeedback!, "uk"); }, /mistakeFeedback/],
  ["wrong script in mistake feedback", cases => { cases[79].mistakeFeedback!.ru = "Try again"; }, /M080\/ru/],
  ["mistake feedback for the answer", cases => { cases[79].answer = 17; }, /different from the answer/],
  ["mistake feedback for a yes/no case", cases => { cases[79].answer = true; }, /needs a numeric value/],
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

const stagedProblems = ["M045", "M081", "M090"];
const auditedValues = { M080: 17, M081: 86, M088: 8, M090: 6, M103: 6 };

test.runIf(existsSync("content/library.json"))("publishes only the staged IDs and audited numeric values", () => {
  const cases = readLibrary("content")!;
  for (const locale of locales) {
    const { problems } = libraryEdition(cases, locale);
    expect(problems.filter(item => item.hints).map(item => item.id)).toEqual(stagedProblems);
    expect(Object.fromEntries(problems.flatMap(item => item.mistakeFeedback
      ? [[item.id, item.mistakeFeedback.value]] : []))).toEqual(auditedValues);
  }
});

test("opens one selected hint, retains it on edit and restores it using the active edition", () => {
  const en = libraryEdition(fixture(), "en").problems[44];
  const uk = libraryEdition(fixture(), "uk").problems[44];
  const visible = (item: typeof en, draft: typeof blankLibraryDraft) =>
    libraryHintLevels.map(level => openLibraryHint(item, draft, level));

  expect(visible(en, blankLibraryDraft)).toEqual([undefined, undefined, undefined]);
  const clue = editLibraryDraft(false, blankLibraryDraft, { kind: "toggleHint", level: 3 });
  expect(visible(en, clue)).toEqual([undefined, undefined, en.hints![2]]);
  const edited = editLibraryDraft(false, clue, { kind: "enter", value: true });
  const restored = JSON.parse(JSON.stringify(edited)) as typeof edited;
  expect(restored.value).toBe(true);
  expect(visible(uk, restored)).toEqual([undefined, undefined, uk.hints![2]]);

  const first = editLibraryDraft(false, restored, { kind: "toggleHint", level: 1 });
  expect(visible(uk, first)).toEqual([uk.hints![0], undefined, undefined]);
  const closed = editLibraryDraft(false, first, { kind: "toggleHint", level: 1 });
  expect(visible(en, closed)).toEqual([undefined, undefined, undefined]);

  const revealed = editLibraryDraft(false, closed, { kind: "reveal" });
  expect(libraryResult(false, revealed)).toBe("revealed");
  expect(editLibraryDraft(false, clue, { kind: "retry" })).toEqual(blankLibraryDraft);
});

test("restores only the original hint in a legacy staged draft", () => {
  const edition = libraryEdition(fixture(), "en");
  const staged = edition.problems[44];
  const legacy = { ...blankLibraryDraft, hint: true };
  const visible = (draft: typeof legacy) => libraryHintLevels.map(level => openLibraryHint(staged, draft, level));

  expect(visible(legacy)).toEqual([undefined, staged.hint, undefined]);
  expect(openLibraryHint(edition.problems[0], legacy, 2)).toBeUndefined();
  expect(visible(editLibraryDraft(false, legacy, { kind: "toggleHint", level: 2 })))
    .toEqual([undefined, undefined, undefined]);
  expect(visible(editLibraryDraft(false, legacy, { kind: "toggleHint", level: 3 })))
    .toEqual([undefined, undefined, staged.hints![2]]);
});

test.each([
  ["17", "incorrect", true], [" 017 ", "incorrect", true],
  ["16", "incorrect", false], ["", "blank", false], ["-17", "invalid", false],
  ["17.0", "invalid", false], ["17e0", "invalid", false], ["0", "correct", false],
] as const)("uses the exact checked numeric value %j for targeted feedback", (value, result, targeted) => {
  const items = locales.map(locale => libraryEdition(fixture(), locale).problems[79]);
  const entered = editLibraryDraft(0, blankLibraryDraft, { kind: "enter", value });
  const checked = editLibraryDraft(0, entered, { kind: "check" });
  expect(libraryResult(0, checked)).toBe(result);

  for (const item of items) {
    expect(libraryMistakeFeedback(item, entered)).toBeUndefined();
    expect(libraryMistakeFeedback(item, checked)).toBe(targeted ? item.mistakeFeedback!.text : undefined);
    expect(libraryMistakeFeedback(item, editLibraryDraft(0, checked, { kind: "enter", value }))).toBeUndefined();
    expect(libraryMistakeFeedback(item, editLibraryDraft(0, checked, { kind: "retry" }))).toBeUndefined();
    expect(libraryMistakeFeedback(item, editLibraryDraft(0, checked, { kind: "reveal" }))).toBeUndefined();
  }
});

test("keeps ordinary numeric and yes/no feedback for cases without a matching value", () => {
  const { problems } = libraryEdition(fixture(), "en");
  const checkedNumber = { ...blankLibraryDraft, phase: "checked", value: "17" } as const;
  const checkedBoolean = { ...blankLibraryDraft, phase: "checked", value: true } as const;

  expect(libraryResult(problems[0].answer, checkedNumber)).toBe("incorrect");
  expect(libraryMistakeFeedback(problems[0], checkedNumber)).toBeUndefined();
  expect(libraryResult(problems[1].answer, checkedBoolean)).toBe("incorrect");
  expect(libraryMistakeFeedback(problems[1], checkedBoolean)).toBeUndefined();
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
