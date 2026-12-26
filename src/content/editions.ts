import { puzzlesPath } from "../puzzles-route.ts";
import { terminologyPath } from "../terminology-route.ts";
import { libraryPath } from "../library-route.ts";
import { libraryEdition, readLibrary } from "./library-publication.ts";
import { progressRoutes } from "../progress-routes.ts";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { publication, type Locale, type Workbook, type Solution } from "./publication.ts";
import { inventorySchema, type reviewInventorySchema } from "./inventory-schema.ts";
import { projectInventory } from "./inventory.ts";
import { recallTerms, referenceGuidePaths, ruleTitles, termIds, type ReferenceItem } from "../reference-index.ts";
import type { Resource } from "./read-step.ts";

import { problemRoutes, publishProblems } from "./problem-publication.ts";
import { withReviewCases } from "./review-cases.ts";
import { appendSharingReview } from "./sharing-review.ts";

const digest = (source: string) => createHash("sha256").update(source).digest("hex");
const line = z.string().trim().min(1);
const dictionary = z.record(z.string(), line);
const caseText = z.strictObject({
  question: line, choices: dictionary, clue: line, reason: line, before: line, after: line,
});
const translation = z.strictObject({
  id: z.literal("C04"), revision: z.literal(1), locale: z.enum(["uk", "ru"]),
  guide: z.strictObject({ goal: line, prerequisite: line, question: line, ruleTitle: line, review: line }),
  stoppingReason: line,
  study: z.strictObject({ intro: line, reason: line, description: line, condition: line }),
  A: caseText, B: caseText,
});
type Inventory = z.infer<typeof reviewInventorySchema>;
export type Edition = { locale: Locale; workbook: Workbook; messages: Record<string, string>; reference: Resource; problems: Resource; library?: Resource };

function same(left: unknown, right: unknown, label: string) {
  if (JSON.stringify(left) !== JSON.stringify(right)) throw new Error("Unmatched " + label);
}

// Reviewed languages may change wording and local recall forms, but no other answer or given.
export function checkInventory(base: Inventory, data: Inventory, locale: Locale) {
  same([data.releaseId, data.locale], ["practice-" + locale + "-v2", locale], "edition");
  for (const [i, lesson] of data.lessons.entries()) {
    const identity = (item: typeof lesson) =>
      [item.id, item.step, item.terms.length, item.rules.map(r => r.id), item.scenes];
    same(identity(lesson), identity(base.lessons[i]), "lesson");
  }
  for (const [i, card] of data.cards.entries()) {
    const identity = ({ id, revision, method, skill, pattern, links, lesson, cases }: typeof card) =>
      [id, revision, method, skill, pattern, links, lesson, cases.map(c =>
        [c.id, c.equivalenceId, c.scenes, c.choices.map(o => o.id), method === "term" ? null : c.answer])];
    same(identity(card), identity(base.cards[i]), "card " + card.id);
    for (const item of card.cases) {
      if (new Set(item.choices.map(o => o.label)).size !== item.choices.length) throw new Error("Duplicate choice");
      if (card.method !== "term") continue;
      const terms = data.lessons.flatMap(l => l.terms);
      const word = terms[termIds.flat().indexOf(recallTerms[card.id])].name.toLocaleLowerCase(locale);
      const cue = [card.label, item.question, item.clue].join(" ").toLocaleLowerCase(locale);
      const forms = z.array(line).nonempty().parse(item.answer);
      if (forms[0] !== word || new Set(forms).size !== forms.length ||
          forms.some(form => cue.includes(form) || form !== form.toLocaleLowerCase(locale))) {
        throw new Error("Invalid recall forms or disclosure in " + card.id);
      }
    }
  }
}

function copyFor<T extends object>(original: T, strings: Record<string, string>) {
  const keys = Object.keys(original).filter(key => !("card" in original && "mark" in original) || !["card", "supply", "rows", "columns", "place", "value"].includes(key));
  same(Object.keys(strings).sort(), keys.sort(), "message keys");
  for (const key of keys) {
    const slots = (text: string) => (text.match(/\{[^}]+\}/g) ?? []).sort();
    same(slots(strings[key]), slots(String(original[key as keyof T])), "message parameters for " + key);
  }
  return { ...original, ...strings };
}

