import type { GeometryCase } from "../content/puzzle-geometry";
import {
  boardLayout, cellKey, coverage, divideFigure, findConstruction, fitPieces, nextTurn, pieceLayout, pieceMap,
  placePiece, type Cell, type PieceId, type Pieces, type Placements, type Turns,
} from "../math/puzzle-geometry";

type Phase = "editing" | "checked" | "worked";
export type GeometryDraft = {
  marks: string[];
  cut: boolean;
  cutAttempted: boolean;
  selected: PieceId;
  rotations: Record<PieceId, Turns>;
  placements: Placements;
  anchor: Cell | null;
  hint: boolean;
  phase: Phase;
};

export const initialGeometry: GeometryDraft = {
  marks: [], cut: false, cutAttempted: false, selected: 1,
  rotations: { 1: 0, 2: 0 }, placements: { 1: null, 2: null },
  anchor: null, hint: false, phase: "editing",
};

export type GeometryAction =
  | { kind: "mark"; key: string }
  | { kind: "anchor"; cell: Cell }
  | { kind: "select"; id: PieceId }
  | { kind: "clear" | "cut" | "undo" | "turn" | "place" | "cancel" | "remove" | "check" | "hint" | "show" | "retry" };

export function editGeometry(item: GeometryCase, draft: GeometryDraft, action: GeometryAction): GeometryDraft {
  const { selected } = draft;
  switch (action.kind) {
    case "hint": return { ...draft, hint: !draft.hint };
    case "check": return { ...draft, phase: "checked" };
    case "show": return { ...draft, phase: "worked" };
    case "retry": return initialGeometry;
    case "mark": return {
      ...draft, cutAttempted: false, phase: "editing",
      marks: draft.marks.includes(action.key) ? draft.marks.filter(key => key !== action.key) : [...draft.marks, action.key],
    };
    case "clear": return { ...draft, marks: [], cutAttempted: false, phase: "editing" };
    case "cut": return {
      ...draft, cutAttempted: true, phase: "editing",
      cut: divideFigure(item.source, draft.marks).kind === "cut",
    };
    case "undo": return { ...initialGeometry, marks: draft.marks, hint: draft.hint };
    case "select":
    case "cancel": {
      const placed = draft.placements[selected];
      return {
        ...draft, selected: action.kind === "select" ? action.id : selected, anchor: null,
        phase: draft.anchor ? "editing" : draft.phase,
        rotations: draft.anchor && placed ? { ...draft.rotations, [selected]: placed.turns } : draft.rotations,
      };
    }
    case "turn": return {
      ...draft, phase: "editing", anchor: draft.anchor ?? draft.placements[selected]?.anchor ?? null,
      rotations: { ...draft.rotations, [selected]: nextTurn(draft.rotations[selected]) },
    };
    case "anchor": return { ...draft, phase: "editing", anchor: action.cell };
    case "place": return !draft.anchor ? draft : {
      ...draft, phase: "editing", anchor: null,
      placements: { ...draft.placements, [selected]: { anchor: draft.anchor, turns: draft.rotations[selected] } },
    };
    case "remove": return {
      ...draft, phase: "editing", anchor: null, placements: { ...draft.placements, [selected]: null },
    };
  }
}

export function checkGeometry(item: GeometryCase, draft: GeometryDraft) {
  if (!draft.cut) return { kind: "needsCut" } as const;
  const cut = divideFigure(item.source, draft.marks);
  if (cut.kind !== "cut") return { kind: "cutInvalid" } as const;
  if (draft.anchor) return { kind: "pendingPreview" } as const;
  const layout = coverage(item.target, cut.pieces, draft.placements);
  if (layout.invalid.length) return { kind: "invalidPlacement" } as const;
  const counts = { missing: layout.missing.length, overlap: layout.overlaps.length,
    gaps: layout.gaps.length, outside: layout.outside.length };
  return Object.values(counts).some(count => count > 0) ? { kind: "revise", ...counts } as const : { kind: "success" } as const;
}

function constructionView(item: GeometryCase, pieces: Pieces,
  placements: Placements, alternate: boolean) {
  return {
    alternate, placements,
    source: boardLayout(item.source, pieceMap(pieces)),
    target: boardLayout(item.target, coverage(item.target, pieces, placements).occupied),
  };
}

function workedConstruction(item: GeometryCase, pieces: Pieces | null, draft: GeometryDraft, passed: boolean) {
  if (pieces) {
    const fit = passed ? draft.placements : fitPieces(item.target, pieces);
    if (fit) return constructionView(item, pieces, fit, false);
  } else {
    const proposed = divideFigure(item.source, draft.marks);
    if (proposed.kind === "cut") {
      const fit = fitPieces(item.target, proposed.pieces);
      if (fit) return constructionView(item, proposed.pieces, fit, false);
    }
  }
  const example = findConstruction(item.source, item.target);
  return example ? constructionView(item, example.pieces, example.placements, draft.marks.length > 0) : null;
}

export function geometryView(item: GeometryCase, draft: GeometryDraft) {
  const cut = divideFigure(item.source, draft.marks);
  const pieces = draft.cut && cut.kind === "cut" ? cut.pieces : null;
  const cutError = draft.cutAttempted && cut.kind !== "cut" ? cut.kind : null;
  const result = draft.phase === "checked" ? checkGeometry(item, draft) : null;
  const passed = result?.kind === "success";
  const done = passed || draft.phase === "worked";
  const selectedPiece = pieces?.[draft.selected];
  const pending = draft.anchor ? { anchor: draft.anchor, turns: draft.rotations[draft.selected] } : null;
  const preview = selectedPiece && pending ? placePiece(selectedPiece, pending) : [];
  const placed = pieces ? coverage(item.target, pieces, draft.placements) : null;
  const withPreview = pieces && pending
    ? coverage(item.target, pieces, { ...draft.placements, [draft.selected]: pending }) : null;
  const previewConflict = withPreview ? withPreview.overlaps.length > 0 ||
    preview.some(cell => withPreview.outside.includes(cellKey(cell))) : false;
  return {
    cutError, pieces, result, done,
    impossible: pieces ? fitPieces(item.target, pieces) === null : false,
    source: boardLayout(item.source, pieces ? pieceMap(pieces) : new Map(draft.marks.map(key => [key, [1]]))),
    target: boardLayout(item.target, placed?.occupied, preview, pending?.anchor),
    selectedShape: selectedPiece ? pieceLayout(selectedPiece, draft.selected, draft.rotations[draft.selected]) : null,
    previewConflict,
    worked: done ? workedConstruction(item, pieces, draft, passed) : null,
  };
}
