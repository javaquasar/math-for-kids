import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import type { Locale } from "./publication.ts";
import { isLibraryArgumentWalkthrough, libraryTopics, type LibraryEdition, type LibraryVariants } from "./library.ts";
import { hasLibraryShapeExplanationClaims, localLibraryVariant } from "./library-variant-content.ts";
import { libraryShapeGuarantee, libraryVariantAnswer } from "../math/library-variants.ts";

const libraryFile = "library.json";
const locales = ["en", "uk", "ru"] as const;
const adaptedIds = Array.from({ length: 118 }, (_, index) => "M" + String(index + 1).padStart(3, "0"));
const expectedIds = new Set([...adaptedIds, "M119", "M120", "M121", "M122", "M123"]);
const requiredFigures = new Set([
  "M005", "M013", "M024", "M033", "M042", "M045", "M049", "M056",
  "M057", "M058", "M064", "M065", "M066", "M067", "M071", "M079",
  "M089", "M091", "M093", "M100", "M101", "M102", "M104", "M105",
  "M108", "M109", "M111", "M113", "M114", "M115", "M117", "M118",
  "M119", "M120", "M121", "M122", "M123",
]);

// The starter drawings use these grid layouts to identify distinct objects and choice groups.
const starterRows = new Map([
  ["M121", ["□ □ □", "1 2 3"]],
  ["M122", ["A B │ ○ △ □"]],
  ["M123", ["1 ● ●", "2 ● ●"]],
]);

const teachingText = z.string().trim().min(1);
const localizedText = z.array(teachingText).min(3).max(4);
const wholeNumber = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
// The existing hint supplies level 2. Author the reminder and specific clue here.
const extraHintText = z.tuple([teachingText, teachingText]);
const extraHintsSchema = z.strictObject({ en: extraHintText, uk: extraHintText, ru: extraHintText });
const mistakeFeedbackSchema = z.strictObject({
  value: wholeNumber,
  en: teachingText,
  uk: teachingText,
  ru: teachingText,
});
const firstStepOrder = new Map([
  ["M045", ["bounds", "carry"]],
  ["M081", ["group-together", "by-seven"]],
  ["M090", ["list-fives", "count-rounds"]],
]);
const firstStepMethod = z.strictObject({
  key: teachingText,
  title: teachingText,
  start: teachingText,
  why: teachingText,
  benefit: teachingText,
});
const firstStepPlan = z.strictObject({
  methods: z.tuple([firstStepMethod, firstStepMethod]),
  ownWhy: teachingText,
});
const firstStepsSchema = z.strictObject({ en: firstStepPlan, uk: firstStepPlan, ru: firstStepPlan });
const workedReasoningOrder = new Map([
  ["M022", ["count-ends", "pair-odd-counts", "finish-network"]],
  ["M045", ["bounds", "carry", "choose-digit"]],
  ["M075", ["group-stops", "subtract-stops", "finish-ticket"]],
  ["M081", ["set-aside", "common-step", "cross-boundary"]],
  ["M090", ["first-fives", "repeat-fives", "combine-fives"]],
  ["M118", ["compare-draws", "list-once", "finish-chance"]],
]);
const workedStepSchema = z.strictObject({
  key: teachingText,
  prompt: teachingText,
  explanation: teachingText,
});
const workedPlanSchema = z.strictObject({
  steps: z.tuple([workedStepSchema, workedStepSchema]),
  final: z.strictObject({ key: teachingText, prompt: teachingText, bridge: teachingText.optional() }),
});
const workedReasoningSchema = z.strictObject({ en: workedPlanSchema, uk: workedPlanSchema, ru: workedPlanSchema });
const variantKinds = new Map([
  ["M045", "digit-product"], ["M068", "shape-guarantee"], ["M081", "equal-groups"], ["M090", "successive-divisions"],
]);
const shapeVariants = [{ shapes: 4, target: 3 }, { shapes: 5, target: 2 }] as const;
const groupSize = z.number().int().min(2).max(12);
const variantGivensSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("digit-product"), by: z.number().int().min(2).max(9) }),
  z.strictObject({
    kind: z.literal("shape-guarantee"), shapes: z.union([z.literal(4), z.literal(5)]),
    target: z.union([z.literal(2), z.literal(3)]), available: z.literal(3),
  }),
  z.strictObject({
    kind: z.literal("equal-groups"),
    above: z.number().int().min(10).max(500),
    sizes: z.tuple([groupSize, groupSize, groupSize]),
    outside: z.number().int().min(1).max(11),
  }),
  z.strictObject({
    kind: z.literal("successive-divisions"),
    through: z.number().int().min(5).max(150),
    by: z.union([z.literal(3), z.literal(5)]),
  }),
]);
const variantExplanation = z.tuple([teachingText, teachingText, teachingText]);
const variantSchema = z.strictObject({
  key: z.string().regex(/^M[0-9]{3}-v[12]$/),
  givens: variantGivensSchema,
  answer: wholeNumber,
  explanations: z.strictObject({ en: variantExplanation, uk: variantExplanation, ru: variantExplanation }),
});
const figureSchema = z.strictObject({
  kind: z.enum(["grid", "diagram"]),
  rows: z.array(z.string()).min(1),
});
const caseSchema = z.strictObject({
  id: z.string().regex(/^M[0-9]{3}$/),
  topic: z.enum(libraryTopics),
  level: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  answer: z.union([wholeNumber, z.boolean()]),
  figure: figureSchema.optional(),
  extraHints: extraHintsSchema.optional(),
  mistakeFeedback: mistakeFeedbackSchema.optional(),
  workedReasoning: workedReasoningSchema.optional(),
  variants: z.tuple([variantSchema, variantSchema]).optional(),
  firstSteps: firstStepsSchema.optional(),
  en: localizedText,
  uk: localizedText,
  ru: localizedText,
});
type LibraryCase = z.infer<typeof caseSchema>;

