import { expect, test } from "vitest";
import {
  answerCatalogSchema,
  resolveAnswer,
  validateAnswers,
  type AnswerCatalog,
} from "../../src/content/answers";

const revisions = [1, 2];
const caseIds = ["beads-wire", "cups-tray"];
const locales = ["en", "ru", "uk"] as const;
const forms = { en: ["remainder"], ru: ["остаток"], uk: ["остача"] };
const recallKeys = revisions.flatMap((activityRevision) =>
  caseIds.flatMap((caseId) =>
    locales.map((locale) => ({ activityId: "C06", activityRevision, checkId: "recall", caseId, locale })),
  ),
);
const currentEnglish = {
  activityId: "C06",
  activityRevision: 2,
  checkId: "recall",
  caseId: "beads-wire",
  locale: "en",
} as const;

function termCatalog(): AnswerCatalog {
  return {
    checks: revisions.map((activityRevision) => ({
      id: "recall", activityId: "C06", activityRevision,
      skillId: "vocabulary.remainder", responseKind: "term", answerSetId: `recall-${activityRevision}`,
    })),
    answerSets: revisions.map((ownerRevision) => ({
      id: `recall-${ownerRevision}`, ownerKind: "card", ownerId: "C06", ownerRevision, checkId: "recall",
    })),
    cases: revisions.flatMap((activityRevision) => caseIds.map((id) => ({
      id, activityId: "C06", activityRevision, equivalenceId: `${id}-equivalent`,
    }))),
    variants: revisions.flatMap((ownerRevision) => locales.map((locale) => ({
      ownerKind: "card" as const, ownerId: "C06", ownerRevision, locale,
      status: "reviewed" as const, options: [],
    }))),
    answers: recallKeys.map(({ activityRevision, caseId, locale }) => ({
      id: `term-${activityRevision}-${caseId}-${locale}`,
      answerSetId: `recall-${activityRevision}`, caseId, locale, kind: "term", forms: [...forms[locale]],
    })),
  };
}

function choiceCatalog(): AnswerCatalog {
  return {
    checks: [{ id: "decide", activityId: "C04", activityRevision: 1, skillId: "division.explain-bound",
      responseKind: "choice", answerSetId: "decide-1" }],
    answerSets: [{ id: "decide-1", ownerKind: "card", ownerId: "C04", ownerRevision: 1, checkId: "decide" }],
    cases: [{ id: "shells-trays", activityId: "C04", activityRevision: 1, equivalenceId: "shells-example",
      parameters: { total: 19, plates: 5, each: 3, outside: 4 } }],
    variants: [
      { ownerKind: "card", ownerId: "C04", ownerRevision: 1, locale: "en",
        status: "reviewed", options: [{ caseId: "shells-trays", ids: ["en-stop", "en-share"] }] },
      { ownerKind: "card", ownerId: "C04", ownerRevision: 1, locale: "uk",
        status: "reviewed", options: [{ caseId: "shells-trays", ids: ["uk-stop", "uk-share"] }] },
    ],
    answers: [
      { id: "decide-en", answerSetId: "decide-1", caseId: "shells-trays", locale: "en",
        kind: "choice", optionId: "en-stop" },
      { id: "decide-uk", answerSetId: "decide-1", caseId: "shells-trays", locale: "uk",
        kind: "choice", optionId: "uk-stop" },
    ],
  };
}

test("validates a C06 catalog with twelve independently addressable definitions", () => {
  const catalog = answerCatalogSchema.parse(termCatalog());
  expect(catalog.answers).toHaveLength(12);
  expect(() => validateAnswers(catalog)).not.toThrow();
});

test.each(recallKeys)("resolves C06 revision $activityRevision, $caseId, $locale exactly", (key) => {
  expect(resolveAnswer(termCatalog(), key)).toMatchObject({
    id: `term-${key.activityRevision}-${key.caseId}-${key.locale}`,
    locale: key.locale,
    kind: "term",
    forms: forms[key.locale],
  });
});

test("exposes only the reviewed English forms even when the Russian edition is published", () => {
  const definition = resolveAnswer(termCatalog(), currentEnglish);
  expect(definition).toMatchObject({ kind: "term", forms: ["remainder"] });
  expect(JSON.stringify(definition)).not.toContain("остаток");
});

test("rejects a missing current English definition despite valid earlier and other-locale definitions", () => {
  const catalog = termCatalog();
  catalog.answers = catalog.answers.filter((definition) => definition.id !== "term-2-beads-wire-en");

  expect(() => validateAnswers(catalog)).toThrow(/beads-wire.*\ben\b|\ben\b.*beads-wire/i);
  expect(() => resolveAnswer(catalog, currentEnglish)).toThrow(/beads-wire.*\ben\b|\ben\b.*beads-wire/i);
});

