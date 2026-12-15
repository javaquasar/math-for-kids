import { z } from "zod";

const id = z.string().regex(/^[A-Za-z0-9]+(?:[.-][A-Za-z0-9]+)*$/);
const revision = z.int().positive();
const locale = z.enum(["en", "ru", "uk"]);

const checkSchema = z.strictObject({
  id,
  activityId: id,
  activityRevision: revision,
  skillId: id,
  responseKind: z.enum(["choice", "term"]),
  answerSetId: id,
});

const answerSetSchema = z.strictObject({
  id,
  ownerKind: z.literal("card"),
  ownerId: id,
  ownerRevision: revision,
  checkId: id,
});

const caseSchema = z.strictObject({
  id,
  activityId: id,
  activityRevision: revision,
  equivalenceId: id,
  parameters: z.strictObject({
    total: z.number(),
    plates: z.number(),
    each: z.number(),
    outside: z.number(),
  }).optional(),
});

const variantSchema = z.strictObject({
  ownerKind: z.literal("card"),
  ownerId: id,
  ownerRevision: revision,
  locale,
  status: z.literal("reviewed"),
  options: z.array(z.strictObject({ caseId: id, ids: z.array(id).min(1) })),
});

const answerKeyFields = {
  id,
  answerSetId: id,
  caseId: id,
  locale,
};

const answerDefinitionSchema = z.discriminatedUnion("kind", [
  z.strictObject({ ...answerKeyFields, kind: z.literal("choice"), optionId: id }),
  z.strictObject({
    ...answerKeyFields,
    kind: z.literal("term"),
    forms: z.array(z.string().refine((form) => form.trim().length > 0, "Expected a nonblank reviewed form")).min(1),
  }),
]);

export const answerCatalogSchema = z.strictObject({
  checks: z.array(checkSchema),
  answerSets: z.array(answerSetSchema),
  answers: z.array(answerDefinitionSchema),
  cases: z.array(caseSchema),
  variants: z.array(variantSchema),
});

export type AnswerCatalog = z.infer<typeof answerCatalogSchema>;
export type AnswerDefinition = z.infer<typeof answerDefinitionSchema>;

type Check = AnswerCatalog["checks"][number];
type AnswerLookup = {
  activityId: string;
  activityRevision: number;
  checkId: string;
  caseId: string;
  locale: z.infer<typeof locale>;
};

function activityKey(activityId: string, activityRevision: number): string {
  return `${activityId}@${activityRevision}`;
}

function definitionKey(setId: string, caseId: string, language: AnswerLookup["locale"]): string {
  return `${setId}/${caseId}/${language}`;
}

function uniqueIndex<T>(records: T[], keyOf: (record: T) => string, label: string): Map<string, T> {
  const index = new Map<string, T>();
  for (const record of records) {
    const key = keyOf(record);
    if (index.has(key)) throw new Error(`Duplicate ${label} "${key}".`);
    index.set(key, record);
  }
  return index;
}

function indexCatalog(catalog: AnswerCatalog) {
  const checks = uniqueIndex(catalog.checks, (check) => activityKey(check.activityId, check.activityRevision), "check for card revision");
  const sets = uniqueIndex(catalog.answerSets, (set) => set.id, "answer set ID");
  uniqueIndex(catalog.answerSets, (set) => `${activityKey(set.ownerId, set.ownerRevision)}/${set.checkId}`, "answer set for card revision/check");
  const cases = uniqueIndex(catalog.cases, (entry) => `${activityKey(entry.activityId, entry.activityRevision)}/${entry.id}`, "case");
  const variants = uniqueIndex(catalog.variants, (variant) => `${activityKey(variant.ownerId, variant.ownerRevision)}/${variant.locale}`, "reviewed variant");
  const answers = uniqueIndex(catalog.answers, (answer) => definitionKey(answer.answerSetId, answer.caseId, answer.locale), "answer definition for set/case/locale");
  uniqueIndex(catalog.answers, (answer) => answer.id, "answer definition ID");
  return { checks, sets, cases, variants, answers };
}

type AnswerIndex = ReturnType<typeof indexCatalog>;

function resolveAnswerSet(
  index: AnswerIndex,
  check: Check,
  context = `Card "${activityKey(check.activityId, check.activityRevision)}" check "${check.id}"`,
) {
  const set = index.sets.get(check.answerSetId);
  if (!set) {
    throw new Error(`${context} references missing answer set "${check.answerSetId}".`);
  }
  if (set.ownerId !== check.activityId || set.ownerRevision !== check.activityRevision || set.checkId !== check.id) {
    const actualOwner = activityKey(set.ownerId, set.ownerRevision);
    throw new Error(`${context} references foreign or stale answer set "${set.id}" owned by "${actualOwner}" check "${set.checkId}".`);
  }
  return set;
}