// Keep diagrams to text-safe digits, single-letter labels and drawing/math symbols.
const artCharacters = /^[\x20-\x40A-Z\x5B-\x60\x7B-\x7E°±·×÷•★☆\u2190-\u22FF\u2500-\u25FF\u27F0-\u27FF]*$/u;

function checkArt(id: string, { kind, rows }: z.infer<typeof figureSchema>) {
  const starter = starterRows.get(id);
  if (starter && (kind !== "grid" || rows.length !== starter.length || rows.some((row, index) => row !== starter[index]))) {
    throw new Error(id + ": expected the starter figure grid");
  }
  if (!rows.some(row => row.trim()) || rows.some(row =>
    !artCharacters.test(row) || /[A-Z]{2,}|\p{Emoji_Presentation}/u.test(row))) {
    throw new Error(id + ": expected figure symbols and single-letter labels");
  }
  if (kind === "diagram") {
    if (rows.some(row => [...row].length > 23)) throw new Error(id + ": diagram line exceeds 23 characters");
    return;
  }
  const width = rows[0].split(" ").length;
  if (width > 10 || rows.some(row => {
    const cells = row.split(" ");
    return cells.length !== width || cells.some(cell => !cell.length || [...cell].length > 3);
  })) throw new Error(id + ": expected rectangular grid rows of at most 10 single-space separated cells");
}

function checkShapeExplanation(key: string, locale: Locale, givens: Extract<z.infer<typeof variantGivensSchema>, { kind: "shape-guarantee" }>,
  steps: z.infer<typeof variantExplanation>) {
  const { perShape, avoiding, minimum } = libraryShapeGuarantee(givens);
  const expectedNumbers = [
    [perShape, givens.shapes, perShape, avoiding],
    [givens.target, perShape, avoiding, 1, minimum],
    [minimum],
  ];
  if (!steps[0].includes(givens.shapes + " × " + perShape + " = " + avoiding) ||
    !steps[1].includes(avoiding + " + 1 = " + minimum) ||
    !hasLibraryShapeExplanationClaims(steps, locale, givens.target, perShape) ||
    steps.some((step, index) => step.match(/\d+/g)?.join(",") !== expectedNumbers[index].join(","))) {
    throw new Error(key + "/" + locale + ": shape explanation must show the avoiding draw, forcing draw and minimum for these givens");
  }
}

