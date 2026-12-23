import { z } from "zod";

const text = z.string().trim().min(1);
const small = z.int().min(1).max(5);
const columns = z.int().min(1).max(6);
const scene = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("sharing"), plates: small, each: z.int().min(0).max(5), outside: z.int().min(0).max(16) }),
  z.strictObject({ kind: z.literal("array"), rows: small, columns, spare: z.int().min(0).max(5), side: z.literal(true).optional() }),
  z.strictObject({ kind: z.literal("frame"), rows: small, columns, supply: z.int().positive().max(30) }),
  z.strictObject({ kind: z.literal("digits"), numeral: z.string().regex(/^[1-9][0-9]{2}$/), sum: z.int().nonnegative().optional() }),
  z.strictObject({ kind: z.literal("fact"), left: z.int().positive(), right: z.int().positive(), product: z.int().positive() }),
]);
const answer = z.union([
  text, z.int().nonnegative(), z.array(text).nonempty(), z.tuple([small, columns]),
  z.strictObject({ product: z.int().positive(), optionId: z.enum(["yes", "no"]) }),
]);
const method = z.enum(["choice", "number", "term", "pair", "combined"]);
const example = z.strictObject({
  id: z.enum(["A", "B"]), equivalenceId: text, question: text,
  scenes: z.array(scene).min(1).max(2), choices: z.array(z.strictObject({ id: text, label: text })),
  clue: text, reason: text, answer,
});
const reviewExample = example.extend({ id: z.enum(["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P"]) });
const lesson = z.strictObject({
  id: text, title: text, step: text, caption: text, example: text, scenes: z.array(scene).nonempty(),
  terms: z.array(z.strictObject({ name: text, meaning: text })),
  rules: z.array(z.strictObject({ id: text, text })),
});
const card = z.strictObject({
  id: text, revision: z.int().positive().optional(), lesson: text, pattern: text, skill: text, label: text, method,
  links: z.array(text).nonempty(), cases: z.array(example),
});

export const inventorySchema = z.strictObject({
  releaseId: z.enum(["practice-en-v2", "practice-uk-v2", "practice-ru-v2"]), revision: z.literal(1), locale: z.enum(["en", "uk", "ru"]),
  lessons: z.array(lesson).length(3),
  cards: z.array(card).length(15),
});

export const reviewInventorySchema = inventorySchema.extend({
  cards: z.array(card.extend({ cases: z.array(reviewExample) })).length(15),
});

export type Scene = z.infer<typeof scene>;
// Resolved frames are only produced by the Math Engine for explanations.
export type FrameResult = { kind: "frame-result"; rows: number; columns: number; filled: number; missing: number; spare: number };
export type FigureScene = Scene | FrameResult;
export type Answer = z.infer<typeof answer>;
export type Example = z.infer<typeof reviewExample>;
export type Method = z.infer<typeof method>;
export type Notes = Pick<z.infer<typeof lesson>, "terms" | "rules" | "example" | "scenes">;
export type Prompt = Pick<Example, "question" | "choices" | "scenes">;
export type Solution = Pick<Example, "reason" | "answer"> & {
  scenes: FigureScene[];
  equation?: string;
  skillId: string;
  checkId: string;
  scope: "language" | "mathematics";
};
