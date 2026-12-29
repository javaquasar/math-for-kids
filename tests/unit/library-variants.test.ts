import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { libraryEdition, readLibrary } from "../../src/content/library-publication";
import { blankLibraryDraft, editLibraryDraft, libraryResult } from "../../src/learning/library";
import { libraryVariantAnswer } from "../../src/math/library-variants";

test.each([[3, 51, 153], [9, 87, 783]] as const)(
  "M045 multiplier %s has precisely the aligned multiplication %s to %s", (by, expectedNumber, expectedProduct) => {
    const checked: [number, number][] = [];
    for (let number = 10; number < 100; number++) {
      const [a, b] = [Math.floor(number / 10), number % 10];
      const product = number * by;
      const digits = [...String(product)].map(Number);
      if (digits.length === 3 && digits[0] === b && digits[1] === a && new Set(digits).size === 3) {
        checked.push([number, product]);
      }
    }
    expect(checked).toEqual([[expectedNumber, expectedProduct]]);
    expect(libraryVariantAnswer({ kind: "digit-product", by })).toBe(Math.floor(expectedNumber / 10));
  },
);

test.each([
  { above: 80, sizes: [2, 3, 5], outside: 1, total: 91 },
  { above: 150, sizes: [3, 5, 8], outside: 2, total: 242 },
] satisfies { above: number; sizes: [number, number, number]; outside: number; total: number }[])(
  "M081 has no smaller count above $above than $total with the same leftovers", ({ above, sizes, outside, total }) => {
    expect(sizes.every(size => total - size * Math.floor(total / size) === outside)).toBe(true);
    for (let previous = above + 1; previous < total; previous++) {
      expect(sizes.some(size => previous - size * Math.floor(previous / size) !== outside)).toBe(true);
    }
    expect(libraryVariantAnswer({ kind: "equal-groups", above, sizes, outside })).toBe(total);
  },
);

test.each([[29, 5, 6], [28, 3, 13]] as const)(
  "M090 product up to %s divides by %s exactly %s times", (through, by, expected) => {
    let product = 1n;
    for (let n = 1n; n <= BigInt(through); n++) product *= n;
    let times = 0;
    while (product % BigInt(by) === 0n) {
      product /= BigInt(by);
      times++;
    }
    expect(times).toBe(expected);
    expect(libraryVariantAnswer({ kind: "successive-divisions", through, by })).toBe(expected);
  },
);

test("variant attempts distinguish correction, correct checking, revealing and a fresh retry", () => {
  const started = editLibraryDraft(5, blankLibraryDraft, { kind: "enter", value: "8" });
  const missed = editLibraryDraft(5, started, { kind: "check" });
  expect(libraryResult(5, missed)).toBe("incorrect");
  const edited = editLibraryDraft(5, missed, { kind: "enter", value: "05" });
  expect(libraryResult(5, edited)).toBeNull();
  const correct = editLibraryDraft(5, edited, { kind: "check" });
  expect(libraryResult(5, correct)).toBe("correct");
  const revealed = editLibraryDraft(5, started, { kind: "reveal" });
  expect(libraryResult(5, revealed)).toBe("revealed");
  expect(editLibraryDraft(5, revealed, { kind: "retry" })).toEqual(blankLibraryDraft);
});

test.runIf(existsSync("content/library.json"))("each localized library edition owns just the six approved examples", () => {
  const cases = readLibrary("content")!;
  expect(cases.flatMap(problem => problem.variants?.map(variant => [variant.key, variant.givens]) ?? [])).toEqual([
    ["M045-v1", { kind: "digit-product", by: 3 }],
    ["M045-v2", { kind: "digit-product", by: 9 }],
    ["M081-v1", { kind: "equal-groups", above: 80, sizes: [2, 3, 5], outside: 1 }],
    ["M081-v2", { kind: "equal-groups", above: 150, sizes: [3, 5, 8], outside: 2 }],
    ["M090-v1", { kind: "successive-divisions", through: 29, by: 5 }],
    ["M090-v2", { kind: "successive-divisions", through: 28, by: 3 }],
  ]);
  for (const locale of ["en", "uk", "ru"] as const) {
    const { problems } = libraryEdition(cases, locale);
    const parents = problems.filter(problem => problem.variants);
    expect(parents.map(parent => parent.id)).toEqual(["M045", "M081", "M090"]);
    expect(parents.map(parent => parent.variants!.map(variant => variant.answer))).toEqual([[5, 8], [91, 242], [6, 13]]);
    const [digits, groups, divisions] = parents;
    expect(digits.variants!.map(variant => variant.figure?.rows)).toEqual([
      ["    A B", "×     3", "───────", "  B A C"],
      ["    A B", "×     9", "───────", "  B A C"],
    ]);
    for (const [index, example] of digits.variants!.entries()) {
      expect(example.figure?.alt).toContain(index === 0 ? "3" : "9");
      expect(example.figure?.alt).not.toContain(digits.figure?.alt);
      expect(example.question).not.toMatch(/\b(?:51|87|153|783)\b/u);
    }
    expect(groups.variants!.every(item => !item.figure)).toBe(true);
    expect(divisions.variants!.every(item => !item.figure)).toBe(true);
    for (const example of parents.flatMap(parent => parent.variants!)) {
      expect(example.question).not.toMatch(new RegExp("\\b" + example.answer + "\\b", "u"));
      expect([example.question, ...example.solution].join(" ")).not.toMatch(
        /\bremainders?\b|\bfactors?\b|\bdigit sum\b|остач|остат|множник|множител|сума цифр|сумма цифр/iu,
      );
    }
  }
});

const workedWitnesses: Readonly<Record<string, string>> = {
  "M045-v1": "51 × 3 = 153",
  "M045-v2": "87 × 9 = 783",
  "M081-v1": "90 + 1 = 91",
  "M081-v2": "240 + 2 = 242",
  "M090-v1": "5 + 1 = 6",
  "M090-v2": "9 + 3 + 1 = 13",
};

function checkWorkedWitness(key: string, locale: string, solution: readonly string[]) {
  expect(solution.at(-1), key + "/" + locale + " solution should conclude with its reviewed calculation")
    .toContain(workedWitnesses[key]);
}

test.runIf(existsSync("content/library.json"))("checks the worked result separately in every temporary edition", () => {
  const cases = readLibrary("content")!;
  for (const locale of ["en", "uk", "ru"] as const) {
    for (const problem of libraryEdition(cases, locale).problems) {
      for (const variant of problem.variants ?? []) checkWorkedWitness(variant.key, locale, variant.solution);
    }
  }
});

test.runIf(existsSync("content/library.json"))("rejects stale v1 reasoning under M045-v2 even when all editions agree", () => {
  const cases = readLibrary("content")!;
  for (const locale of ["en", "uk", "ru"] as const) {
    const [v1, v2] = libraryEdition(cases, locale).problems.find(problem => problem.id === "M045")!.variants!;
    expect(() => checkWorkedWitness(v2.key, locale, v1.solution)).toThrow("M045-v2/" + locale + " solution");
  }
});
