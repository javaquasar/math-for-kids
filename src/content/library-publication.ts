import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import type { Locale } from "./publication.ts";
import { libraryTopics, type LibraryEdition } from "./library.ts";

const libraryFile = "library.json";
const locales = ["en", "uk", "ru"] as const;
const problemCount = 118;
const expectedIds = new Set(Array.from({ length: problemCount }, (_, index) =>
  "M" + String(index + 1).padStart(3, "0")));
const requiredFigures = new Set([
  "M005", "M013", "M024", "M033", "M042", "M045", "M049", "M056",
  "M057", "M058", "M064", "M065", "M066", "M067", "M071", "M079",
  "M089", "M091", "M093", "M100", "M101", "M102", "M104", "M105",
  "M108", "M109", "M111", "M113", "M114", "M115", "M117", "M118",
]);

const teachingText = z.string().trim().min(1);
const localizedText = z.array(teachingText).min(3).max(4);
const figureSchema = z.strictObject({
  kind: z.enum(["grid", "diagram"]),
  rows: z.array(z.string()).min(1),
});
const caseSchema = z.strictObject({
  id: z.string().regex(/^M[0-9]{3}$/),
  topic: z.enum(libraryTopics),
  level: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  answer: z.union([z.number().int().min(0).max(Number.MAX_SAFE_INTEGER), z.boolean()]),
  figure: figureSchema.optional(),
  en: localizedText,
  uk: localizedText,
  ru: localizedText,
});
type LibraryCase = z.infer<typeof caseSchema>;

// Keep diagrams to text-safe digits, single-letter labels and drawing/math symbols.
const artCharacters = /^[\x20-\x40A-Z\x5B-\x60\x7B-\x7E°±·×÷•★☆\u2190-\u22FF\u2500-\u25FF\u27F0-\u27FF]*$/u;

function checkArt(id: string, { kind, rows }: z.infer<typeof figureSchema>) {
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

function validate(source: unknown): LibraryCase[] {
  const cases = z.array(caseSchema).length(problemCount).parse(source);
  const remaining = new Set(expectedIds);
  for (const item of cases) {
    const { id, figure } = item;
    if (!remaining.delete(id)) throw new Error(id + ": duplicate or unknown problem ID");
    if (figure) checkArt(id, figure);
    else if (requiredFigures.has(id)) throw new Error(id + ": required figure is missing");
    for (const locale of locales) {
      const blocks = item[locale];
      if (blocks.length !== (figure ? 4 : 3)) {
        throw new Error(id + "/" + locale + ": expected question, hint, solution and an alternative for any figure");
      }
      const wrongScript = blocks.some(block => locale === "en"
        ? !/[A-Za-z]/.test(block) || /\p{Script=Cyrillic}/u.test(block)
        : !/\p{Script=Cyrillic}/u.test(block));
      if (wrongScript) throw new Error(id + "/" + locale + ": expected localized teaching text");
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
    problems: cases.map(({ id, topic, level, answer, figure, [locale]: [question, hint, solution, alt] }) => ({
      id, topic, level, answer, question, hint, solution,
      ...(figure ? { figure: { ...figure, alt } } : {}),
    })),
  };
}
