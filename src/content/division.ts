import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { z } from "zod";

const line = z.string().trim().min(1);
const record = z.strictObject({
  id: z.literal("sharing-lab"), revision: z.literal(1), locale: z.literal("en"),
  step: z.literal("another-round"), card: z.literal("C05"),
  explore: z.strictObject({ total: z.literal(14), plates: z.literal(3) }),
  guided: z.strictObject({ total: z.literal(12), plates: z.literal(3), end: z.literal(16) }),
  copy: z.strictObject({
    title: line, predict: line, guided: line, edge: line,
    one: line, newPlate: line, full: line, reverse: line,
    fewer: line, empty: line, exact: line, reason: line,
    oneLeft: line, manual: line, unequal: line, round: line,
    complete: line, selected: line, working: line, counts: line,
    none: line, some: line, waiting: line, limits: line,
    guidedLimits: line,
  }),
});

export function loadDivision(root: string) {
  const source = readFileSync(join(root, "division.json"), "utf8").replaceAll("\r\n", "\n");
  const lesson = record.parse(JSON.parse(source));
  const review = z.strictObject({
    id: z.literal("sharing-lab"), revision: z.literal(1), locale: z.literal("en"),
    scope: z.literal("interactive-development"), sha256: z.string().length(64),
    reviewers: z.tuple([z.literal("math-architect"), z.literal("math-reviewer")]),
  }).parse(JSON.parse(readFileSync(join(root, "division-review.json"), "utf8")));
  if (createHash("sha256").update(source).digest("hex") !== review.sha256) {
    throw new Error("division.json differs from its reviewed English edition");
  }
  return lesson;
}
