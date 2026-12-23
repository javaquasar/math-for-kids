import { createHash } from "node:crypto";
import { cpSync, mkdtempDisposableSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { editions, type Edition } from "../../src/content/editions";
import type { inventorySchema, Prompt, Solution } from "../../src/content/inventory-schema";
import type { Locale, Solution as SharingSolution } from "../../src/content/publication";
import type { Resource } from "../../src/content/read-step";
import { recallTerms, type ReferenceItem } from "../../src/reference-index";

type Inventory = ReturnType<typeof inventorySchema.parse>;
const locales = ["en", "uk", "ru"] as const satisfies readonly Locale[];
const reviewFile = "editions-review.json";

function hash(bytes: string) {
  return createHash("sha256").update(bytes).digest("hex");
}

function readResource<T>(steps: Record<string, string>, { path, sha256 }: Resource): T {
  const contents = steps[path];
  if (contents === undefined) throw new Error("Missing test resource " + path);
  expect(hash(contents), path).toBe(sha256);
  return JSON.parse(contents);
}

function fixture() {
  const directory = mkdtempDisposableSync(join(tmpdir(), "workbook-editions-"));
  cpSync("content", directory.path, { recursive: true });
  return directory;
}

function readFile<T>(root: string, file: string): T {
  return JSON.parse(readFileSync(join(root, file), "utf8"));
}

function reviewEdit(root: string, file: string, value: unknown) {
  const bytes = JSON.stringify(value);
  const review = readFile<{ files: Record<string, string> }>(root, reviewFile);
  review.files[file] = hash(bytes);
  writeFileSync(join(root, file), bytes, "utf8");
  writeFileSync(join(root, reviewFile), JSON.stringify(review), "utf8");
}

function getCase(inventory: Inventory, id: string, index = 0) {
  const item = inventory.cards.find(card => card.id === id)?.cases[index];
  if (!item) throw new Error("Missing test case " + id);
  return item;
}

test("publishes 45 locale-bound variants over the same card revisions, cases and givens", () => {
  const { resources, steps, routes } = editions();
  expect(Object.keys(resources).sort()).toEqual([...locales].sort());
  const base = readResource<Edition>(steps, resources.en);
  expect(base.workbook.inventory.cards).toHaveLength(15);
  expect(locales.flatMap(locale => readResource<Edition>(steps, resources[locale]).workbook.inventory.cards)).toHaveLength(45);

  for (const locale of locales) {
    const edition = readResource<Edition>(steps, resources[locale]);
    expect(edition.locale).toBe(locale);
    expect(edition.workbook.inventory.lessons.map(({ path }) => path)).toEqual(base.workbook.inventory.lessons.map(({ path }) => path));
    const references = readResource<ReferenceItem[]>(steps, edition.reference);
    expect(references.filter(({ kind }) => kind === "term")).toHaveLength(10);
    expect(references.filter(({ kind }) => kind === "rule")).toHaveLength(5);
    expect(references.every(({ path }) => routes.includes(path))).toBe(true);

    for (const [index, card] of edition.workbook.inventory.cards.entries()) {
      const source = base.workbook.inventory.cards[index];
      expect(card).toMatchObject({ id: source.id, path: source.path, lesson: source.lesson, locale, revision: card.id === "C11" ? 3 : ["C01", "C05", "C07", "C09", "C10", "C13", "C15"].includes(card.id) ? 2 : 1 });
      const extra = card.id === "C10" ? "GHI" : card.id === "C13" ? "GHIJ" : "";
      expect(card.cases.map(item => item.caseId)).toEqual(card.id === "C04" ? [] : [..."ABCDEF" + extra + "KLMNOP"]);
      if (locale !== "en") expect(card.label).not.toBe(source.label);
      for (const [position, item] of card.cases.entries()) {
        const english = source.cases[position];
        expect(item.equivalenceId).toBe(english.equivalenceId);
        const prompt = readResource<Prompt>(steps, item.prompt);
        const original = readResource<Prompt>(steps, english.prompt);
        expect(prompt.scenes).toEqual(original.scenes);
        expect(prompt.choices.map(({ id }) => id)).toEqual(original.choices.map(({ id }) => id));
        if (locale !== "en") expect(item.prompt.path).toContain(`steps/${locale}-`);
        const solution = readResource<Solution>(steps, item.solution);
        const originalSolution = readResource<Solution>(steps, english.solution);
        expect(solution).toMatchObject({
          checkId: originalSolution.checkId, skillId: originalSolution.skillId,
          scope: originalSolution.scope, scenes: originalSolution.scenes,
        });
        if (card.method === "term") {
          const term = references.find(({ path }) => path === "/reference/term/" + recallTerms[card.id]);
          const forms = solution.answer as string[];
          expect(forms[0]).toBe(term?.name.toLocaleLowerCase(locale));
          expect(forms.slice(1)).toEqual(term?.aliases);
          const visible = [card.label, prompt.question, readResource<string>(steps, item.clue)].join(" ").toLocaleLowerCase(locale);
          for (const form of forms) expect(visible).not.toContain(form);
        } else {
          expect(solution.answer).toEqual(originalSolution.answer);
        }
      }
    }
  }
});

test("C04 preserves the ordered neutral SVGs, exact options and phase-local descriptions", () => {
  const { resources, steps, media } = editions();
  const english = readResource<Edition>(steps, resources.en);
  for (const locale of locales) {
    const edition = readResource<Edition>(steps, resources[locale]);
    const prompts = edition.workbook.prompts;
    expect(prompts.map(({ identity }) => identity.caseId)).toEqual([..."ABDEFGKLMNOP"]);
    for (const [index, prompt] of prompts.entries()) {
      const base = english.workbook.prompts[index];
      const code = prompt.identity.caseId.toLowerCase();
      const name = index < 2 ? code : "c04-" + code;
      // A finished arrangement reuses its picture instead of drawing one more round.
      const finished = ["K", "M", "P"].includes(prompt.identity.caseId);
      const expected = [`media/${name}.svg`, `media/${name}${finished ? "" : "-final"}.svg`];
      expect(prompt.identity).toEqual({ ...base.identity, locale });
      expect(prompt.choices.map(({ id }) => id)).toEqual(base.identity.optionIds);
      expect(prompt.picture.relativePath).toBe(expected[0]);
      expect(expected.every(path => media.includes(path))).toBe(true);
      expect(prompt).not.toHaveProperty("expectedOptionId");
      const answer = readResource<SharingSolution>(steps, prompt.solution);
      const original = readResource<SharingSolution>(steps, base.solution);
      expect([answer.before.picture.relativePath, answer.after.picture.relativePath]).toEqual(expected);
      expect([answer.before.values, answer.after.values, answer.expectedOptionId])
        .toEqual([original.before.values, original.after.values, original.expectedOptionId]);
      if (locale === "en") continue;
      expect(prompt.question).not.toBe(base.question);
      expect(prompt.picture.description).not.toBe(base.picture.description);
      expect(answer.before.picture.description).toBe(prompt.picture.description);
      expect(answer.after.picture.description).not.toBe(original.after.picture.description);
      expect(readResource<string>(steps, prompt.clue)).not.toBe(readResource<string>(steps, base.clue));
    }
  }
});

test("C10 and C12 keep localized counting marks separate from the checked answers", () => {
  const { resources, steps } = editions();
  const base = readResource<Edition>(steps, resources.en);
  for (const locale of locales) {
    const { workbook } = readResource<Edition>(steps, resources[locale]);
    if (locale !== "en") {
      expect(workbook.models.arrays.mark).not.toBe(base.workbook.models.arrays.mark);
      expect(workbook.models.digits.mark).not.toBe(base.workbook.models.digits.mark);
    }
    for (const id of ["C10", "C12"]) {
      const card = workbook.inventory.cards.find(card => card.id === id);
      if (!card) throw new Error("Missing " + id);
      for (const item of card.cases) {
        const prompt = readResource<Prompt>(steps, item.prompt);
        const solution = readResource<Solution>(steps, item.solution);
        expect(Object.keys(prompt).sort()).toEqual(["choices", "question", "scenes"]);
        expect(JSON.stringify(prompt.scenes)).not.toMatch(/"(sum|product|exact|missing|spare|answer)":/);
        expect(prompt.scenes[0].kind).toBe(id === "C10" ? "frame" : "digits");
        expect(solution.answer).toBeDefined();
        expect(Object.keys(item.solution).sort()).toEqual(["path", "sha256"]);
      }
    }
  }
});

test("rejects edited wording before review and accepts the same wording with a matching review", () => {
  using dir = fixture();
  const file = "inventory-uk.json";
  const edited = readFile<Inventory>(dir.path, file);
  const item = getCase(edited, "C03");
  item.question += " Полічи уважно.";
  writeFileSync(join(dir.path, file), JSON.stringify(edited), "utf8");
  expect(() => editions(dir.path)).toThrow(/Unreviewed edition file inventory-uk\.json/);
  reviewEdit(dir.path, file, edited);
  const { resources, steps } = editions(dir.path);
  const edition = readResource<Edition>(steps, resources.uk);
  const caseA = edition.workbook.inventory.cards.find(({ id }) => id === "C03")?.cases[0];
  if (!caseA) throw new Error("Missing C03/A");
  expect(readResource<Prompt>(steps, caseA.prompt).question).toBe(item.question);
});

test("rejects a reviewed interface message that is blank", () => {
  using dir = fixture();
  const file = "interface-ru.json";
  const messages = readFile<Record<string, string>>(dir.path, file);
  messages.card = "   ";
  reviewEdit(dir.path, file, messages);
  expect(() => editions(dir.path)).toThrow(/card/);
});

test("rejects a missing local edition instead of loading another edition", () => {
  using dir = fixture();
  unlinkSync(join(dir.path, "inventory-ru.json"));
  expect(() => editions(dir.path)).toThrow(/inventory-ru\.json/);
});

const invalid: [string, (data: Inventory) => void, RegExp][] = [
  ["locale identity", data => { data.locale = "ru"; }, /Unmatched edition/],
  ["missing answer", data => { Reflect.deleteProperty(getCase(data, "C05"), "answer"); }, /answer/],
  ["wrong numeric answer", data => { getCase(data, "C05").answer = 2; }, /Unmatched card C05/],
  ["missing scene", data => { getCase(data, "C10").scenes = []; }, /scenes/],
  ["changed scene", data => {
    getCase(data, "C10").scenes = [{ kind: "frame", rows: 4, columns: 6, supply: 19 }];
  }, /Unmatched card C10/],
  ["duplicate case identity", data => { getCase(data, "C06", 1).id = "A"; }, /Unmatched card C06/],
  ["duplicate card identity", data => { data.cards[1].id = data.cards[0].id; }, /Unmatched card C01/],
];

test.each(invalid)("rejects an edition with %s even with updated review bytes", (_, mutate, expected) => {
  using dir = fixture();
  const file = "inventory-uk.json";
  const fileContent = readFile<Inventory>(dir.path, file);
  mutate(fileContent);
  reviewEdit(dir.path, file, fileContent);
  expect(() => editions(dir.path)).toThrow(expected);
});
