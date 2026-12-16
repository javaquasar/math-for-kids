import { z } from "zod";

const line = z.string().trim().min(1);
const locale = z.enum(["en", "uk", "ru"]);
const revision = z.literal(1);
const caseId = z.enum(["A", "B"]);
const problemId = z.enum(["P01", "P02", "P03"]);
const digest = z.string().regex(/^[a-f0-9]{64}$/);
const resource = z.strictObject({
  path: z.string().regex(/^steps\/[a-zA-Z0-9-]+\.json$/),
  sha256: digest,
});

const figure = z.strictObject({
  relativePath: z.string().regex(/^media\/[a-z0-9-]+\.svg$/),
  description: line,
  caption: line,
  width: z.int().positive(),
  height: z.int().positive(),
  sha256: digest,
  role: z.enum(["context", "supply", "groups", "arrangement", "tray", "solution", "rule"]),
  locale,
  owner: z.strictObject({
    kind: z.enum(["problem", "context"]),
    id: line,
    revision,
    caseId,
    step: z.enum(["read", "explain"]),
    phase: z.enum(["prompt", "solution"]),
  }),
  asset: z.strictObject({
    id: line,
    revision,
    locale: z.enum(["en", "uk", "ru", "neutral"]),
    provenance: z.literal("original-pilot"),
  }),
  position: z.int().nonnegative(),
  required: z.literal(true),
});

const block = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("text"), id: line, text: line }),
  z.strictObject({ kind: z.literal("figure"), id: line, figure }),
]);
export const problemPromptSchema = z.strictObject({ blocks: z.array(block).nonempty(), question: line });
export const problemHintsSchema = z.array(line).nonempty();
const expected = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("number"), count: z.int().nonnegative(), perPot: z.int().positive() }),
  z.strictObject({ kind: z.literal("combined"), capacity: z.int().positive(), fit: z.enum(["yes", "no"]) }),
  z.strictObject({ kind: z.literal("self-assessment") }),
]);
export const problemSolutionSchema = z.strictObject({
  reason: line, blocks: z.array(block).nonempty(), expected,
  equation: line.optional(), criteria: z.array(line).nonempty().optional(),
});

const problemCase = z.strictObject({
  caseId, equivalenceId: line, checkId: line, prompt: resource, hints: resource, solution: resource,
});
const problemSummary = z.strictObject({
  id: problemId,
  revision,
  path: z.string().regex(/^\/problems\/P0[123]$/),
  title: line,
  description: line,
  topic: z.enum(["sharing", "arrays"]),
  skillId: line,
  cardId: z.enum(["C04", "C05", "C10"]),
  method: z.enum(["number", "self-assessment", "combined"]),
  challenge: z.boolean(),
  rulePath: z.enum(["/reference/rule/R2", "/reference/rule/R4"]),
  searchText: line,
  hasPictures: z.boolean(),
  cases: z.tuple([problemCase, problemCase]),
});
export const problemCatalogueSchema = z.strictObject({
  locale,
  collection: z.strictObject({
    id: z.literal("garden-club"),
    revision,
    title: line,
    intro: line,
    entries: z.array(z.strictObject({ id: line, problemId })).length(3),
  }),
  problems: z.array(problemSummary).length(3),
  rule: resource,
});

export type ProblemId = z.infer<typeof problemId>;
export type ProblemCatalogue = z.infer<typeof problemCatalogueSchema>;
export type ProblemSummary = z.infer<typeof problemSummary>;
export type ProblemCase = z.infer<typeof problemCase>;
export type ProblemPrompt = z.infer<typeof problemPromptSchema>;
export type ProblemBlock = z.infer<typeof block>;
export type ProblemFigure = z.infer<typeof figure>;
export type ProblemSolution = z.infer<typeof problemSolutionSchema>;
export type ProblemExpected = z.infer<typeof expected>;
