import { describe, expect, it } from "vitest";
import { candidateWithBlanks, missingDigitSolutions } from "../../src/math/workshop-missing-digits";
import { addMissingDigits, checkMissingDigits, initialMissingDigits } from "../../src/learning/workshop-missing-digits";

const cases = [
  { id: "missing-1", mask: "?4?", divisors: [11] },
  { id: "missing-2", mask: "3?2?", divisors: [3, 5] },
  { id: "missing-3", mask: "?7?6", divisors: [8, 9] },
  { id: "missing-4", mask: "6??1", divisors: [2, 3] },
] as const;

function scan(mask: string, divisors: readonly number[]) {
  const values: number[] = [];
  for (let number = 10 ** (mask.length - 1); number < 10 ** mask.length; number++) {
    if ([...String(number)].every((digit, slot) => mask[slot] === "?" || mask[slot] === digit) &&
        divisors.every(divisor => number % divisor === 0)) values.push(number);
  }
  return values;
}

describe("D24 independent missing digits", () => {
  it.each(cases)("enumerates every solution in $mask", ({ mask, divisors }) => {
    expect(missingDigitSolutions(mask, divisors)).toEqual(scan(mask, divisors));
  });

  it("matches the plan’s 2AB example and permits equal digits", () => {
    expect(missingDigitSolutions("2??", [25])).toEqual([200, 225, 250, 275]);
    expect(candidateWithBlanks("??", "0", "0")).toBeNull();
    expect(candidateWithBlanks("2??", "0", "0")).toBe(200);
  });

  it("keeps a duplicate and a leading zero out of the list", () => {
    const item = cases[0];
    const draft = { ...initialMissingDigits, first: "1", second: "3" };
    expect(addMissingDigits(item, draft)).toMatchObject({ answers: [143], first: "", second: "" });
    expect(addMissingDigits(item, { ...draft, answers: [143] })).toMatchObject({
      answers: [143], notice: { kind: "repeated" },
    });
    expect(addMissingDigits(item, { ...draft, first: "0" })).toMatchObject({
      answers: [], notice: { kind: "leading" },
    });
  });

  it("uses the two slots independently and accepts zero only after the leading slot", () => {
    expect(candidateWithBlanks("?4?", "1", "3")).toBe(143);
    expect(candidateWithBlanks("?4?", "4", "0")).toBe(440);
    expect(candidateWithBlanks("3?2?", "0", "0")).toBe(3020);
    expect(candidateWithBlanks("?4?", "0", "4")).toBeNull();
    for (const invalid of ["", "12", "-1", "٣", " 4", "4 ", "+", "a"]) {
      expect(candidateWithBlanks("?4?", invalid, "3")).toBeNull();
      expect(candidateWithBlanks("?4?", "1", invalid)).toBeNull();
    }
  });

  it("compares the whole set and distinguishes incomplete, extra and explicit empty", () => {
    const item = cases[0];
    const expected = scan(item.mask, item.divisors);
    expect(checkMissingDigits(item, { answers: [], empty: false }).kind).toBe("open");
    expect(checkMissingDigits(item, { answers: expected.slice(1), empty: false }))
      .toMatchObject({ kind: "missing", missing: 1 });
    expect(checkMissingDigits(item, { answers: [104, ...expected], empty: false }))
      .toMatchObject({ kind: "extra", excluded: [104] });
    expect(checkMissingDigits(item, { answers: [140, ...expected], empty: false }))
      .toMatchObject({ kind: "extra", excluded: [140] });
    expect(checkMissingDigits(item, { answers: [...expected].reverse(), empty: false }).kind).toBe("right");
    expect(checkMissingDigits(item, { answers: [], empty: true }).kind).toBe("missing");
    expect(checkMissingDigits(cases[3], { answers: [], empty: false }).kind).toBe("open");
    expect(checkMissingDigits(cases[3], { answers: [], empty: true }).kind).toBe("right");
  });
});
