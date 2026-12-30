import {
  checkLibraryArrangement, isLibraryArrangementValue, isLibraryArrangementValues, libraryArrangementSize,
  type LibraryArrangementKind, type LibraryArrangementResult, type LibraryArrangementValues,
} from "../math/library-arrangement";

export { libraryArrangementChoices, libraryArrangementSquareLines } from "../math/library-arrangement";
export type { LibraryArrangementKind, LibraryArrangementResult } from "../math/library-arrangement";

export function arrangementForLibraryProblem(id: string): LibraryArrangementKind | undefined {
  switch (id) {
    case "M003": return "square";
    case "M038": return "letters";
  }
}

export type LibraryArrangementDraft = {
  kind: LibraryArrangementKind;
  open: boolean;
  checked: boolean;
  values: LibraryArrangementValues;
  undo: readonly LibraryArrangementValues[];
};

export type LibraryArrangementAction =
  | { kind: "open" | "close" | "check" | "undo" | "clear" }
  | { kind: "place"; position: number; value: number }
  | { kind: "remove"; position: number };

const undoLimit = 20;

function emptyValues(kind: LibraryArrangementKind): LibraryArrangementValues {
  return Array.from({ length: libraryArrangementSize[kind] }, () => null);
}

export function readLibraryArrangement(kind: LibraryArrangementKind, saved: unknown): LibraryArrangementDraft {
  if (saved && typeof saved === "object" && !Array.isArray(saved)) {
    const { kind: storedKind, open, checked, values, undo } = saved as Partial<LibraryArrangementDraft>;
    if (storedKind === kind && typeof open === "boolean" && typeof checked === "boolean" &&
      isLibraryArrangementValues(kind, values) && Array.isArray(undo) && undo.length <= undoLimit &&
      Array.from(undo).every(previous => isLibraryArrangementValues(kind, previous))) {
      return { kind, open, checked, values, undo };
    }
  }
  return { kind, open: false, checked: false, values: emptyValues(kind), undo: [] };
}

function replaceValues(draft: LibraryArrangementDraft, values: LibraryArrangementValues): LibraryArrangementDraft {
  return { ...draft, values, checked: false, undo: [...draft.undo.slice(1 - undoLimit), draft.values] };
}

export function editLibraryArrangement(
  kind: LibraryArrangementKind, saved: unknown, action: LibraryArrangementAction,
): LibraryArrangementDraft {
  const draft = readLibraryArrangement(kind, saved);
  if (action.kind === "open") return { ...draft, open: true };
  if (!draft.open) return draft;

  switch (action.kind) {
    case "close": return { ...draft, open: false };
    case "check": return { ...draft, checked: true };
    case "clear": return draft.values.some(value => value !== null)
      ? replaceValues(draft, emptyValues(kind)) : { ...draft, checked: false };
    case "undo": {
      const values = draft.undo.at(-1);
      return values ? { ...draft, values, checked: false, undo: draft.undo.slice(0, -1) } : draft;
    }
    case "place":
    case "remove": {
      const { position } = action;
      if (!Number.isInteger(position) || position < 0 || position >= draft.values.length) return draft;
      const value = action.kind === "place" ? action.value : null;
      if (action.kind === "place" && !isLibraryArrangementValue(kind, value)) return draft;
      if (draft.values[position] === value) return draft;
      const values = [...draft.values];
      values[position] = value;
      return replaceValues(draft, values);
    }
  }
}

export function libraryArrangementResult(draft: LibraryArrangementDraft): LibraryArrangementResult | undefined {
  if (!draft.open || !draft.checked) return undefined;
  return checkLibraryArrangement(draft.kind, draft.values);
}
