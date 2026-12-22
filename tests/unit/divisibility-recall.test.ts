import { expect, it } from "vitest";
import { pencilCases, ruleCases } from "../../src/content/divisibility-recall";
import { divisors } from "../../src/math/divisibility";
import { checkSigns, checkTotal } from "../../src/learning/divisibility-recall";
import { explain } from "../../src/learning/divisibility-prediction";
import { groupEquation } from "../../src/math/divisibility-recall";

it("D22 requires both signs independently of a later calculation", () => {
  for (const sign of ["×", "*", "x", "Х", "·", "⋅"]) expect(checkSigns(sign, "+")).toBe("right");
  for (const [a, b] of [["+", "×"], ["+", "+"], ["×", "−"], ["×", "×"]]) {
    expect(checkSigns(a, b)).toBe("miss");
  }
  expect(checkSigns("", "+")).toBe("blank");
  expect(checkSigns("*", " ")).toBe("blank");
  for (const [i, total] of [17, 25, 43, 18].entries()) {
    const group = pencilCases[i];
    expect(groupEquation(group)).toMatch(new RegExp(" = " + total + "$"));
    expect(checkTotal(String(total), group)).toBe("right");
    expect(checkTotal(String(total - group.loose), group)).toBe("fix");
    for (const invalid of ["", " ", "2.5", "-1", "3a"]) expect(checkTotal(invalid, group)).toBe("enter");
  }
});

it("D22 applies each recalled test to both a multiple and a near miss", () => {
  for (const d of divisors) {
    const pair = ruleCases[d];
    expect(pair.filter(n => n % d === 0)).toHaveLength(1);
    for (const n of pair) for (const response of [false, true]) {
      const expected = n % d === 0;
      const result = explain(n, d, response);
      expect(result.pass).toBe(expected);
      expect(result.correct).toBe(response === expected);
    }
  }
});
