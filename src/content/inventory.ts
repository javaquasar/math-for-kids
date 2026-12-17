import { modelKeys } from "../learning/model-exposure.ts";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { z } from "zod";
import { solveExample, validateScene } from "../math/static.ts";
import { inventorySchema, type reviewInventorySchema, type Solution } from "./inventory-schema.ts";

// Fixed curriculum contract. Published labels and quantities may change independently.
const targets = [
  ["C01", "sharing", "Term", "division.recognize-remainder", "choice", ["Remainder"]],
  ["C02", "sharing", "Comparison", "division.distinguish-roles", "choice", ["Divisor", "Quotient"]],
  ["C03", "sharing", "Formula", "division.reconstruct-total", "number", ["Dividend", "R1"]],
  ["C04", "sharing", "Common mistake", "division.explain-bound", "choice", ["R2"]],
  ["C05", "sharing", "Method", "division.find-remainder", "number", ["R1", "R2"]],
  ["C06", "sharing", "Term recall", "vocabulary.remainder", "term", ["Remainder"]],
  ["C07", "arrays", "Rule", "exact-division.explain-zero", "choice", ["Divisible", "R3"]],
  ["C08", "arrays", "Term", "factors.recognize-pair", "pair", ["Factor pair", "R4"]],
  ["C09", "arrays", "Comparison", "factors.distinguish-multiple", "choice", ["Factor", "Multiple", "R4"]],
  ["C10", "arrays", "Method", "factors.verify-pair", "combined", ["R4"]],
  ["C11", "arrays", "Term recall", "vocabulary.factor", "term", ["Factor"]],
  ["C12", "digits", "Method", "digit-sum.compute", "number", ["Digit", "Digit sum"]],
  ["C13", "digits", "Rule", "multiple-of-three.explain-test", "choice", ["R5"]],
  ["C14", "digits", "Common mistake", "multiple-of-three.apply-test", "choice", ["R5"]],
  ["C15", "digits", "Term recall", "vocabulary.digit-sum", "term", ["Digit sum"]],
] as const;
const lessons = [
  ["sharing", "another-round", ["Dividend", "Divisor", "Quotient", "Remainder"], ["R1", "R2"]],
  ["arrays", "rows-and-tiles", ["Divisible", "Factor", "Factor pair", "Multiple"], ["R3", "R4"]],
  ["digits", "adding-digits", ["Digit", "Digit sum"], ["R5"]],
] as const;

function expectSame(actual: unknown, expected: unknown, where: string) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(where + ": expected " + JSON.stringify(expected) + ", found " + JSON.stringify(actual));
  }
}

// The explanations refer to these exact quantities and to both numbers in the comparison.
const studyFigures = [
  [{ kind: "sharing", plates: 3, each: 4, outside: 2 }],
  [{ kind: "array", rows: 4, columns: 3, spare: 0 }],
  [{ kind: "digits", numeral: "105", sum: 6 }, { kind: "digits", numeral: "115", sum: 7 }],
];

