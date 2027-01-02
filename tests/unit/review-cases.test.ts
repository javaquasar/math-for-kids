import { expect, test } from "vitest";
import { buildQueue, emptyReview, recordExposure, studyClock } from "../../src/learning/review";
import { reviewCase } from "../../src/review-catalog";
import type { Prompt, Solution as PracticeSolution } from "../../src/content/inventory-schema";
import { editions, type Edition } from "../../src/content/editions";
import type { Solution } from "../../src/content/publication";
import { completeSharing } from "../../src/math/sharing";
import { publicationInventory } from "../../scripts/artifact.mjs";

test("packages the original cases and only the reviewed extensions in each locale", () => {
  const release = editions();
  const packaged = publicationInventory(release);
  const known: Record<string, string> = { C04: "ABDEFG", C10: "ABCDEFGHI", C13: "ABCDEFGHIJ" };

  for (const resource of Object.values(release.resources)) {
    const { workbook }: Edition = JSON.parse(release.steps[resource.path]);
    for (const card of workbook.inventory.cards) {
      const cases = card.id === "C04" ? workbook.prompts.map(item => ({
        ...item.identity, clue: item.clue, solution: item.solution,
      })) : card.cases;
      const expected = [...(known[card.id] ?? "ABCDEF")];
      expect(cases.map(item => item.caseId), card.id).toEqual(expected);
      expect(new Set(cases.map(item => item.equivalenceId)).size, card.id).toBe(expected.length);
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

test("direct and queued choices avoid fixed positions and perfect alternation", () => {
  const { resources, steps } = editions();
  const clock = studyClock("2026-12-17T10:00:00Z", "Europe/Malta");
  for (const resource of Object.values(resources)) {
    const { workbook }: Edition = JSON.parse(steps[resource.path]);
    for (const card of workbook.inventory.cards.filter(c => ["C01", "C07", "C09"].includes(c.id))) {
      const cases = card.cases.map((_, i) => reviewCase(card, i, workbook));
      let state = emptyReview();
      const positions = [];
      const decisions = [];
      for (const caseId of ["A", "B", "D", "C", "E", "F"]) {
        const [next] = buildQueue(state, cases, { clock, locale: card.locale }).choices;
        expect(next.case.caseId, card.id).toBe(caseId);
        const item = card.cases.find(c => c.caseId === caseId)!;
        const prompt: Prompt = JSON.parse(steps[item.prompt.path]);
        const { answer }: PracticeSolution = JSON.parse(steps[item.solution.path]);
        const key = typeof answer === "object" && "optionId" in answer ? answer.optionId : answer;
        decisions.push(key);
        positions.push(prompt.choices.findIndex(option => option.id === key) + 1);
        state = recordExposure(state, { case: next.case, clock, helped: false, exposed: true });
      }
      switch (card.id) {
        case "C01":
          expect(positions, card.id).toEqual([2, 1, 1, 2, 2, 1]);
          break;
        case "C07":
          expect(positions, card.id).toEqual([1, 2, 1, 1, 2, 2]);
          expect(decisions, card.id).toEqual(["yes", "no", "no", "yes", "yes", "no"]);
          break;
        case "C09":
          expect(positions, card.id).toEqual([1, 2, 1, 1, 2, 2]);
          expect(decisions, card.id).toEqual(["p", "q", "q", "p", "p", "q"]);
          break;
      }
    }
  }
});


test("ordered queues offer the complete contrast cases across the three editions", () => {
  const { resources, steps } = editions();
  const clock = studyClock("2026-12-17T10:00:00Z", "Europe/Malta");
  for (const resource of Object.values(resources)) {
    const { workbook }: Edition = JSON.parse(steps[resource.path]);
    for (const [id, order] of [["C10", "ABGDCEFHI"], ["C13", "AGHBCDEFIJ"], ["C14", "ABDCEF"]]) {
      const card = workbook.inventory.cards.find(item => item.id === id)!;
      const choices = card.cases.map((_, index) => reviewCase(card, index, workbook));
      let state = emptyReview();
      for (const caseId of order) {
        const [next] = buildQueue(state, choices, { clock, locale: card.locale }).choices;
        expect(next.case.caseId, id).toBe(caseId);
        state = recordExposure(state, { case: next.case, clock, exposed: true });
      }
      expect(buildQueue(state, choices, { clock, locale: card.locale }).choices).toHaveLength(0);
    }
  }
});
