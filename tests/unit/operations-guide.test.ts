import { describe, expect, it } from "vitest";
import { operationsGuideCopy } from "../../src/content/operations-guide";
import { divisionExample, divisionExamples, operations } from "../../src/math/operations-guide";

describe("arithmetic guide", () => {
  it("uses the same counts for the calculation and its picture", () => {
    const { addition, subtraction, multiplication } = operations;
    expect(addition.first + addition.second).toBe(addition.result);
    expect(subtraction.result + subtraction.second).toBe(subtraction.first);
    expect(multiplication.first * multiplication.second).toBe(multiplication.result);
  });

  it("changes only the starting total and the loose counters in the comparison", () => {
    const { exact, "with-remainder": inexact } = divisionExamples;
    expect(exact).toMatchObject({ first: 12, second: 3, result: 4, remainder: 0, rebuilt: 12 });
    expect(inexact).toMatchObject({ first: 14, second: 3, result: 4, remainder: 2, rebuilt: 14 });
  });

  it("rebuilds the whole for every supported sharing count", () => {
    for (let total = 0; total <= 24; total++) {
      for (let plates = 1; plates <= 6; plates++) {
        const { first, second, result, remainder, rebuilt } = divisionExample(total, plates);
        expect(result).toBe(Math.floor(total / plates));
        expect(remainder).toBeGreaterThanOrEqual(0);
        expect(remainder).toBeLessThan(second);
        expect(second * result + remainder).toBe(first);
        expect(rebuilt).toBe(total);
      }
    }
  });

  it("rejects division by zero", () => {
    expect(() => divisionExample(14, 0)).toThrow();
  });

  it.each([
    ["en", "Quotient", "Whole-number quotient", "Remainder"],
    ["uk", "Частка", "Неповна частка", "Остача"],
    ["ru", "Частное", "Неполное частное", "Остаток"],
  ] as const)("keeps the two outcomes distinct in %s", (locale, quotient, whole, remainder) => {
    const copy = operationsGuideCopy[locale].division;
    expect(copy.terms.result.label).toBe(quotient);
    expect(copy.inexactQuotient).toBe(whole);
    expect(copy.terms.remainder.label).toBe(remainder);
    expect(copy.terms.remainder.detail(divisionExamples["with-remainder"])).toContain("2");
    expect(copy.story.exact(divisionExamples.exact)).toContain("0");
  });
});
