import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import type { LibraryWorkedReasoningPlan } from "../../src/content/library";
import { libraryEdition, readLibrary } from "../../src/content/library-publication";

const published = existsSync("content/library.json");

function beforeSolution(plan: LibraryWorkedReasoningPlan) {
  return [...plan.steps.flatMap(step => [step.prompt, step.explanation]), plan.final.prompt].join(" ");
}

test.runIf(published)("all worked stages belong to exactly three numeric cases in every edition", () => {
  const cases = readLibrary("content")!;
  for (const locale of ["en", "uk", "ru"] as const) {
    const { problems } = libraryEdition(cases, locale);
    const guides = problems.filter(problem => problem.workedReasoning);
    expect(guides.map(problem => [problem.id, problem.answer])).toEqual([["M045", 2], ["M081", 170], ["M090", 7]]);
    const [digits, seedlings, fives] = guides.map(problem => problem.workedReasoning!);
    expect(digits.steps[0].explanation).toContain("594");
    expect(digits.steps[1].explanation).toContain("B = 1");
    expect(beforeSolution(digits)).not.toMatch(/\b(?:2|21|126)\b/u);
    expect(digits.final.bridge).toMatch(/A = 2/);
    expect(seedlings.steps[0].explanation).toContain("99");
    expect(seedlings.steps[1].explanation).toContain("84");
    expect(beforeSolution(seedlings)).not.toMatch(/\b(?:86|168|170)\b|\bfactors?\b|множник|множител/iu);
    expect(fives.steps[0].explanation).toContain("5, 10, 15, 20, 25");
    expect(fives.steps[1].explanation).toContain("125");
    expect(beforeSolution(fives)).not.toMatch(/\b7\b|\bfactors?\b|множник|множител/iu);
    expect(seedlings.final.bridge).toBeUndefined();
    expect(fives.final.bridge).toBeUndefined();
  }
});

test("M045 carry narrows B to one without deciding A, then the tens and hundreds decide A", () => {
  expect(99 * 6).toBe(594);
  const digits = Array.from({ length: 9 }, (_, i) => i + 1);
  const possibleB = digits.filter(b => b * 100 <= 99 * 6);
  const withSameTens = possibleB.flatMap(b => digits
    .filter(a => (6 * a + Math.floor(6 * b / 10)) % 10 === a)
    .map(a => ({ a, b })));
  expect(withSameTens).toEqual([2, 4, 6, 8].map(a => ({ a, b: 1 })));
  expect(withSameTens.filter(({ a, b }) => Math.floor((6 * a + Math.floor(6 * b / 10)) / 10) === b))
    .toEqual([{ a: 2, b: 1 }]);

  const allProducts = Array.from({ length: 90 }, (_, i) => i + 10)
    .filter(ab => {
      const [a, b] = [...String(ab)];
      const digits = [...String(6 * ab)];
      return digits.length === 3 && digits[0] === b && digits[1] === a && new Set(digits).size === 3;
    });
  expect(allProducts.map(ab => [ab, 6 * ab])).toEqual([[21, 126]]);
});

test("M081 counts only exact groupings, then crosses the bound before restoring two seedlings", () => {
  const grouped = Array.from({ length: 252 }, (_, i) => i + 1)
    .filter(total => [3, 4, 7].every(size => total % size === 0));
  expect(grouped).toEqual([84, 168, 252]);
  expect(grouped.find(total => total >= 99)! + 2).toBe(170);
  const valid = Array.from({ length: 71 }, (_, i) => i + 101)
    .filter(total => [3, 4, 7].every(size => total % size === 2));
  expect(valid).toEqual([170]);
});

test("M090 counts one division for each multiple of five, one more from 25 and none from 125", () => {
  const numbers = Array.from({ length: 32 }, (_, i) => i + 1);
  expect(numbers.filter(value => value % 5 === 0)).toEqual([5, 10, 15, 20, 25, 30]);
  expect(numbers.filter(value => value % 25 === 0)).toEqual([25]);
  expect(numbers.filter(value => value % 125 === 0)).toEqual([]);

  let product = numbers.reduce((value, count) => value * BigInt(count), 1n);
  let divisions = 0;
  while (product % 5n === 0n) {
    product /= 5n;
    divisions++;
  }
  expect(divisions).toBe(7);
});
