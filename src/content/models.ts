import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { z } from "zod";

const line = z.string().trim().min(1);
const record = z.strictObject({
  id: z.literal("arrays-and-digits"), revision: z.literal(1), locale: z.literal("en"),
  arrays: z.strictObject({
    card: z.literal("C10"), supply: z.literal(18), rows: z.literal(3), columns: z.literal(6),
    turn: line, tryRows: line, frame: line, exact: line, spare: line, missing: line, same: line, mark: line,
  }),
  digits: z.strictObject({
    card: z.literal("C12"), value: z.literal(132), place: z.literal("tens"),
    first: line, next: line, tryThree: line, free: line, rule: line, same: line, mark: line,
  }),
});

export function loadModels(root: string) {
  const source = readFileSync(join(root, "models.json"), "utf8").replaceAll("\r\n", "\n");
  const lesson = record.parse(JSON.parse(source));
  const review = z.strictObject({
    id: z.literal("arrays-and-digits"), revision: z.literal(1), locale: z.literal("en"),
    scope: z.literal("interactive-development"), sha256: z.string().length(64),
    reviewers: z.tuple([z.literal("math-architect"), z.literal("math-reviewer")]),
  }).parse(JSON.parse(readFileSync(join(root, "models-review.json"), "utf8")));
  if (createHash("sha256").update(source).digest("hex") !== review.sha256) {
    throw new Error("models.json differs from its reviewed English edition");
  }
  return lesson;
}
