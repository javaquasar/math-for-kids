import { describe, expect, it } from "vitest";
import { editions, type Edition } from "../../src/content/editions";
import type { Example, Prompt, Solution } from "../../src/content/inventory-schema";
import type { ProblemCatalogue } from "../../src/content/problem-schema";
import { emptyDraft, grade } from "../../src/learning/practice";
import { solveExample } from "../../src/math/static";

const { resources, steps } = editions();
const contrast = [
  { caseId: "G", supply: 14, filled: 14, missing: 1, spare: 0, choice: "no" },
  { caseId: "H", supply: 15, filled: 15, missing: 0, spare: 0, choice: "yes" },
  { caseId: "I", supply: 16, filled: 15, missing: 0, spare: 1, choice: "no" },
] as const;

describe.each(["en", "uk", "ru"] as const)("C10 fit contrasts in %s", locale => {
  const { workbook, problems }: Edition = JSON.parse(steps[resources[locale].path]);
  const card = workbook.inventory.cards.find(card => card.id === "C10")!;

  it("keeps A–F and publishes a phase-safe prompt and exact worked frame for G–I", () => {
    expect(card.cases.map(item => item.caseId)).toEqual(["A", "B", "C", "D", "E", "F", "G", "H", "I", "K", "L", "M", "N", "O", "P"]);
    expect(card.cases.slice(0, 6).map(item => JSON.parse(steps[item.solution.path]).scenes[0].kind)).toEqual(Array(6).fill("array"));
    const catalogue: ProblemCatalogue = JSON.parse(steps[problems.path]);
    expect(catalogue.problems.find(problem => problem.id === "P03")?.cases.map(item => item.equivalenceId)).toEqual(["C10-A", "C10-B"]);
    for (const { caseId, supply, filled, missing, spare, choice } of contrast) {
      const item = card.cases.find(item => item.caseId === caseId)!;
      const prompt: Prompt = JSON.parse(steps[item.prompt.path]);
      const solution: Solution = JSON.parse(steps[item.solution.path]);
      expect(item.equivalenceId).toBe(`C10-${caseId}`);
      expect(prompt.scenes).toEqual([{ kind: "frame", rows: 3, columns: 5, supply }]);
      expect(prompt).not.toHaveProperty("answer");
      expect(prompt.choices.map(option => option.id)).toEqual(["yes", "no"]);
      expect(solution).toMatchObject({
        answer: { product: 15, optionId: choice }, equation: "3 × 5 = 15", checkId: "C10-check", skillId: "factors.verify-pair",
        scenes: [{ kind: "frame-result", rows: 3, columns: 5, filled, missing, spare }],
      });
      expect(filled + spare).toBe(supply);
      expect(filled + missing).toBe(15);
    }
  });

  it.each(contrast)("records capacity and fit as one answer for case $caseId", ({ caseId, choice }) => {
    const item = card.cases.find(item => item.caseId === caseId)!;
    const prompt: Prompt = JSON.parse(steps[item.prompt.path]);
    const solution: Solution = JSON.parse(steps[item.solution.path]);
    const input = {
      eventId: "one-check", cardId: card.id, revision: card.revision, locale, caseId,
      equivalenceId: item.equivalenceId, method: card.method, prompt, solution,
      helped: false, exposed: false, attempts: [],
    };
    expect(grade({ ...input, draft: { ...emptyDraft, text: "15" } })).toBeNull();
    expect(grade({ ...input, draft: { ...emptyDraft, choice } })).toBeNull();
    const checked = grade({ ...input, draft: { ...emptyDraft, text: "15", choice } });
    expect(checked?.attempt).toMatchObject({ eventId: "one-check", method: "combined", outcome: "independent" });
    expect(grade({ ...input, attempts: [checked!.attempt], draft: { ...emptyDraft, text: "15", choice } })).toBeNull();
    expect(grade({ ...input, draft: { ...emptyDraft, text: "15", choice: choice === "yes" ? "no" : "yes" } }))
      .toMatchObject({ attempt: { outcome: "miss" }, feedback: "Your product is right. Compare it with the tiles available." });
    expect(grade({ ...input, draft: { ...emptyDraft, text: "14", choice } }))
      .toMatchObject({ attempt: { outcome: "miss" }, feedback: "Your fit decision is right. Count the places in the frame again." });
  });
});

it("rejects an incorrect capacity or fit, misplaced contrast givens and a shortage in a legacy case", () => {
  const shortage: Example = {
    id: "G", equivalenceId: "C10-G", question: "Will these tiles fill the frame exactly?", clue: "Count the places.", reason: "One gap.",
    choices: [{ id: "yes", label: "Yes" }, { id: "no", label: "No" }],
    scenes: [{ kind: "frame", rows: 3, columns: 5, supply: 14 }], answer: { product: 15, optionId: "no" },
  };
  expect(solveExample("C10", shortage).scenes[0]).toMatchObject({ filled: 14, missing: 1 });
  for (const invalid of [
    { ...shortage, id: "A" as const },
    { ...shortage, id: "I" as const },
    { ...shortage, answer: { product: 14, optionId: "no" as const } },
    { ...shortage, answer: { product: 15, optionId: "yes" as const } },
    { ...shortage, scenes: [{ kind: "frame" as const, rows: 5, columns: 3, supply: 14 }] },
  ]) expect(() => solveExample("C10", invalid)).toThrow("inconsistent picture or answer");
});
