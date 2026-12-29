import { expect, test } from "vitest";
import { libraryQuestionPreview, libraryRecallWords } from "../../src/content/library-recall-words";
import { libraryEdition, readLibrary } from "../../src/content/library-publication";

const locales = ["en", "uk", "ru"] as const;

test("W33 identifies the disclosed word by stable case, language and visible phase", () => {
  for (const locale of locales) {
    expect(libraryRecallWords("M030", locale, "question")).toEqual([]);
    expect(libraryRecallWords("M030", locale, "hint")).toEqual(["C06"]);
    expect(libraryRecallWords("M036", locale, "question")).toEqual(locale === "en" ? [] : ["C06"]);
    expect(libraryRecallWords("M036", locale, "hint")).toEqual(["C11"]);
    expect(libraryRecallWords("M064", locale, "figure")).toEqual(["C11"]);
    expect(libraryRecallWords("M078", locale, "question")).toEqual(["C06"]);
    expect(libraryRecallWords("M020", locale, "hint")).toEqual(["C15"]);
    expect(libraryRecallWords("M004", locale, "hint")).toEqual([]);
    expect(libraryRecallWords("M004", locale, "solution")).toEqual(["C15"]);
    for (const id of ["M081", "M090"]) {
      expect(libraryRecallWords(id, locale, "hint")).toEqual([]);
      expect(libraryRecallWords(id, locale, "solution")).toEqual(["C11"]);
    }
  }
  expect(libraryRecallWords("M021", "en", "hint")).toEqual(["C06", "C15"]);
  expect(libraryRecallWords("M021", "uk", "hint")).toEqual(["C06"]);
  expect(libraryRecallWords("M099", "en", "hint")).toEqual([]);
  expect(libraryRecallWords("M099", "ru", "hint")).toEqual(["C06"]);
});

const previewWords = { en: /\bremainders?\b/iu, uk: /остач/iu, ru: /остат(?:ок|к)/iu };

function checkNeutralPreview(id: string, locale: typeof locales[number], preview: string | undefined) {
  expect(preview, id + "/" + locale + " preview").toEqual(expect.any(String));
  expect(preview, id + "/" + locale + " preview reveals a protected term").not.toMatch(previewWords[locale]);
}

const source = readLibrary("content");
test.skipIf(!source)("W33 provides a neutral, localized preview for each annotated question", () => {
  if (!source) return;
  for (const locale of locales) {
    const { problems } = libraryEdition(source, locale);
    for (const { id, question } of problems) {
      const preview = libraryQuestionPreview(id, locale, question);
      if (libraryRecallWords(id, locale, "question").length) {
        checkNeutralPreview(id, locale, preview);
        expect(question).toMatch(previewWords[locale]);
      } else {
        expect(preview).toBe(question);
      }
    }
  }
});

test.runIf(Boolean(source))("rejects reusing a protected original question as the Ukrainian preview", () => {
  const item = libraryEdition(source!, "uk").problems.find(problem => problem.id === "M095")!;
  expect(() => checkNeutralPreview(item.id, "uk", item.question))
    .toThrow("M095/uk preview reveals a protected term");
});
