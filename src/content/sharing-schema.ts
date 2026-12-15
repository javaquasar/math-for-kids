import { z } from "zod";
import { answerCatalogSchema } from "./answers.ts";

const id = z.string().regex(/^[A-Za-z0-9]+(?:[.-][A-Za-z0-9]+)*$/);
const text = z.string().trim().min(1);
const revision = z.int().positive();
const record = { id, revision };
const arrangement = z.strictObject({ total: z.int(), plates: z.int(), each: z.int(), outside: z.int() });
const block = z.discriminatedUnion("kind", [
  z.strictObject({ id, kind: z.literal("text"), text }),
  z.strictObject({ id, kind: z.literal("figure"), useId: id }),
  z.strictObject({
    id, kind: z.literal("choices"),
    choices: z.array(z.strictObject({ id, label: text })).length(2),
  }),
]);
const section = z.strictObject({
  caseId: id, phase: z.enum(["study", "guided", "prompt", "clue", "explanation"]),
  blocks: z.array(block).nonempty(),
});
const edition = z.strictObject({
  ownerKind: z.enum(["lesson", "card"]), ownerId: id, ownerRevision: revision,
  stepId: id, locale: z.enum(["en", "uk", "ru"]), status: z.literal("reviewed"),
  sections: z.array(section).nonempty(),
});
const figure = z.strictObject({
  id, blockId: id, role: z.literal("meaningful"), required: z.literal(true),
  assetId: id, assetRevision: revision, description: text,
});
const asset = z.strictObject({
  ...record, relativePath: z.string().regex(/^media\/[A-Za-z0-9-]+\.svg$/),
  width: revision, height: revision,
  provenance: z.strictObject({ kind: z.literal("original"), source: text }),
  languageDependency: z.literal("neutral"), arrangement,
});

// Deliberately narrow publication boundary for the first Sharing walkthrough.
export const sharingSchema = z.strictObject({
  schemaVersion: z.literal(1), releaseId: id,
  guide: z.strictObject({
    locale: z.literal("en"), revision, stoppingReason: text, goal: text, prerequisite: text, question: text, ruleTitle: text, review: text,
  }),
  topic: z.strictObject({ ...record, conceptIds: z.array(id), lessonIds: z.array(id) }),
  concepts: z.array(z.strictObject({ ...record, prerequisiteIds: z.array(id), ruleIds: z.array(id) })),
  rule: z.strictObject({ ...record, conceptId: id, locale: z.literal("en"), statement: text, condition: text }),
  skill: z.strictObject({
    id: z.literal("division.explain-bound"), conceptId: id,
    outcome: z.literal("explanation"), scope: z.literal("mathematics"),
  }),
  lesson: z.strictObject({
    ...record, conceptIds: z.array(id), steps: z.array(z.strictObject({
      stepId: id, ruleId: id, study: id, cardId: id, guided: id,
    })).length(1),
  }),
  card: z.strictObject({
    ...record, type: z.literal("common-mistake"), conceptId: id, lessonId: id,
    stepId: id, checkId: id, caseIds: z.array(id), ruleIds: z.array(id), termIds: z.array(id).max(0),
  }),
  catalog: answerCatalogSchema,
  editions: z.array(edition).length(2), figures: z.array(figure), assets: z.array(asset),
});

export type Sharing = z.infer<typeof sharingSchema>;
export type Section = z.infer<typeof section>;
export type Asset = z.infer<typeof asset>;
