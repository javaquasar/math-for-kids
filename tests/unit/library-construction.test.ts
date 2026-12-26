import { describe, expect, it } from "vitest";
import { constructionFeedback, constructionWords } from "../../src/content/library-construction-copy";
import { blankLibraryDraft, editLibraryDraft } from "../../src/learning/library";
import {
  blankLibraryConstruction, constructionForLibraryProblem, editLibraryConstruction,
  libraryConstructionInputLimits, libraryConstructionResult, normalizeLibraryConstructionInput,
  type LibraryConstructionKind,
} from "../../src/learning/library-construction";

function result(kind: LibraryConstructionKind, value: string) {
  const draft = editLibraryConstruction(kind, undefined, { kind: "enter", value });
  return libraryConstructionResult(kind, editLibraryConstruction(kind, draft, { kind: "check" }));
}

describe("optional library constructions", () => {
  it("only offers checks on the three assigned library problems", () => {
    expect(constructionForLibraryProblem("M020")).toBe("list");
    expect(constructionForLibraryProblem("M067")).toBe("counterexample");
    expect(constructionForLibraryProblem("M054")).toBe("expression");
    expect(constructionForLibraryProblem("M071")).toBeUndefined();
  });

  it("accepts every ticket in either order and identifies a partial list or repetition", () => {
    expect(result("list", "966; 660, 366\n666 663\t669")).toEqual({ kind: "correct", work: "list" });
    expect(result("list", "669 663 666 366 660 966")?.kind).toBe("correct");
    expect(result("list", "966, 660")?.kind).toBe("list-incomplete");
    expect(result("list", "666, 666")?.kind).toBe("list-duplicate");
    expect(result("list", "366, 660 663 666 669; 966 666")?.kind).toBe("list-duplicate");
  });

  it.each(["066", "66", "0660", "606", "661", "666.0", "366,,660", ",366", "366;"])(
    "rejects the invalid ticket list %s",
    value => expect(result("list", value)?.kind).toBe("list-invalid"),
  );

  it("checks all three tray sizes and accepts different positive exceptions", () => {
    expect(result("counterexample", "36")).toEqual({ kind: "correct", work: "counterexample" });
    expect(result("counterexample", " 00108 ")?.kind).toBe("correct");
    expect(result("counterexample", "72")?.kind).toBe("counter-all-three");
    expect(result("counterexample", "18")?.kind).toBe("counter-only-18");
    expect(result("counterexample", "24")?.kind).toBe("counter-only-12");
    expect(result("counterexample", "25")?.kind).toBe("counter-neither");
    const largeMultiple = 10n ** 114n * 72n;
    expect(result("counterexample", String(largeMultiple + 36n))?.kind).toBe("correct");
    expect(result("counterexample", String(largeMultiple))?.kind).toBe("counter-all-three");
  });

  it.each(["0", "000", "-36", "+36", "36.0", "3 6", "3.6e1", "٣٦"])(
    "rejects the invalid bead count %s",
    value => expect(result("counterexample", value)?.kind).toBe("counter-invalid"),
  );

  it.each(["(4 + 4) ÷ 4", "(4+4)/4", " ((4) + (4)) : (4) ", "\n( 4 + 4 )/4\t"])(
    "accepts the expression %s",
    value => expect(result("expression", value)).toEqual({ kind: "correct", work: "expression" }),
  );

  it.each(["*", "×", "·", "x", "X"])("accepts %s as a multiplication sign", sign => {
    expect(result("expression", `4 ${sign} 4 / 4`)?.kind).toBe("expression-wrong-value");
  });

  it.each(["-", "−"])("accepts %s as a subtraction sign", sign => {
    expect(result("expression", `4/(4${sign}4)`)?.kind).toBe("expression-zero-division");
  });

  it.each([
    ["4+4/4", "expression-wrong-value"],
    ["4/(4+4)", "expression-wrong-value"],
    ["4/(4-4)", "expression-zero-division"],
    ["4+4", "expression-count"],
    ["4+4+4+4", "expression-count"],
    ["(44+4)/4", "expression-digits"],
    ["(4+5)/4", "expression-digits"],
    ["(04+4)/4", "expression-digits"],
    ["(4+4)/4.4", "expression-syntax"],
    ["(4+4)/4=2", "expression-digits"],
    ["(4+4/4", "expression-syntax"],
    ["4 ++4 / 4", "expression-syntax"],
    ["4(4+4)", "expression-syntax"],
    ["4 4 4", "expression-syntax"],
    ["4**4/4", "expression-syntax"],
    ["4+4/4!", "expression-syntax"],
    ["+4+4/4", "expression-syntax"],
    ["4+4/4)", "expression-syntax"],
  ])("diagnoses %s as %s", (value, code) => expect(result("expression", value)?.kind).toBe(code));

  it("requires a deliberate check and keeps the optional attempt independent of the regular answer", () => {
    const initial = editLibraryDraft(6, blankLibraryDraft, { kind: "enter", value: "5" });
    const kind = "list";
    const pending = editLibraryConstruction(kind, initial.construction, { kind: "enter", value: "366\n660" });
    expect(libraryConstructionResult(kind, pending)).toBeUndefined();

    const checked = editLibraryConstruction(kind, pending, { kind: "check" });
    const stored = JSON.parse(JSON.stringify({ ...initial, construction: checked, constructionOpen: true })) as
      typeof initial;
    const outcome = libraryConstructionResult(kind, stored.construction ?? blankLibraryConstruction);
    expect(outcome).toEqual({ kind: "list-incomplete" });
    expect(stored.value).toBe("5");
    expect(stored.phase).toBe("editing");

    const refreshed = editLibraryConstruction(kind, stored.construction, { kind: "enter", value: "366\n660\n663" });
    expect(libraryConstructionResult(kind, refreshed)).toBeUndefined();
    expect(editLibraryConstruction(kind, refreshed, { kind: "reset" })).toEqual(blankLibraryConstruction);
    expect(editLibraryDraft(6, stored, { kind: "retry" })).toBe(blankLibraryDraft);
  });

  it("keeps mathematical work but rejects unsupported or overlong input without grading a clipped prefix", () => {
    expect(normalizeLibraryConstructionInput("expression", "(4 + 4) : 4")).toBe("(4 + 4) : 4");
    expect(normalizeLibraryConstructionInput("list", "366 квиток")).toBe("366 ??????");
    expect(result("list", "366 квиток")?.kind).toBe("list-invalid");
    expect(result("counterexample", "   ")?.kind).toBe("blank");
    for (const [kind, value] of [
      ["list", "366 660 663 666 669 966"], ["counterexample", "36"], ["expression", "(4+4)/4"],
    ] as const) {
      expect(result(kind, value.padEnd(libraryConstructionInputLimits[kind], " "))?.kind).toBe("correct");
      expect(result(kind, value.padEnd(libraryConstructionInputLimits[kind] + 1, " "))?.kind).toBe("too-long");
    }
  });

  it("uses the chosen edition without disclosing tickets or recall words in list feedback", () => {
    const outcomes = [
      result("list", "366"),
      result("list", "366;366"),
      result("list", "066"),
      result("list", "366 660 663 666 669 966"),
    ];
    const protectedWords = {
      en: /\b(remainder|factor|digit sum|sum of (the )?digits)\b/i,
      uk: /остач|залишок|множник|сума цифр/i,
      ru: /остаток|множител|сумма цифр/i,
    };
    for (const locale of ["en", "uk", "ru"] as const) {
      expect(constructionWords(locale, "counterexample")).not.toMatch(/36|72|108|counterexample|контрприклад|контрпример/);
      const feedback = outcomes.map(outcome => outcome && constructionFeedback(locale, outcome)).join(" ");
      expect(feedback).not.toMatch(/\b(366|660|663|666|669|966|6)\b/);
      expect(feedback).not.toMatch(protectedWords[locale]);
    }
  });
});