test("rejects two definitions for the same answer set, case and locale", () => {
  const catalog = termCatalog();
  const existing = resolveAnswer(catalog, currentEnglish);
  catalog.answers.push({ ...existing, id: "second-definition" });

  expect(() => validateAnswers(catalog)).toThrow(/duplicat|ambiguous/i);
  expect(() => resolveAnswer(catalog, currentEnglish)).toThrow(/duplicat|ambiguous/i);
});

test.each([
  { field: "foreign activity", override: { activityId: "unrelated-card" } },
  { field: "stale revision", override: { activityRevision: 3 } },
  { field: "foreign check", override: { checkId: "other-check" } },
  { field: "missing case", override: { caseId: "absent-case" } },
])("refuses runtime lookup with a $field", ({ override }) => {
  expect(() => resolveAnswer(termCatalog(), { ...currentEnglish, ...override })).toThrow();
});

test("rejects a set belonging to a foreign owner, check or revision", () => {
  for (const foreignLink of [
    { ownerId: "unrelated-card" },
    { checkId: "other-check" },
    { ownerRevision: 3 },
  ]) {
    const catalog = termCatalog();
    catalog.answerSets[1] = { ...catalog.answerSets[1], ...foreignLink };

    expect(() => validateAnswers(catalog)).toThrow(/recall-2|C06/i);
    expect(() => resolveAnswer(catalog, currentEnglish)).toThrow(/recall-2|C06/i);
  }
});

test("rejects an answer without a reviewed variant in that revision and locale", () => {
  const catalog = termCatalog();
  catalog.variants = catalog.variants.filter(({ ownerRevision, locale }) => ownerRevision !== 2 || locale !== "ru");
  const key = { ...currentEnglish, locale: "ru" } as const;

  expect(() => validateAnswers(catalog)).toThrow(/\bru\b/i);
  expect(() => resolveAnswer(catalog, key)).toThrow(/\bru\b/i);
});

test("rejects a choice option that exists only in another locale", () => {
  const catalog = answerCatalogSchema.parse(choiceCatalog());
  const key = { activityId: "C04", activityRevision: 1, checkId: "decide", caseId: "shells-trays",
    locale: "en" } as const;
  expect(() => validateAnswers(catalog)).not.toThrow();
  expect(resolveAnswer(catalog, key)).toMatchObject({ optionId: "en-stop" });

  catalog.answers[0] = { ...catalog.answers[0], kind: "choice", optionId: "uk-stop" };
  expect(() => validateAnswers(catalog)).toThrow(/uk-stop/i);
  expect(() => resolveAnswer(catalog, key)).toThrow(/uk-stop/i);
});

test("rejects a choice answer for a term check", () => {
  const catalog = termCatalog();
  const resolved = resolveAnswer(catalog, currentEnglish);
  catalog.answers = catalog.answers.map((answer) => answer.id === resolved.id
    ? { id: answer.id, answerSetId: answer.answerSetId, caseId: answer.caseId,
        locale: answer.locale, kind: "choice", optionId: "some-option" }
    : answer);

  expect(() => validateAnswers(catalog)).toThrow(/response kind|kind.*term|term.*choice/i);
  expect(() => resolveAnswer(catalog, currentEnglish)).toThrow(/response kind|kind.*term|term.*choice/i);
});

test("rejects an additional definition for a case owned by another activity", () => {
  const catalog = termCatalog();
  catalog.cases.push({ id: "foreign-case", activityId: "unrelated-card", activityRevision: 2,
    equivalenceId: "foreign-equivalent" });
  catalog.answers.push({ ...resolveAnswer(catalog, currentEnglish), id: "foreign-definition", caseId: "foreign-case" });

  expect(() => validateAnswers(catalog)).toThrow(/foreign-case/i);
});

test.each([
  { error: "unsupported locale", malformed: { locale: "fr" } },
  { error: "unknown record key", malformed: { translation: "остаток" } },
  { error: "empty forms", malformed: { forms: [] } },
])("the schema rejects $error on an answer definition", ({ malformed }) => {
  const catalog = termCatalog();
  const answers = [{ ...catalog.answers[0], ...malformed }, ...catalog.answers.slice(1)];
  const result = answerCatalogSchema.safeParse({ ...catalog, answers });

  expect(result.success).toBe(false);
  expect(result.error?.issues[0]?.path.slice(0, 2)).toEqual(["answers", 0]);
});
