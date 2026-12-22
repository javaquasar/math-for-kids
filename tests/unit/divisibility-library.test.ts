import { describe, expect, it } from "vitest";
import { libraryExamples, libraryWording } from "../../src/content/divisibility-library";
import { illustrations } from "../../src/content/divisibility-lessons";
import { libraryPrediction, libraryWorked, startLibrary, studyLibrary } from "../../src/learning/divisibility-library";
import { inspectLibrary } from "../../src/math/divisibility-library";
import { divisors } from "../../src/math/divisibility";

const divide = (number: number, divisor: number) => Number.isInteger(number / divisor);

describe("D21 interactive visual library", () => {
  it("authors passing and failing examples for all sixteen tests with direct arithmetic", () => {
    const separateBank = new Set<number>(Object.values(illustrations).flat());
    const all = new Set<number>();
    expect(Object.keys(libraryExamples)).toHaveLength(16);
    for (const divisor of divisors) {
      const both = new Set<boolean>();
      for (const number of libraryExamples[divisor]) {
        expect(all.has(number)).toBe(false);
        all.add(number);
        expect(separateBank.has(number)).toBe(false);
        const model = inspectLibrary(number, divisor);
        both.add(model.pass);
        expect(model.pass).toBe(divide(number, divisor));
        for (const condition of model.tests) {
          expect(condition.pass).toBe(divide(number, condition.divisor));
          expect(condition.work).toContain(" = ");
          const scene = condition.scene;
          if (scene.kind === "ending") {
            expect(scene.prefix + scene.tail).toBe(String(number));
            expect(divide(scene.unit, condition.divisor)).toBe(true);
          } else if (scene.kind === "alternating") {
            const restored = scene.first.flatMap((digit, i) => [digit, scene.other[i] ?? ""]).join("");
            expect(restored).toBe(String(number));
          } else if (scene.kind === "double") {
            expect(scene.prefix + scene.last).toBe(String(number));
            expect(condition.work).toContain("2 × " + scene.last);
          } else {
            expect(scene.digits.join("")).toBe(String(number));
          }
        }
      }
      expect(both).toEqual(new Set([true, false]));
    }
  });

  it("does not cue a verdict by the first position, including on the four two-condition examples", () => {
    const firstPassing = divisors.filter(divisor => divide(libraryExamples[divisor][0], divisor));
    expect(firstPassing).toHaveLength(8);
    const combined = [6, 12, 15, 20] as const;
    expect(combined.filter(divisor => divide(libraryExamples[divisor][0], divisor))).toHaveLength(1);
    expect(combined.map(divisor => libraryExamples[divisor].findIndex(number => divide(number, divisor)))).toEqual([1, 2, 0, 1]);
  });

  it("contrasts both, only 3 and only 4 in the 12 example", () => {
    expect(libraryExamples[12]).toEqual([18, 20, 24]);
    const outcomes = libraryExamples[12].map(number =>
      inspectLibrary(number, 12).tests.map(rule => [rule.divisor, rule.pass]));
    expect(outcomes).toEqual([[[3, true], [4, false]], [[3, false], [4, true]], [[3, true], [4, true]]]);
    expect(inspectLibrary(18, 12).tests[1].work).toBe("18 = 4 × 4 + 2");
    expect(inspectLibrary(20, 12).tests[0].work).toBe("2 + 0 = 2 → 2 = 0 × 3 + 2");
  });

  it("keeps all suffix digits, including zeros, and shows the third digit changing for the test for 8", () => {
    expect(inspectLibrary(9900, 100).tests[0].scene).toEqual({ kind: "ending", prefix: "99", tail: "00", unit: 100 });
    expect(inspectLibrary(9910, 100).tests[0].pass).toBe(false);
    expect(libraryExamples[8].map(number => inspectLibrary(number, 8).tests[0].scene)).toEqual([
      { kind: "ending", prefix: "9", tail: "824", unit: 1000 },
      { kind: "ending", prefix: "9", tail: "724", unit: 1000 },
    ]);
  });

  it("requires a prediction, preserves it after disclosure and lets the learner switch between inspected cases", () => {
    let study = studyLibrary(startLibrary(12), { type: "number", number: 24 });
    expect(studyLibrary(study, { type: "show" })).toBe(study);
    expect(libraryWorked(study)).toBeNull();
    study = studyLibrary(study, { type: "predict", value: false });
    expect(libraryWorked(study)).toBeNull();
    study = studyLibrary(study, { type: "show" });
    expect(libraryWorked(study)).toMatchObject({ number: 24, prediction: false, pass: true });
    expect(studyLibrary(study, { type: "predict", value: true })).toBe(study);
    study = studyLibrary(study, { type: "number", number: 18 });
    expect(libraryPrediction(study)).toEqual({ answer: null, revealed: false, seen: false });
    expect(libraryWorked(study)).toBeNull();
    study = studyLibrary(study, { type: "number", number: 24 });
    expect(libraryWorked(study)).toMatchObject({ number: 24, prediction: false, pass: true });
    study = studyLibrary(study, { type: "repeat" });
    expect(libraryWorked(study)).toBeNull();
    expect(libraryPrediction(study)).toEqual({ answer: null, revealed: false, seen: true });
    study = studyLibrary(study, { type: "rule", divisor: 2 });
    expect(study.number).toBe(9857);
    expect(libraryPrediction(study)).toEqual({ answer: null, revealed: false, seen: false });
    expect(studyLibrary(study, { type: "number", number: 18 })).toBe(study);
  });

  it("keeps changing visual descriptions in each edition without protected recall words", () => {
    const protectedTerms = {
      en: /\b(?:remainders?|factors?|digit sums?|sums? of (?:the )?digits)\b/i,
      uk: /остач[а-яіїє]*|множник[а-яіїє]*|сум[а-яіїє]* цифр/i,
      ru: /остат(?:ок|к[а-я]*)|множител[а-я]*|сумм[а-я]* цифр/i,
    };
    for (const locale of ["en", "uk", "ru"] as const) {
      const text = libraryWording(locale);
      for (const key of ["ask", "endingSpeech", "onlyEnding", "endingWhy", "addSpeech",
        "addWhy", "elevenSpeech", "elevenWhy", "sevenSpeech", "sevenWhy", "both"] as const) {
        expect(text(key, "9", "824", 1000)).not.toMatch(/undefined|\{\d+\}/);
        expect(text(key, "9", "824", 1000)).not.toMatch(protectedTerms[locale]);
      }
      expect(text("endingSpeech", 9, "824", 1000)).not.toBe(text("endingSpeech", 9, "724", 1000));
    }
  });
});
