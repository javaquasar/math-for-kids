import { checkBeadCount, checkFourExpression, checkTicketList } from "../math/library-construction";

export type LibraryConstructionKind = "list" | "counterexample" | "expression";
export const libraryConstructionInputLimits = { list: 500, counterexample: 120, expression: 120 };

export function constructionForLibraryProblem(id: string): LibraryConstructionKind | undefined {
  switch (id) {
    case "M020": return "list";
    case "M067": return "counterexample";
    case "M054": return "expression";
  }
}

export type LibraryConstructionDraft = { value: string; checked: boolean };
export const blankLibraryConstruction: LibraryConstructionDraft = { value: "", checked: false };

type Action = { kind: "enter"; value: string } | { kind: "check" | "reset" };

const unsupported = {
  list: /[^0-9,;\s+−-]/g,
  counterexample: /[^0-9.,\s+−-]/g,
  expression: /[^0-9().+−×÷xX·*/:\s-]/g,
};

// Keep an extra character to detect an overlong entry without grading a clipped prefix.
export function normalizeLibraryConstructionInput(kind: LibraryConstructionKind, value: string) {
  return value.slice(0, libraryConstructionInputLimits[kind] + 1).replace(unsupported[kind], "?");
}

export function editLibraryConstruction(
  kind: LibraryConstructionKind, saved: LibraryConstructionDraft | undefined, action: Action,
): LibraryConstructionDraft {
  switch (action.kind) {
    case "enter": return {
      value: normalizeLibraryConstructionInput(kind, action.value),
      checked: false,
    };
    case "check": return { ...(saved ?? blankLibraryConstruction), checked: true };
    case "reset": return blankLibraryConstruction;
  }
}

type Verdict = ReturnType<typeof checkTicketList> | ReturnType<typeof checkBeadCount> |
  ReturnType<typeof checkFourExpression>;

export type LibraryConstructionResult =
  | { kind: "correct"; work: LibraryConstructionKind }
  | { kind: Exclude<Verdict, "correct"> | "blank" | "too-long" };

export function libraryConstructionResult(
  kind: LibraryConstructionKind, draft: LibraryConstructionDraft,
): LibraryConstructionResult | undefined {
  if (!draft.checked) return undefined;
  if (draft.value.length > libraryConstructionInputLimits[kind]) return { kind: "too-long" };
  const value = draft.value.trim();
  if (!value) return { kind: "blank" };

  const result = kind === "list" ? checkTicketList(value)
    : kind === "counterexample" ? checkBeadCount(value) : checkFourExpression(value);
  return result === "correct" ? { kind: "correct", work: kind } : { kind: result };
}
