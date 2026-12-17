import { describe, expect, it } from "vitest";
import { digitProofExamples } from "../../src/content/digit-proof";
import { contrasts } from "../../src/content/contrasts";
import { editions, type Edition } from "../../src/content/editions";
import type { Prompt } from "../../src/content/inventory-schema";
import { digitExchanges, digitProof, groupSize, groupThrees } from "../../src/math/digit-proof";

describe("working in threes from place values", () => {
  it("sets aside full groups when exchanging a single ten or hundred", () => {
    expect(digitExchanges).toEqual([
      { value: 10, groups: 3, grouped: 9, loose: 1, equation: "10 = 9 + 1" },
      { value: 100, groups: 33, grouped: 99, loose: 1, equation: "100 = 99 + 1" },
    ]);
    expect(() => groupThrees(-1)).toThrow();
    expect(() => groupThrees(1.5)).toThrow();
    expect(() => groupThrees(1000)).toThrow();
  });

  it("keeps the zero place visible and yields distinct results for the same last digit", () => {
    const [left, right] = digitProofExamples.map(digitProof);
    expect(left).toMatchObject({ value: 102, setAside: 33, regrouped: { groups: 1, loose: 0 }, sumEquation: "1 + 0 + 2 = 3" });
    expect(left.parts.map(({ place, digit, loose }) => [place, digit, loose])).toEqual([
      ["hundreds", 1, 1], ["tens", 0, 0], ["ones", 2, 2],
    ]);
    expect(right).toMatchObject({ value: 112, setAside: 36, regrouped: { groups: 1, loose: 1 }, sumEquation: "1 + 1 + 2 = 4" });
  });

  it("conserves every tile when setting aside the old groups and regrouping the singles", () => {
    for (let value = 0; value <= 999; value++) {
      const { setAside, regrouped } = digitProof(value);
      expect(setAside * groupSize + regrouped.value, String(value)).toBe(value);
      expect(setAside + regrouped.groups, String(value)).toBe(Math.floor(value / groupSize));
      expect(regrouped.loose, String(value)).toBe(value % groupSize);
    }
  });

  it("keeps the worked pair separate from every published Digits check and lesson comparison", () => {
    const { resources, steps } = editions();
    const values = new Set<number>([...contrasts.digits.flat(), ...contrasts.lastDigit.candidates]);
    for (const resource of Object.values(resources)) {
      const { workbook }: Edition = JSON.parse(steps[resource.path]);
      for (const card of workbook.inventory.cards.filter(card => card.lesson === "digits")) {
        for (const item of card.cases) {
          const { scenes }: Prompt = JSON.parse(steps[item.prompt.path]);
          for (const scene of scenes) {
            if (scene.kind === "digits") values.add(Number(scene.numeral));
          }
        }
      }
    }
    for (const example of digitProofExamples) expect(values.has(example)).toBe(false);
  });
});
