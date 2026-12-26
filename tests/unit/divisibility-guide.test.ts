import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  guideDivisors, guideExamples, guideGeneralExample, guideGroupExample, guideGroups, guideWording,
} from "../../src/content/divisibility-guide";
import { topics } from "../../src/content/divisibility-topics";
import { projectInventory } from "../../src/content/inventory";
import { inventorySchema } from "../../src/content/inventory-schema";
import { withReviewCases } from "../../src/content/review-cases";
import { guideAssessedDivisions } from "../../src/learning/reference-guide";
import { divisors } from "../../src/math/divisibility-divisors";
import { guideExactDivision, guideProof, guideSelection, guideShownDivision, parseGuideNumber } from "../../src/math/divisibility-guide";

describe("divisibility guide", () => {
  it("covers every workbook divisor and set once, plus 1", () => {
    expect(guideDivisors).toHaveLength(divisors.length + 1);
    expect(new Set(guideDivisors)).toEqual(new Set([1, ...divisors]));
    expect(guideGroups).toEqual(topics.slice(divisors.length));
    expect(guideGroups).toHaveLength(8);
  });

  it("pairs a passing example with a failing one whenever the rule allows it", () => {
    for (const divisor of guideDivisors) {
      const [passing, other] = guideExamples[divisor];
      expect(passing % divisor, String(divisor)).toBe(0);
      expect(other % divisor === 0, String(divisor)).toBe(divisor === 1);
      expect(guideProof(passing, divisor).pass).toBe(true);
      expect(guideProof(other, divisor).pass).toBe(divisor === 1);
    }
  });

  it("uses different worked numerals from the published digits assessments in every edition", () => {
    const authored = [...Object.values(guideExamples).flat(), ...guideGroupExample.numbers, ...guideGeneralExample.numbers];
    for (const suffix of ["", "-uk", "-ru"]) {
      const file = new URL("../../content/inventory" + suffix + ".json", import.meta.url);
      const inventory = withReviewCases(inventorySchema.parse(JSON.parse(readFileSync(file, "utf8"))));
      const assessed = inventory.cards.flatMap(card => card.cases.flatMap(item =>
        item.scenes.flatMap(scene => scene.kind === "digits" ? [Number(scene.numeral)] : [])));
      expect(authored.filter(number => assessed.includes(number)), suffix || "en").toEqual([]);
    }
  });

  it("keeps authored quotient and remainder examples separate from assessed sharing calculations", () => {
    const shown = new Set(guideDivisors.flatMap(divisor => guideExamples[divisor].flatMap(number =>
      guideProof(number, divisor).checks.flatMap(check => {
        const pair = guideShownDivision(number, check);
        return pair ? [pair.total + "/" + pair.plates] : [];
      }))));
    for (const number of guideGroupExample.numbers) {
      for (const divisor of guideGroupExample.tests) shown.add(number + "/" + divisor);
    }
    const file = new URL("../../content/inventory.json", import.meta.url);
    const inventory = withReviewCases(inventorySchema.parse(JSON.parse(readFileSync(file, "utf8"))));
    const assessed = inventory.cards.filter(card => card.id === "C03" || card.id === "C05")
      .flatMap(card => card.cases.flatMap(item => item.scenes.flatMap(scene => scene.kind === "sharing"
        ? [String(scene.plates * scene.each + scene.outside) + "/" + scene.plates]
        : [])));
    expect([...assessed, "17/5", "15/5"].filter(pair => shown.has(pair))).toEqual([]);
  });

  it("identifies only the supported division actually printed by a rule", () => {
    const shown = (number: number, divisor: 3 | 4 | 5 | 7 | 12) =>
      guideProof(number, divisor).checks.map(check => guideShownDivision(number, check));
    expect(shown(11, 4)).toEqual([{ total: 11, plates: 4 }]);
    expect(shown(11, 7)).toEqual([null]);
    expect(shown(111, 4)).toEqual([{ total: 11, plates: 4 }]);
    expect(shown(12, 4)).toEqual([{ total: 12, plates: 4 }]);
    expect(shown(336, 12)).toEqual([{ total: 12, plates: 3 }, null]);
    expect(shown(13, 3)).toEqual([{ total: 4, plates: 3 }]);
    expect(shown(49, 3)).toEqual([{ total: 13, plates: 3 }]);
    expect(shown(17, 5)).toEqual([{ total: 7, plates: 5 }]);
    expect(shown(25, 4)).toEqual([null]);
  });

  it("tracks only the assessed operands of a displayed division", () => {
    const file = new URL("../../content/inventory.json", import.meta.url);
    const cases = withReviewCases(inventorySchema.parse(JSON.parse(readFileSync(file, "utf8"))));
    const inventory = projectInventory(cases, path => ({ path, sha256: "" }));
    const shown = (number: number, divisor: 3 | 4 | 5 | 7 | 12) =>
      guideAssessedDivisions(inventory, number, guideSelection(number, [divisor]).proofs);
    expect(shown(11, 4)).toEqual([{ total: 11, plates: 4 }]);
    expect(shown(111, 4)).toEqual([{ total: 11, plates: 4 }]);
    expect(shown(11, 7)).toEqual([]);
    expect(shown(12, 4)).toEqual([{ total: 12, plates: 4 }]);
    expect(shown(49, 3)).toEqual([{ total: 13, plates: 3 }]);
    expect(shown(13, 3)).toEqual([]);
    expect(shown(336, 12)).toEqual([]);
    expect(shown(17, 5)).toEqual([]);
  });

  it("distinguishes a disclosed digit sum from an unrelated test of the same assessed number", () => {
    for (const divisor of guideDivisors) {
      expect(guideSelection(203, [divisor]).showsDigitSum, String(divisor))
        .toBe([3, 6, 9, 12, 15].includes(divisor));
    }
    expect(guideSelection(203, [4, 6]).showsDigitSum).toBe(true);
    expect(guideSelection(203, [2, 9]).showsDigitSum).toBe(true);
    expect(guideSelection(203, [2, 7]).showsDigitSum).toBe(false);
  });

  it("returns the same verdict as direct division for zero, small numbers and long inputs", () => {
    const numbers = [...Array.from({ length: 250 }, (_, number) => number), 1008, 999999999999];
    for (const number of numbers) {
      for (const divisor of guideDivisors) {
        expect(guideProof(number, divisor).pass, number + " ÷ " + divisor).toBe(number % divisor === 0);
      }
      for (const group of guideGroups) {
        expect(guideSelection(number, group).pass).toBe(group.every(divisor => number % divisor === 0));
      }
    }
  });

  it("shows each component test and rejects combined examples if even one component fails", () => {
    const components = { 6: [2, 3], 12: [3, 4], 15: [3, 5], 20: [4, 5] } as const;
    for (const divisor of [6, 12, 15, 20] as const) {
      const [passing, failing] = guideExamples[divisor];
      for (const number of [passing, failing]) {
        const { pass, checks } = guideProof(number, divisor);
        expect(checks.map(check => check.divisor)).toEqual(components[divisor]);
        expect(checks.map(check => check.pass)).toEqual(components[divisor].map(test => number % test === 0));
        expect(checks.filter(check => check.pass)).toHaveLength(number === passing ? 2 : 1);
        expect(pass).toBe(number === passing);
      }
    }

    expect(guideGroupExample.numbers.map(number => guideSelection(number, guideGroupExample.tests).pass))
      .toEqual([true, true]);
    expect(guideSelection(36, guideGroupExample.tests).pass).toBe(true);
    expect(36 % (4 * 6)).not.toBe(0);
    expect(guideSelection(18, guideGroupExample.tests).pass).toBe(false);
  });

  it("marks the exact digits used for endings, digit sums, 7 and 11", () => {
    const { digits: eighths } = guideProof(1008, 8).checks[0];
    expect(eighths.tiles.filter(tile => tile.group === "first").map(tile => tile.digit).join("")).toBe("008");
    expect(guideProof(1008, 8).pass).toBe(true);

    const { digits: hundreds } = guideProof(0, 100).checks[0];
    expect(hundreds.tiles.filter(tile => tile.group === "first").map(tile => tile.digit).join("")).toBe("00");

    const { digits: sum } = guideProof(102, 3).checks[0];
    expect(sum.tiles.map(tile => tile.group)).toEqual(["first", "first", "first"]);

    const { digits: seven, work: sevenWork } = guideProof(203, 7).checks[0];
    expect(seven.tiles.map(tile => tile.group)).toEqual(["plain", "plain", "first"]);
    expect(sevenWork).toContain("20 − 2 × 3 = 14");

    const { digits: eleven, work: elevenWork } = guideProof(209, 11).checks[0];
    expect(eleven.tiles.map(tile => tile.group)).toEqual(["first", "second", "first"]);
    expect(elevenWork).toContain("(2 + 9) − (0) = 11");
  });

  it("demonstrates zero remainder for a divisor without a shortcut", () => {
    const { divisor, numbers } = guideGeneralExample;
    expect(numbers.map(number => guideExactDivision(number, divisor)))
      .toEqual([{ work: "52 = 4 × 13 + 0", pass: true }, { work: "53 = 4 × 13 + 1", pass: false }]);
    expect(() => guideExactDivision(5, 0)).toThrow(RangeError);
  });

  it("accepts only whole numbers within the stated input range", () => {
    expect(parseGuideNumber("0")).toBe(0);
    expect(parseGuideNumber(" 0008 ")).toBe(8);
    expect(parseGuideNumber("999999999999")).toBe(999999999999);
    for (const invalid of ["", " ", "2.5", "-12", "+7", "2e3", "50 0", "1000000000000"]) {
      expect(parseGuideNumber(invalid), invalid).toBeNull();
    }
  });

  it("formats all localized rule labels and diagram descriptions without placeholders", () => {
    const dynamic = {
      divisibleBy: { value: 12 },
      test: { value: 12 },
      tryDivisor: { value: 12 },
      ending: { number: 125, first: "25" },
      sum: { number: 125 },
      seven: { number: 125, first: 5 },
      eleven: { number: 125, first: "1, 5", second: 2 },
      result: { number: 125, value: 5, verdict: "✓" },
    } as const;
    const keys = ["divisibleBy", "test", "tryDivisor", "ending", "sum", "seven", "eleven", "result"] as const;
    for (const locale of ["en", "uk", "ru"] as const) {
      const copy = guideWording(locale);
      for (const key of keys) {
        const label = copy.text(key, dynamic[key]);
        expect(label).not.toMatch(/[{}]|undefined/);
        for (const value of Object.values(dynamic[key])) expect(label).toContain(String(value));
      }
    }
  });
});