export function editions(root = "content") {
  const source = publication(root);
  const bytes = (file: string) => readFileSync(join(root, file), "utf8").replaceAll("\r\n", "\n");
  const pins = z.strictObject({
    revision: z.literal(4), scope: z.literal("interactive-development"),
    reviewers: z.tuple([z.literal("math-architect"), z.literal("math-reviewer")]),
    files: z.record(z.string(), z.string().regex(/^[a-f0-9]{64}$/)),
  }).parse(JSON.parse(bytes("editions-review.json")));
  function reviewed(file: string) {
    const raw = bytes(file);
    if (digest(raw) !== pins.files[file]) throw new Error("Unreviewed edition file " + file);
    return JSON.parse(raw);
  }
  const base = inventorySchema.parse(JSON.parse(bytes("inventory.json")));
  const expandedBase = withReviewCases(base);
  const generatedMedia: Record<string, string> = {};
  const english = dictionary.parse(reviewed("interface-en.json"));
  const resources = {} as Record<Locale, Resource>;
  const routes = new Set([
    ...source.routes, "/reference", ...Object.values(referenceGuidePaths), ...problemRoutes, puzzlesPath, terminologyPath, ...progressRoutes,
  ]);
  const library = readLibrary(root);
  if (library) routes.add(libraryPath);
  function defer(path: string, value: unknown) {
    const body = JSON.stringify(value);
    source.steps[path] = body;
    return { path, sha256: digest(body) };
  }
  for (const locale of ["en", "uk", "ru"] as const) {
    const messages = copyFor(english, dictionary.parse(reviewed("interface-" + locale + ".json")));
    const data = locale === "en" ? base : inventorySchema.parse(reviewed("inventory-" + locale + ".json"));
    checkInventory(base, data, locale);
    const book: Workbook = structuredClone(source.workbook);
    const localized = (path: string, value: unknown) => locale === "en"
      ? defer(path, value) : defer(path.replace("steps/", "steps/" + locale + "-"), value);
    const expanded = locale === "en" ? expandedBase : withReviewCases(data);
    checkInventory(expandedBase, expanded, locale);
    book.inventory = projectInventory(expanded, localized);
    if (locale !== "en") {
      const copy = translation.parse(reviewed("sharing-" + locale + ".json"));
      same(copy.locale, locale, "Sharing locale");
      book.guide = { ...book.guide, ...copy.guide, locale };
      const { description, ...study } = copy.study;
      book.study = { ...book.study, ...study, rule: data.lessons[0].rules[1].text,
        picture: { ...book.study.picture, description } };
      for (const prompt of book.prompts) {
        const id = prompt.identity.caseId;
        if (id !== "A" && id !== "B") throw new Error("Unreviewed source sharing case " + id);
        const text = copy[id];
        same(Object.keys(text.choices).sort(), [...prompt.identity.optionIds].sort(), "C04 choices");
        prompt.identity.locale = locale;
        prompt.question = text.question;
        prompt.picture.description = text.before;
        prompt.choices = prompt.choices.map(c => ({ ...c, label: text.choices[c.id] }));
        const solution: Solution = JSON.parse(source.steps[prompt.solution.path]);
        solution.before.picture.description = text.before;
        solution.after.picture.description = text.after;
        solution.stoppingReason = copy.stoppingReason;
        solution.reason = text.reason;
        prompt.solution = localized(prompt.solution.path, solution);
        prompt.clue = localized(prompt.clue.path, text.clue);
      }
      const labs = z.strictObject({ division: dictionary,
        models: z.strictObject({ arrays: dictionary, digits: dictionary }) }).parse(reviewed("labs-" + locale + ".json"));
      book.division.locale = book.models.locale = locale;
      book.division.copy = copyFor(book.division.copy, labs.division);
      book.models.arrays = copyFor(book.models.arrays, labs.models.arrays);
      book.models.digits = copyFor(book.models.digits, labs.models.digits);
    }
    appendSharingReview(book, locale, source.steps, generatedMedia, defer);
    const entries: ReferenceItem[] = [];
    for (const [i, lesson] of data.lessons.entries()) {
      for (const [j, term] of lesson.terms.entries()) {
        const id = termIds[i][j];
        const card = data.cards.find(c => recallTerms[c.id] === id);
        const aliases = card ? z.array(line).parse(card.cases[0].answer).slice(1) : [];
        entries.push({ ...term, aliases, path: "/reference/term/" + id, kind: "term", topic: lesson.id });
      }
      for (const rule of lesson.rules) entries.push({ name: messages[ruleTitles[Number(rule.id.slice(1)) - 1]],
        meaning: rule.text, aliases: [], path: "/reference/rule/" + rule.id, kind: "rule", topic: lesson.id });
    }
    for (const item of entries) routes.add(item.path);
    const reference = defer("steps/reference-" + locale + ".json", entries);
    const problems = publishProblems(locale, book, source.steps, generatedMedia, defer);
    const bank = library ? defer("steps/library-" + locale + ".json", libraryEdition(library, locale)) : undefined;
    resources[locale] = defer("steps/edition-" + locale + ".json",
      { locale, workbook: book, messages, reference, problems, library: bank } satisfies Edition);
  }
  return { ...source, routes: [...routes], media: [...source.media, ...Object.keys(generatedMedia)], generatedMedia, resources };
}
