import { expect, test } from "vitest";
import { editions, type Edition } from "../../src/content/editions";
import type { Solution } from "../../src/content/publication";
import { completeSharing } from "../../src/math/sharing";
import { publicationInventory } from "../../scripts/artifact.mjs";

test("packages six assessable cases for each pilot skill and locale", () => {
  const release = editions();
  const packaged = publicationInventory(release);
  const known = ["A", "B", "C", "D", "E", "F"];

  for (const resource of Object.values(release.resources)) {
    const { workbook }: Edition = JSON.parse(release.steps[resource.path]);
    for (const card of workbook.inventory.cards) {
      const cases = card.id === "C04" ? workbook.prompts.map(item => ({
        ...item.identity, clue: item.clue, solution: item.solution,
      })) : card.cases;
      expect(cases.map(item => item.caseId), card.id).toEqual(card.id === "C04" ? ["A", "B", "D", "E", "F", "G"] : known);
      expect(new Set(cases.map(item => item.equivalenceId)).size, card.id).toBe(6);
      for (const item of cases) {
        expect(packaged.stepEntries.has(item.clue.path)).toBe(true);
        expect(packaged.stepEntries.has(item.solution.path)).toBe(true);
      }
    }
  }
});

test("generated C04 figures correspond to the same canonical sharing values in all editions", () => {
  const release = editions();
  const packaged = publicationInventory(release);
  expect(Object.keys(release.generatedMedia).filter(path => path.startsWith("media/c04-"))).toHaveLength(8);
  expect(packaged.generatedMedia).toEqual(release.generatedMedia);
  for (const resource of Object.values(release.resources)) {
    const edition: Edition = JSON.parse(release.steps[resource.path]);
    for (const prompt of edition.workbook.prompts.slice(2)) {
      const solution: Solution = JSON.parse(release.steps[prompt.solution.path]);
      expect(solution.before.picture).toEqual(prompt.picture);
      expect(solution.after.values).toEqual(completeSharing(solution.before.values));
      expect(solution.after.values.each).toBe(solution.before.values.each + 1);
      expect(solution.after.values.outside).toBeLessThan(solution.after.values.plates);

      for (const { picture, values } of [solution.before, solution.after]) {
        const image = release.generatedMedia[picture.relativePath];
        expect(packaged.mediaEntries.has(picture.relativePath)).toBe(true);
        expect(image.match(/data-plate=""/g)).toHaveLength(values.plates);
        expect(image.match(/<use href="#orange"/g)).toHaveLength(values.total);
        const loose = image.split('data-loose=""')[1];
        expect(loose.match(/<use href="#orange"/g) ?? []).toHaveLength(values.outside);
        expect(image).not.toContain("<text");
      }
    }
  }
});


test("localized variable counts use grammatical wording and retain the working C05 C question", () => {
  const { resources, steps } = editions();
  function question(locale: keyof typeof resources, id: string, index: number) {
    const { workbook }: Edition = JSON.parse(steps[resources[locale].path]);
    if (id === "C04") return workbook.prompts[index].question;
    const card = workbook.inventory.cards.find(card => card.id === id);
    if (!card) throw new Error("Missing " + id);
    return JSON.parse(steps[card.cases[index].prompt.path]).question as string;
  }
  expect(question("en", "C05", 2)).toBe("Share 14 oranges equally among 4 plates. How many are left?");
  expect(question("uk", "C05", 5)).toContain("Апельсинів — 16, тарілок — 5.");
  expect(question("ru", "C05", 5)).toContain("Апельсинов — 16, тарелок — 5.");
  expect(question("uk", "C10", 5)).toContain("Плиток — 24.");
  expect(question("ru", "C10", 5)).toContain("Плиток — 24.");
  expect(question("uk", "C04", 5)).toContain("Усього апельсинів — 21.");
  expect(question("ru", "C04", 5)).toContain("Всего апельсинов — 21.");

  for (const locale of ["uk", "ru"] as const) {
    const { workbook }: Edition = JSON.parse(steps[resources[locale].path]);
    const card = workbook.inventory.cards.find(card => card.id === "C07");
    if (!card) throw new Error("Missing C07");
    for (const [index, columns] of [[3, 4], [5, 3]]) {
      const result = JSON.parse(steps[card.cases[index].solution.path]);
      expect(result.reason).toContain(locale === "uk"
        ? "Кількість плиток у повному ряду — " + columns
        : "Количество плиток в полном ряду — " + columns);
    }
  }
});