function checkVariants({ id, answer, variants }: LibraryCase) {
  const expectedKind = variantKinds.get(id);
  if (!variants) {
    if (expectedKind) throw new Error(id + ": expected two related examples");
    return;
  }
  if (!expectedKind || typeof answer !== "number") throw new Error(id + ": unexpected related examples");

  const answers = new Set([answer]);
  for (const [index, example] of variants.entries()) {
    const { key, givens, answer: expectedAnswer } = example;
    if (key !== id + "-v" + (index + 1) || givens.kind !== expectedKind) {
      throw new Error(id + ": related examples must have the expected owner, order and kind");
    }
    if (givens.kind === "shape-guarantee" &&
      (givens.shapes !== shapeVariants[index].shapes || givens.target !== shapeVariants[index].target)) {
      throw new Error(key + ": expected the approved change to shapes or target");
    }
    if (libraryVariantAnswer(givens) !== expectedAnswer || answers.has(expectedAnswer)) {
      throw new Error(key + ": expected a unique answer different from the parent and sibling answers");
    }
    answers.add(expectedAnswer);
    for (const locale of locales) {
      if (givens.kind === "shape-guarantee") {
        checkShapeExplanation(key, locale, givens, example.explanations[locale]);
        continue;
      }
      const expectedSteps = example.explanations.en;
      if (example.explanations[locale].some((step, position) =>
        step.match(/\d+/g)?.join(",") !== expectedSteps[position].match(/\d+/g)?.join(","))) {
        throw new Error(key + "/" + locale + ": expected the same numbers in each localized calculation");
      }
    }
  }
}

function localVariants(variants: NonNullable<LibraryCase["variants"]>, locale: Locale): LibraryVariants {
  const [first, second] = variants;
  return [
    localLibraryVariant(first.key, 1, first.answer, first.givens, first.explanations[locale], locale),
    localLibraryVariant(second.key, 2, second.answer, second.givens, second.explanations[locale], locale),
  ];
}

function approvedCaseId(candidate: unknown) {
  if (typeof candidate !== "object" || candidate === null || !("id" in candidate)) return;
  const { id } = candidate;
  return typeof id === "string" && expectedIds.has(id) ? id : undefined;
}

function checkInventoryLength(source: unknown[]) {
  if (source.length === expectedIds.size) return;
  const seen = new Set<string>();
  const repeated = new Set<string>();
  for (const candidate of source) {
    const id = approvedCaseId(candidate);
    if (!id) continue;
    if (seen.has(id)) repeated.add(id);
    seen.add(id);
  }
  const missing = [...expectedIds].filter(id => !seen.has(id));
  const details = [
    missing.length ? "missing approved IDs " + missing.join(", ") : "",
    repeated.size ? "duplicate IDs " + [...repeated].join(", ") : "",
  ].filter(Boolean);
  throw new Error(["expected exactly " + expectedIds.size + " problem records, got " + source.length, ...details].join(". "));
}