export function validateInventory(value: unknown) {
  const data = inventorySchema.parse(value);
  expectSame([data.locale, data.releaseId], ["en", "practice-en-v2"], "English inventory");
  for (const [i, lesson] of data.lessons.entries()) {
    expectSame([lesson.id, lesson.step, lesson.terms.map(t => t.name), lesson.rules.map(r => r.id)],
      lessons[i], "Terms and rules for " + lesson.id);
    expectSame(lesson.scenes, studyFigures[i], lesson.id + " study figures");
    lesson.scenes.forEach(validateScene);
  }

  for (const [i, card] of data.cards.entries()) {
    const { id, lesson, pattern, skill, method, links, cases } = card;
    expectSame([id, lesson, pattern, skill, method, links], targets[i], "Card binding " + targets[i][0]);
    const revision = id === "C11" ? 3 : ["C01", "C05", "C07", "C09", "C10", "C13", "C15"].includes(id) ? 2 : 1;
    expectSame(card.revision ?? data.revision, revision, id + " activity revision");
    // The pinned Sharing release owns C04, including the two ordered SVG uses.
    expectSame(cases.map(item => item.id), id === "C04" ? [] : ["A", "B"], id + " cases");
    if (cases.length && JSON.stringify(cases[0].scenes) === JSON.stringify(cases[1].scenes)) {
      throw new Error(id + ": fresh case repeats its picture");
    }
    for (const item of cases) {
      const where = id + "@" + (card.revision ?? data.revision) + "/" + data.locale + "/" + item.id;
      expectSame(item.equivalenceId, id + "-" + item.id, where + " equivalence");
      const ids = item.choices.map(option => option.id);
      if (new Set(ids).size !== ids.length || new Set(item.choices.map(c => c.label)).size !== ids.length) {
        throw new Error(where + ": duplicate choice");
      }
      if (method === "choice") {
        if (typeof item.answer !== "string" || ids.length < 2 || !ids.includes(item.answer)) {
          throw new Error(where + ": missing choice or unknown answer");
        }
        if (id === "C01") expectSame(ids.sort(), ["loose", "plates"], where + " regions");
      } else {
        expectSame(ids, method === "combined" ? ["yes", "no"] : [], where + " options");
      }
      if (method === "term") {
        const name = links[0].toLowerCase();
        const forms = id === "C15" ? [name, "sum of digits", "sum of the digits"] : [name];
        expectSame(item.answer, forms, where + " reviewed English forms");
        const visible = [card.label, item.question, item.clue].join(" ").toLowerCase();
        if (forms.some(form => visible.includes(form))) throw new Error(where + ": cue discloses the term");
      }
      try {
        solveExample(id, item);
      } catch (error) {
        throw new Error(where + ": " + (error as Error).message, { cause: error });
      }
    }
  }
  return data;
}

type Defer = (path: string, value: unknown) => { path: string; sha256: string };
export function publishInventory(root: string, defer: Defer) {
  const manifest = z.strictObject({
    releaseId: z.literal("practice-en-v2"), locale: z.literal("en"), scope: z.literal("interactive-development"),
    sha256: z.string().regex(/^[0-9a-f]{64}$/),
    reviewers: z.tuple([z.literal("math-architect"), z.literal("math-reviewer")]),
  }).parse(JSON.parse(readFileSync(join(root, "inventory-review.json"), "utf8")));
  const source = readFileSync(join(root, "inventory.json"), "utf8").replaceAll("\r\n", "\n");
  const data = validateInventory(JSON.parse(source));
  if (createHash("sha256").update(source).digest("hex") !== manifest.sha256) {
    throw new Error("inventory.json differs from its reviewed English edition");
  }
  return projectInventory(data, defer);
}

export function projectInventory(data: z.infer<typeof reviewInventorySchema>, defer: Defer) {
  const lessons = data.lessons.map(({ id, title, caption, step, ...notes }) => ({
    id, title, caption, path: `/learn/${id}/${step}`, notes: defer(`steps/${id}-notes.json`, notes),
  }));
  const cards = data.cards.map(({ id, lesson, label, method, cases, skill, revision = data.revision }) => ({
    id, lesson, label, method, path: "/review/" + id, revision, locale: data.locale,
    cases: cases.map(item => {
      const prefix = "steps/" + id + "-" + item.id;
      const solution: Solution = {
        ...solveExample(id, item), answer: item.answer, reason: item.reason,
        skillId: skill, checkId: id + "-check", scope: ["C01", "C06", "C08", "C11", "C15"].includes(id)
          ? "language" : "mathematics",
      };
      return {
        caseId: item.id, equivalenceId: item.equivalenceId,
        // A completed exploration matches the original givens, never the typed answer.
        ...(lesson === "sharing" && id !== "C03" ? {} : { modelKeys: modelKeys(item.scenes) }),
        distribution: id === "C05" && item.scenes[0].kind === "sharing"
          ? item.scenes[0].outside + "/" + item.scenes[0].plates : undefined,
        prompt: defer(prefix + "-prompt.json", { question: item.question, scenes: item.scenes, choices: item.choices }),
        clue: defer(prefix + "-clue.json", item.clue),
        solution: defer(prefix + "-explanation.json", solution),
      };
    }),
  }));
  return { lessons, cards };
}