function resolveIndexed(index: AnswerIndex, key: AnswerLookup): AnswerDefinition {
  const owner = activityKey(key.activityId, key.activityRevision);
  const context = `Card "${owner}" check "${key.checkId}" case "${key.caseId}" locale "${key.locale}"`;
  const check = index.checks.get(owner);
  if (!check || check.id !== key.checkId) throw new Error(`${context} has no matching check.`);

  const set = resolveAnswerSet(index, check, context);
  if (!index.cases.has(`${owner}/${key.caseId}`)) {
    throw new Error(`${context} has no matching case in this revision.`);
  }
  const variant = index.variants.get(`${owner}/${key.locale}`);
  if (!variant) throw new Error(`${context} has no matching reviewed variant.`);

  const answer = index.answers.get(definitionKey(set.id, key.caseId, key.locale));
  if (!answer) throw new Error(`${context} is missing an answer definition in set "${set.id}".`);
  if (answer.kind !== check.responseKind) {
    throw new Error(`${context} has answer kind "${answer.kind}" but the check expects "${check.responseKind}".`);
  }
  if (answer.kind === "term") {
    if (variant.options.length > 0) throw new Error(`${context} is a term check with unexpected choice options.`);
    if (new Set(answer.forms).size !== answer.forms.length) throw new Error(`${context} repeats a reviewed term form.`);
    return answer;
  }

  const options = variant.options.filter((entry) => entry.caseId === key.caseId);
  if (options.length !== 1) throw new Error(`${context} needs exactly one option list, found ${options.length}.`);
  const optionIds = options[0].ids;
  if (new Set(optionIds).size !== optionIds.length) throw new Error(`${context} has duplicate option IDs.`);
  if (!optionIds.includes(answer.optionId)) {
    throw new Error(`${context} references answer option "${answer.optionId}", which is absent from the prompt.`);
  }
  return answer;
}

export function resolveAnswer(catalog: AnswerCatalog, key: AnswerLookup): AnswerDefinition {
  return resolveIndexed(indexCatalog(catalog), key);
}

export function validateAnswers(catalog: AnswerCatalog): void {
  const index = indexCatalog(catalog);
  for (const check of catalog.checks) resolveAnswerSet(index, check);

  for (const set of catalog.answerSets) {
    const owner = activityKey(set.ownerId, set.ownerRevision);
    const check = index.checks.get(owner);
    if (!check || check.id !== set.checkId || check.answerSetId !== set.id) {
      throw new Error(`Answer set "${set.id}" is not linked by card "${owner}" check "${set.checkId}".`);
    }
  }

  const activityCases = new Map<string, string[]>();
  for (const entry of catalog.cases) {
    const owner = activityKey(entry.activityId, entry.activityRevision);
    if (!index.checks.has(owner)) throw new Error(`Case "${entry.id}" refers to card "${owner}" without a check.`);
    const caseIds = activityCases.get(owner) ?? [];
    caseIds.push(entry.id);
    activityCases.set(owner, caseIds);
  }

  for (const answer of catalog.answers) {
    const label = `Answer definition "${answer.id}" case "${answer.caseId}" locale "${answer.locale}"`;
    const set = index.sets.get(answer.answerSetId);
    if (!set) throw new Error(`${label} refers to missing answer set "${answer.answerSetId}".`);
    const owner = activityKey(set.ownerId, set.ownerRevision);
    if (!index.cases.has(`${owner}/${answer.caseId}`)) {
      throw new Error(`${label} refers to a foreign or missing case for card "${owner}".`);
    }
    if (!index.variants.has(`${owner}/${answer.locale}`)) {
      throw new Error(`${label} has no reviewed variant for card "${owner}" in that locale.`);
    }
  }

  const reviewedOwners = new Set<string>();
  for (const variant of catalog.variants) {
    const owner = activityKey(variant.ownerId, variant.ownerRevision);
    const context = `Card "${owner}" locale "${variant.locale}"`;
    const check = index.checks.get(owner);
    if (!check) throw new Error(`${context} has a reviewed variant without a check.`);
    reviewedOwners.add(owner);
    for (const { caseId } of variant.options) {
      if (!index.cases.has(`${owner}/${caseId}`)) {
        throw new Error(`${context} has an option list for foreign or missing case "${caseId}".`);
      }
    }
    for (const caseId of activityCases.get(owner) ?? []) {
      resolveIndexed(index, {
        activityId: variant.ownerId,
        activityRevision: variant.ownerRevision,
        checkId: check.id,
        caseId,
        locale: variant.locale,
      });
    }
  }

  for (const [owner, check] of index.checks) {
    if (!activityCases.has(owner)) throw new Error(`Card "${owner}" check "${check.id}" has no cases.`);
    if (!reviewedOwners.has(owner)) throw new Error(`Card "${owner}" check "${check.id}" has no reviewed variants.`);
  }
}