function validate(source: unknown): LibraryCase[] {
  if (Array.isArray(source)) checkInventoryLength(source);
  const parsed = z.array(caseSchema).safeParse(source);
  if (!parsed.success) {
    const [issue] = parsed.error.issues;
    const [index, ...field] = issue.path;
    const id = approvedCaseId(Array.isArray(source) && typeof index === "number" ? source[index] : undefined);
    if (id && field.length) {
      throw new Error(id + ": " + field.join(".") + ": " + issue.message);
    }
    throw parsed.error;
  }
  const cases = parsed.data;
  const remaining = new Set(expectedIds);
  for (const item of cases) {
    const { id, answer, figure, extraHints, mistakeFeedback, workedReasoning, variants, firstSteps } = item;
    if (!remaining.delete(id)) throw new Error(id + ": duplicate or unknown problem ID");
    if (figure) {
      if (!requiredFigures.has(id)) throw new Error(id + ": unexpected figure");
      checkArt(id, figure);
    } else if (requiredFigures.has(id)) throw new Error(id + ": required figure is missing");
    if (mistakeFeedback && (typeof answer !== "number" || mistakeFeedback.value === answer)) {
      throw new Error(id + ": mistake feedback needs a numeric value different from the answer");
    }
    const order = workedReasoningOrder.get(id);
    if (order) {
      const choice = id === "M075";
      if (!workedReasoning || typeof answer !== (choice ? "boolean" : "number")) {
        throw new Error(id + ": expected worked reasoning on a " + (choice ? "yes/no" : "numeric") + " problem");
      }
      if (!isLibraryArgumentWalkthrough(id) && !extraHints) {
        throw new Error(id + ": extraHints: expected staged hints in en, uk and ru");
      }
    } else if (workedReasoning) throw new Error(id + ": unexpected worked reasoning");
    // Individual phrases can be shared across editions. A full copied edition is a separate error.
    if (item.uk.every((block, index) => block === item.ru[index])) {
      throw new Error(id + "/uk,ru: copied edition (question, hint, solution and any figure alternative)");
    }
    checkVariants(item);
    const methodOrder = firstStepOrder.get(id);
    if (methodOrder && !firstSteps) throw new Error(id + ": expected two first steps");
    if (!methodOrder && firstSteps) throw new Error(id + ": unexpected first-step choices");
    for (const locale of locales) {
      const blocks = item[locale];
      if (blocks.length !== (figure ? 4 : 3)) {
        throw new Error(id + "/" + locale + ": expected question, hint, solution and an alternative for any figure");
      }
      const extra = extraHints?.[locale];
      if (extra && new Set([blocks[1], ...extra]).size !== 3) {
        throw new Error(id + "/" + locale + ": expected three distinct hints");
      }
      const blockFields = ["question", "hint", "solution", "figure.alt"];
      const allText = new Map(blocks.map((text, index) => [blockFields[index], text]));
      extra?.forEach((text, index) => allText.set("extraHints." + index, text));
      if (mistakeFeedback) allText.set("mistakeFeedback", mistakeFeedback[locale]);
      variants?.forEach(example => example.explanations[locale].forEach((text, index) =>
        allText.set(example.key + ".solution." + index, text)));
      const choice = firstSteps?.[locale];
      if (choice && methodOrder) {
        const [first, second] = choice.methods;
        if (first.key !== methodOrder[0] || second.key !== methodOrder[1]) {
          throw new Error(id + "/" + locale + ": first-step choices do not match the problem and order");
        }
        const fields = ["title", "start", "why", "benefit"] as const;
        if (fields.some(field => first[field] === second[field]) || choice.methods.some(method => method.why === choice.ownWhy)) {
          throw new Error(id + "/" + locale + ": expected two distinct first steps and a separate question for the learner's own way");
        }
        choice.methods.forEach((method, index) => fields.forEach(field =>
          allText.set("firstSteps.methods." + index + "." + field, method[field])));
        allText.set("firstSteps.ownWhy", choice.ownWhy);
      }
      const plan = workedReasoning?.[locale];
      if (plan && order) {
        const keys = [...plan.steps.map(step => step.key), plan.final.key];
        if (keys.some((key, index) => key !== order[index])) {
          throw new Error(id + "/" + locale + ": worked reasoning steps do not match the problem and order");
        }
        if (!!plan.final.bridge !== (id === "M045")) {
          throw new Error(id + "/" + locale + ": only the carry walkthrough needs a final bridge");
        }
        plan.steps.forEach((step, index) => {
          allText.set("workedReasoning.steps." + index + ".prompt", step.prompt);
          allText.set("workedReasoning.steps." + index + ".explanation", step.explanation);
        });
        allText.set("workedReasoning.final.prompt", plan.final.prompt);
        if (plan.final.bridge) allText.set("workedReasoning.final.bridge", plan.final.bridge);
      }
      const wrongScript = [...allText].find(([, block]) => locale === "en"
        ? !/[A-Za-z]/.test(block) || /\p{Script=Cyrillic}/u.test(block)
        : !/\p{Script=Cyrillic}/u.test(block));
      if (wrongScript) throw new Error(id + "/" + locale + ": expected localized teaching text in " + wrongScript[0]);
    }
  }
  return cases.sort((first, second) => first.id.localeCompare(second.id, "en"));
}

export function readLibrary(root: string) {
  const match = readdirSync(root).find(file => file.toLowerCase() === libraryFile);
  if (!match) return undefined;
  const path = join(root, match);
  const stat = lstatSync(path);
  if (match !== libraryFile || !stat.isFile() || stat.nlink !== 1) {
    throw new Error("Expected an ordinary content file named " + libraryFile);
  }
  try {
    return validate(JSON.parse(readFileSync(path, "utf8")));
  } catch (error) {
    throw new Error(libraryFile + ": " + (error instanceof Error ? error.message : String(error)), { cause: error });
  }
}

export function libraryEdition(cases: LibraryCase[], locale: Locale): LibraryEdition {
  return {
    locale,
    problems: cases.map(item => {
      const { id, topic, level, answer, figure, extraHints, mistakeFeedback, workedReasoning, variants, firstSteps } = item;
      const [question, hint, solution, alt] = item[locale];
      const extra = extraHints?.[locale];
      return {
        id, topic, level, answer, question, hint, solution,
        ...(figure ? { figure: { ...figure, alt } } : {}),
        ...(extra ? { hints: [extra[0], hint, extra[1]] } : {}),
        ...(mistakeFeedback ? { mistakeFeedback: { value: mistakeFeedback.value, text: mistakeFeedback[locale] } } : {}),
        ...(workedReasoning ? { workedReasoning: workedReasoning[locale] } : {}),
        ...(variants ? { variants: localVariants(variants, locale) } : {}),
        ...(firstSteps ? { firstSteps: firstSteps[locale] } : {}),
      };
    }),
  };
}
