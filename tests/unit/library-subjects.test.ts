import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { libraryEdition, readLibrary } from "../../src/content/library-publication";
import { libraryQuestionPreview } from "../../src/content/library-recall-words";
import {
  hasLibrarySubject, librarySubjectAssignments, librarySubjects, librarySubjectWords, readLibrarySubject,
  type LibrarySubject,
} from "../../src/content/library-subjects";

const locales = ["en", "uk", "ru"] as const;
const publishedIds = Array.from({ length: 123 }, (_, i) => "M" + String(i + 1).padStart(3, "0"));

const examples = {
  sequences: ["M001", "M097"],
  digits: ["M023", "M031", "M045"],
  arithmetic: ["M012", "M091"],
  divisibility: ["M073", "M075"],
  primes: ["M072", "M090"],
  counting: ["M051", "M052", "M118"],
  pigeonhole: ["M068", "M075", "M078"],
  graphs: ["M022", "M030"],
  games: ["M013", "M119"],
  logic: ["M046", "M121"],
  cryptarithms: ["M038", "M045"],
  grids: ["M071", "M079"],
  geometry: ["M100", "M115"],
  probability: ["M118"],
} satisfies Record<LibrarySubject, readonly string[]>;

type Assignments = Readonly<Partial<Record<string, readonly string[]>>>;

function checkAssignments(assignments: Assignments) {
  const validIds = new Set(publishedIds);
  const used = new Set<string>();
  for (const id of Object.keys(assignments)) {
    expect(validIds.has(id), "Unknown subject assignment ID " + id).toBe(true);
  }
  for (const id of publishedIds) {
    const subjects = assignments[id];
    expect(subjects?.length ?? 0, "Missing subject assignment for " + id).toBeGreaterThan(0);
    for (const subject of subjects ?? []) {
      expect(librarySubjects, "Unknown subject " + subject + " for " + id).toContain(subject);
      used.add(subject);
    }
    expect(new Set(subjects).size, "Repeated subject for " + id).toBe(subjects?.length);
  }
  expect([...used].sort(), "All subjects have cases").toEqual([...librarySubjects].sort());
}

test("W51 classifies the exact published inventory with fourteen stable, nonempty subject groups", () => {
  expect(librarySubjects).toEqual(Object.keys(examples));
  checkAssignments(librarySubjectAssignments);
});

test.each([
  ["a missing ID", Object.fromEntries(Object.entries(librarySubjectAssignments).filter(([id]) => id !== "M001")),
    "Missing subject assignment for M001"],
  ["an unclassified case", { ...librarySubjectAssignments, M001: [] }, "Missing subject assignment for M001"],
  ["an extra ID", { ...librarySubjectAssignments, M124: ["arithmetic"] }, "Unknown subject assignment ID M124"],
  ["an unknown key", { ...librarySubjectAssignments, M001: ["algebra"] }, "Unknown subject algebra for M001"],
  ["a repeated key", { ...librarySubjectAssignments, M001: ["sequences", "sequences"] }, "Repeated subject for M001"],
  ["an empty subject", { ...librarySubjectAssignments, M118: ["counting"] }, "All subjects have cases"],
] as const)("W51 rejects %s", (_, candidate, reason) => {
  expect(() => checkAssignments(candidate)).toThrow(reason);
});

test("W51 resolves only stable keys and recognizes the mathematical work in the examples", () => {
  for (const subject of librarySubjects) {
    expect(readLibrarySubject(subject)).toBe(subject);
    for (const id of examples[subject]) {
      expect(hasLibrarySubject(id, subject), id + "/" + subject).toBe(true);
    }
  }
  for (const invalid of ["", "Geometry", "geometry ", "all", "constructor", {}, ["geometry"], true, 1, null, undefined]) {
    expect(readLibrarySubject(invalid)).toBe("");
  }
  expect(hasLibrarySubject("M124", "games")).toBe(false);
  expect(hasLibrarySubject("constructor", "games")).toBe(false);
  expect(hasLibrarySubject("M118", "games")).toBe(false);
  expect(hasLibrarySubject("M106", "probability")).toBe(false);
  expect(hasLibrarySubject("M058", "graphs")).toBe(false);
  expect(hasLibrarySubject("M091", "grids")).toBe(false);
  expect(hasLibrarySubject("M122", "geometry")).toBe(false);
});

const recallTerms = {
  en: /\b(?:remainders?|factors?|digit\s+sums?|sums?\s+of\s+(?:the\s+)?digits)\b/iu,
  uk: /остач|множник|сум[аеиуі]\s+(?:усіх\s+)?цифр/iu,
  ru: /остат(?:ок|к)|множител|сумм[аеуы]\s+(?:всех\s+)?цифр/iu,
};

