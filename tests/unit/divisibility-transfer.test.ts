import { describe, expect, it } from "vitest";
import { transferCases, transferWording, type TransferPath } from "../../src/content/divisibility-transfer";
import { arrayTransfer, digitTransfer, sharingTransfer } from "../../src/math/divisibility-transfer";
import { blankTransfer, gradeTransfer, transferKey } from "../../src/learning/divisibility-transfer";

const phase = { phase: "open", repeated: false } as const;

describe("D15 authored transfer examples", () => {
  it("uses unhighlighted numbers with the same ending and distinguishes the applicable rule from its result", () => {
    const { folders, size } = transferCases.digits;
    expect(folders[0] % 100).toBe(folders[1] % 100);
    const rows = digitTransfer();
    expect(rows.map(row => row.pass)).toEqual(folders.map(n => n % size === 0));
    expect(rows.map(row => row.work)).toEqual([
      "5 + 6 + 2 + 4 = 17 → 17 = 5 × 3 + 2",
      "5 + 7 + 2 + 4 = 18 → 18 = 6 × 3",
    ]);
    const input = { ...phase, path: "digits", rule: "add", folder: 5724 } as const;
    expect(gradeTransfer({ ...input, rule: "ending", folder: null })).toBe("blank");
    expect(gradeTransfer({ ...input, rule: "even" })).toBe("ruleMiss");
    expect(gradeTransfer({ ...input, folder: 5624 })).toBe("folderMiss");
    expect(gradeTransfer(input)).toBe("right");
  });

  it("requires the two actual plans and a smallest positive shared total", () => {
    const { sizes } = transferCases.arrays;
    const candidate = Array.from({ length: 60 }, (_, i) => i + 1).find(n => sizes.every(size => n % size === 0));
    const facts = arrayTransfer();
    expect(facts.total).toBe(candidate);
    expect(facts.rows).toEqual([
      { value: 9, pass: false, equation: "9 = 1 × 6 + 3" },
      { value: 18, pass: true, equation: "18 = 3 × 6" },
    ]);
    expect(facts.equations).toEqual(["18 = 3 × 6", "18 = 2 × 9"]);
    expect(facts.product).toBe(54);
    expect(facts.common).toBe(3);
    const input = { ...phase, path: "arrays" as const, tests: [9, 6], size: 18 };
    expect(gradeTransfer({ ...input, tests: [6] })).toBe("blank");
    // Six and nine are counterexamples to the two weaker pairs.
    for (const n of [6, 9]) {
      expect(n % 3).toBe(0);
      expect(sizes.every(size => n % size === 0)).toBe(false);
      expect(gradeTransfer({ ...input, tests: [n, 3] })).toBe("testsMiss");
    }
    expect(gradeTransfer({ ...input, tests: [6, 9, 3] })).toBe("testsMiss");
    expect(gradeTransfer({ ...input, tests: [6, 6] })).toBe("testsMiss");
    expect(gradeTransfer({ ...input, size: 27 })).toBe("sizeMiss");
    expect(gradeTransfer({ ...input, size: 54 })).toBe("smaller");
    expect(gradeTransfer(input)).toBe("right");
  });

  it("requires a permitted direction and the first complete result for both rack sizes", () => {
    const { stock, sizes } = transferCases.sharing;
    const best = Array.from({ length: stock }, (_, i) => stock - i).find(n => sizes.every(size => n % size === 0));
    const facts = sharingTransfer();
    expect(facts.direction).toBe("remove");
    expect([facts.total, facts.change]).toEqual([best, 7]);
    expect(facts.rows).toEqual([
      { value: 66, pass: false, equation: "66 = 16 × 4 + 2" },
      { value: 60, pass: true, equation: "60 = 15 × 4" },
    ]);
    expect(facts.unavailable).toMatchObject({ change: 5, total: 72 });
    const input = { ...phase, path: "sharing", direction: "remove", change: "7", total: "60" } as const;
    expect(gradeTransfer({ ...input, change: "" })).toBe("blank");
    expect(gradeTransfer({ ...input, change: "٧" })).toBe("format");
    expect(gradeTransfer({ ...input, total: "60x" })).toBe("format");
    expect(gradeTransfer({ ...input, direction: "add", change: "5", total: "72" })).toBe("directionMiss");
    expect(gradeTransfer({ ...input, change: "60", total: "7" })).toBe("fitMiss");
    expect(gradeTransfer({ ...input, change: "67", total: "0" })).toBe("noLanterns");
    expect(gradeTransfer({ ...input, change: "66", total: "0" })).toBe("arithmetic");
    expect(gradeTransfer({ ...input, total: "61" })).toBe("arithmetic");
    expect(gradeTransfer({ ...input, change: "1", total: "66" })).toBe("fitMiss");
    expect(gradeTransfer({ ...input, change: "19", total: "48" })).toBe("closer");
    expect(gradeTransfer({ ...input, change: "007", total: "060" })).toBe("right");
    expect(gradeTransfer(input)).toBe("right");
  });

  it("keeps a separate draft per path and clears responses on an explicit repeat", () => {
    const paths: readonly TransferPath[] = ["digits", "arrays", "sharing"];
    expect(new Set(paths.map(transferKey)).size).toBe(paths.length);
    for (const path of paths) {
      expect(gradeTransfer(blankTransfer(path))).toBe("blank");
      expect(blankTransfer(path, true)).toEqual({ ...blankTransfer(path), repeated: true });
    }
  });

  it("keeps the original and worked prompts localized without the assessed vocabulary", () => {
    const protectedTerms = {
      en: /\b(?:remainders?|factors?|digit sums?|sums? of (?:the )?digits)\b/i,
      uk: /остач[а-яіїє]*|множник[а-яіїє]*|сум[а-яіїє]* цифр/i,
      ru: /остат(?:ок|к[а-я]*)|множител[а-я]*|сумм[а-я]* цифр/i,
    };
    for (const locale of ["en", "uk", "ru"] as const) {
      const phrase = transferWording(locale);
      for (const key of ["digitsStory", "arraysStory", "sharingStory", "digitsRule", "ruleEnding", "ruleAdd",
        "arrayTests", "arrayTest", "noLanterns", "digitsProof", "arraysProof", "arraysOverlap", "sharingProof", "sharingNoAdd"] as const) {
        expect(phrase(key, 67, 4, 6, 54)).not.toMatch(protectedTerms[locale]);
        expect(phrase(key, 67, 4, 6, 54)).not.toMatch(/undefined|\{\d+\}/);
      }
    }
  });
});
