import type { Locale } from "../content/publication";
import {
  checkLibraryGraph, isLibraryGraphEdges, isLibraryGraphMarker, libraryGraphCounts, libraryGraphEdge, sameLibraryGraphEdge,
  type LibraryGraphEdge, type LibraryGraphMarker,
} from "../math/library-graph";

export { libraryGraphMarkers } from "../math/library-graph";
export type { LibraryGraphEdge, LibraryGraphMarker } from "../math/library-graph";

export function graphForLibraryProblem(id: string): boolean {
  return id === "M022";
}

type LibraryGraphNotice = "self" | "duplicate";

export type LibraryGraphDraft = {
  open: boolean;
  checked: boolean;
  selected: LibraryGraphMarker | null;
  edges: readonly LibraryGraphEdge[];
  undo: readonly (readonly LibraryGraphEdge[])[];
  notice?: LibraryGraphNotice;
  explanations: Partial<Record<Locale, string>>;
};

export const libraryGraphExplanationLimit = 400;
const undoLimit = 20;
const locales = ["en", "uk", "ru"];

export type LibraryGraphAction =
  | { kind: "open" | "close" | "check" | "undo" | "reset" | "cancel" }
  | { kind: "select"; marker: LibraryGraphMarker }
  | { kind: "remove"; edge: LibraryGraphEdge }
  | { kind: "explain"; locale: Locale; value: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function isExplanations(value: unknown): value is LibraryGraphDraft["explanations"] {
  return isRecord(value) && Object.entries(value).every(([locale, explanation]) =>
    locales.includes(locale) && typeof explanation === "string" && explanation.length <= libraryGraphExplanationLimit,
  );
}

export function readLibraryGraph(saved: unknown): LibraryGraphDraft {
  if (isRecord(saved) && typeof saved.open === "boolean" && typeof saved.checked === "boolean" &&
    (saved.selected === null || isLibraryGraphMarker(saved.selected)) && isLibraryGraphEdges(saved.edges) &&
    (saved.notice === undefined || saved.notice === "self" || saved.notice === "duplicate") &&
    isExplanations(saved.explanations) && Array.isArray(saved.undo) && saved.undo.length <= undoLimit) {
    const history: unknown[] = Array.from(saved.undo);
    if (history.every(isLibraryGraphEdges)) return {
      open: saved.open, checked: saved.checked, selected: saved.selected, edges: saved.edges, undo: history,
      explanations: saved.explanations, notice: saved.notice,
    };
  }
  return { open: false, checked: false, selected: null, edges: [], undo: [], explanations: {} };
}

export function editLibraryGraph(saved: unknown, action: LibraryGraphAction): LibraryGraphDraft {
  const draft = readLibraryGraph(saved);
  if (action.kind === "open") return { ...draft, open: true };
  if (!draft.open) return draft;

  function record(edges: readonly LibraryGraphEdge[]): LibraryGraphDraft {
    return {
      ...draft, edges, checked: false, selected: null, notice: undefined,
      undo: [...draft.undo.slice(1 - undoLimit), draft.edges],
    };
  }

  switch (action.kind) {
    case "close": return { ...draft, open: false };
    case "check": return { ...draft, checked: true, notice: undefined };
    case "cancel": return { ...draft, selected: null, notice: undefined };
    case "undo": {
      const edges = draft.undo.at(-1);
      return edges ? {
        ...draft, edges, checked: false, selected: null, notice: undefined, undo: draft.undo.slice(0, -1),
      } : draft;
    }
    case "reset":
      return draft.edges.length ? record([]) : { ...draft, selected: null, checked: false, notice: undefined };
    case "select": {
      if (!isLibraryGraphMarker(action.marker)) return draft;
      if (!draft.selected) return { ...draft, selected: action.marker, notice: undefined };
      const edge = libraryGraphEdge(draft.selected, action.marker);
      if (!edge || draft.edges.some(other => sameLibraryGraphEdge(other, edge))) {
        return { ...draft, selected: null, notice: edge ? "duplicate" : "self" };
      }
      return record([...draft.edges, edge]);
    }
    case "remove": {
      const edges = draft.edges.filter(other => !sameLibraryGraphEdge(other, action.edge));
      return edges.length === draft.edges.length ? draft : record(edges);
    }
    case "explain": {
      if (!locales.includes(action.locale)) return draft;
      const explanations = { ...draft.explanations };
      if (action.value) explanations[action.locale] = action.value.slice(0, libraryGraphExplanationLimit);
      else delete explanations[action.locale];
      return { ...draft, explanations };
    }
  }
}

export function viewLibraryGraph(draft: LibraryGraphDraft) {
  const counts = libraryGraphCounts(draft.edges);
  return {
    ...counts,
    result: draft.open && draft.checked ? checkLibraryGraph(counts) : undefined,
    canReset: draft.edges.length > 0 || draft.selected !== null || draft.checked || draft.notice !== undefined,
  };
}