test.runIf(existsSync("content/library.json"))(
  "W51 finds the same unique IDs in catalogue order in all fourteen subject sets across all editions",
  () => {
    const source = readLibrary("content")!;
    expect(source.map(({ id }) => id)).toEqual(publishedIds);
    for (const locale of locales) {
      const edition = libraryEdition(source, locale);
      for (const subject of librarySubjects) {
        const matches = edition.problems.filter(({ id }) => hasLibrarySubject(id, subject)).map(({ id }) => id);
        const expected = publishedIds.filter(id => librarySubjectAssignments[id]?.includes(subject));
        expect(matches, locale + "/" + subject).toEqual(expected);
        expect(new Set(matches).size).toBe(matches.length);
      }
      const ticket = edition.problems.find(({ id }) => id === "M078")!;
      const preview = libraryQuestionPreview(ticket.id, locale, ticket.question);
      expect(preview).toEqual(expect.any(String));
      expect(preview).not.toMatch(recallTerms[locale]);
    }
  },
);

type SubjectWords = Readonly<{
  subject: string;
  anySubject: string;
  subjects: Readonly<Partial<Record<string, string>>>;
}>;

const copy = { en: librarySubjectWords("en"), uk: librarySubjectWords("uk"), ru: librarySubjectWords("ru") };

function checkCopy(candidate: Readonly<Partial<Record<string, SubjectWords>>>) {
  expect(Object.keys(candidate).sort(), "Subject copy locales").toEqual([...locales].sort());
  for (const locale of locales) {
    const words = candidate[locale]!;
    expect(Object.keys(words.subjects).sort(), "Subject option keys in " + locale)
      .toEqual([...librarySubjects].sort());
    const labels = [words.subject, words.anySubject, ...librarySubjects.map(key => words.subjects[key] ?? "")];
    const localScript = locale === "en" ? /\p{Script=Latin}/u : /\p{Script=Cyrillic}/u;
    const foreignScript = locale === "en" ? /\p{Script=Cyrillic}/u : /\p{Script=Latin}/u;
    for (const label of labels) {
      expect(label, "Subject copy in " + locale).toBe(label.trim());
      expect(label, "Subject copy script in " + locale).toMatch(localScript);
      expect(label, "Subject copy script in " + locale).not.toMatch(foreignScript);
      expect(label, "Subject copy reveals a protected term in " + locale).not.toMatch(recallTerms[locale]);
    }
    expect(new Set(labels.map(label => label.toLocaleLowerCase(locale))).size, "Duplicate labels in " + locale)
      .toBe(labels.length);
  }
  for (const subject of librarySubjects) {
    expect(new Set(locales.map(locale => candidate[locale]?.subjects[subject])).size, "Missing translation for " + subject)
      .toBe(locales.length);
  }
}

test("W51 gives the selector and every stable key distinct local and recall-safe labels", () => {
  checkCopy(copy);
});

test("W65 gives the five matching and guarantee cases a neutral subject label in each edition", () => {
  expect(publishedIds.filter(id => hasLibrarySubject(id, "pigeonhole")))
    .toEqual(["M028", "M068", "M069", "M075", "M078"]);
  expect(locales.map(locale => copy[locale].subjects.pigeonhole))
    .toEqual(["Matches and guarantees", "Збіги й гарантії", "Совпадения и гарантии"]);
});

test("W51 rejects missing and unknown locales, absent and repeated option labels, and foreign script", () => {
  expect(() => checkCopy({ en: copy.en, uk: copy.uk })).toThrow("Subject copy locales");
  expect(() => checkCopy({ ...copy, fr: copy.en })).toThrow("Subject copy locales");
  const { probability, ...partial } = copy.uk.subjects;
  expect(() => checkCopy({ ...copy, uk: { ...copy.uk, subjects: partial } })).toThrow("Subject option keys in uk");
  expect(() => checkCopy({
    ...copy, uk: { ...copy.uk, subjects: { ...copy.uk.subjects, games: probability } },
  })).toThrow("Duplicate labels in uk");
  expect(() => checkCopy({
    ...copy, ru: { ...copy.ru, subjects: { ...copy.ru.subjects, probability: copy.en.subjects.probability } },
  })).toThrow("Subject copy script in ru");
});

test.each([
  ["en", "Dividing with remainders"],
  ["uk", "Прості множники"],
  ["ru", "Сумма цифр"],
] as const)("W51 rejects a protected term in the %s subject copy", (locale, label) => {
  const words = copy[locale];
  expect(() => checkCopy({ ...copy, [locale]: { ...words, subjects: { ...words.subjects, digits: label } } }))
    .toThrow("Subject copy reveals a protected term in " + locale);
});
