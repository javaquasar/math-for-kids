import type { LibraryProblem } from "../content/library";
import {
  checkLibraryAssembly, checkLibraryCentreCuts, checkLibraryMeasurement, isLibraryAssemblyPlacements, isLibraryCentreCuts,
  libraryAssemblyOriginalPieces, libraryAssemblyPieces, libraryAssemblyTransform, libraryCentreCuts, sameLibraryAssemblyPlacement,
  type LibraryAssemblyNumberField, type LibraryAssemblyOperation, type LibraryAssemblyPiece, type LibraryAssemblyPlacement,
  type LibraryAssemblyPlacements, type LibraryAssemblyResult, type LibraryCentreCut, type LibraryCentreResult,
  type LibraryMeasurementAnswer, type LibraryMeasurementResult,
} from "../math/library-geometry";

export {
  libraryAssemblyPieces, libraryAssemblyScale, libraryAssemblySize, libraryAssemblyTransform, libraryAssemblyView,
  libraryCentreCuts, libraryCentreSectors,
} from "../math/library-geometry";
export type {
  LibraryAssemblyNumberField, LibraryAssemblyOperation, LibraryAssemblyPiece, LibraryAssemblyPlacement,
  LibraryCentreCorner, LibraryCentreCut, LibraryCentreEdge, LibraryMeasurementResult, LibraryMeasurementVerdict,
} from "../math/library-geometry";

const assemblyRows = ["A A A A", "A A A A", "B B B B", "B B B B"];
const centreRows = ["A──────B", "│      │", "│  O   │", "│      │", "D──────C"];

export type LibraryGeometryKind = "assembly" | "centre";

export function geometryForLibraryProblem({ id, figure }: Pick<LibraryProblem, "id" | "figure">): LibraryGeometryKind | undefined {
  if (id === "M100" && figure?.kind === "grid" && sameRows(figure.rows, assemblyRows)) return "assembly";
  if (id === "M109" && figure?.kind === "diagram" && sameRows(figure.rows, centreRows)) return "centre";
}

function sameRows(rows: readonly string[], expected: readonly string[]): boolean {
  return rows.length === expected.length && expected.every((row, position) => rows[position] === row);
}

type MeasurementDraft = LibraryMeasurementAnswer & { checked: boolean };
type AssemblyWork = { cut: boolean; selected: LibraryAssemblyPiece; pieces: LibraryAssemblyPlacements; measurement: MeasurementDraft };
type CentreWork = { cuts: readonly LibraryCentreCut[] };
type Flags = { open: boolean; checked: boolean };
export type LibraryAssemblyDraft = AssemblyWork & Flags & { kind: "assembly"; undo: readonly AssemblyWork[] };
export type LibraryCentreDraft = CentreWork & Flags & { kind: "centre"; undo: readonly CentreWork[] };
export type LibraryGeometryDraft = LibraryAssemblyDraft | LibraryCentreDraft;

export type LibraryGeometryAction =
  | { kind: "open" | "close" | "check" | "undo" | "clear" | "cut" | "checkMeasurement" }
  | { kind: "selectPiece"; piece: LibraryAssemblyPiece }
  | { kind: "transform"; piece: LibraryAssemblyPiece; operation: LibraryAssemblyOperation }
  | { kind: "toggleCut"; cut: LibraryCentreCut }
  | { kind: "enterMeasurement"; field: LibraryAssemblyNumberField; value: string };

export type LibraryGeometryResult =
  | Exclude<LibraryAssemblyResult, { kind: "rectangle" }>
  | LibraryCentreResult
  | { kind: "uncut" }
  | { kind: "rectangle" };

const undoLimit = 20;
const inputLimit = 64;
const unsupportedNumberInput = /[^0-9.,\s+−?-]/gu;

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function normalizeMeasurement(input: string): string {
  const bounded = input.length > inputLimit ? input.slice(0, inputLimit - 1) + "?" : input;
  return bounded.replace(unsupportedNumberInput, "?");
}

function isSafeNumberInput(value: unknown): value is string {
  return typeof value === "string" && value === normalizeMeasurement(value);
}

function copyPlacement({ row, column, orientation }: LibraryAssemblyPlacement): LibraryAssemblyPlacement {
  return { row, column, orientation };
}

function copyAssemblyWork({ cut, selected, pieces, measurement }: AssemblyWork): AssemblyWork {
  const { cells, cm, checked } = measurement;
  return { cut, selected, pieces: { A: copyPlacement(pieces.A), B: copyPlacement(pieces.B) }, measurement: { cells, cm, checked } };
}

function emptyAssemblyWork(): AssemblyWork {
  return copyAssemblyWork({
    cut: false, selected: "A", pieces: libraryAssemblyOriginalPieces, measurement: { cells: "", cm: "", checked: false },
  });
}

function copyCentreWork({ cuts }: CentreWork): CentreWork {
  return { cuts: libraryCentreCuts.filter(cut => cuts.includes(cut)) };
}

function isAssemblyWork(value: unknown): value is AssemblyWork {
  if (!isRecord(value) || typeof value.cut !== "boolean" || !isLibraryAssemblyPlacements(value.pieces) ||
    !isRecord(value.measurement)) return false;
  const { cut, selected, pieces, measurement: { cells, cm, checked } } = value;
  if ((selected !== "A" && selected !== "B") || !isSafeNumberInput(cells) || !isSafeNumberInput(cm) ||
    typeof checked !== "boolean") return false;
  return cut || (selected === "A" && !cells && !cm && !checked && libraryAssemblyPieces.every(piece =>
    sameLibraryAssemblyPlacement(pieces[piece], libraryAssemblyOriginalPieces[piece]),
  ));
}

function isAssemblyHistory(value: unknown): value is AssemblyWork {
  return isAssemblyWork(value) && !value.measurement.checked;
}

function isCentreWork(value: unknown): value is CentreWork {
  return isRecord(value) && isLibraryCentreCuts(value.cuts);
}

function checkedRectangle(draft: AssemblyWork & Pick<Flags, "checked">) {
  if (!draft.cut || !draft.checked) return undefined;
  const result = checkLibraryAssembly(draft.pieces);
  return result.kind === "rectangle" ? result : undefined;
}

export function readLibraryGeometry(kind: LibraryGeometryKind, saved: unknown): LibraryGeometryDraft {
  if (isRecord(saved) && saved.kind === kind && typeof saved.open === "boolean" && typeof saved.checked === "boolean" &&
    Array.isArray(saved.undo) && saved.undo.length <= undoLimit) {
    const { open, checked } = saved;
    const history: unknown[] = Array.from(saved.undo);
    if (kind === "assembly" && isAssemblyWork(saved) && history.every(isAssemblyHistory) &&
      (!saved.measurement.checked || checkedRectangle({ ...saved, checked }))) {
      return { kind, open, checked, ...copyAssemblyWork(saved), undo: history.map(copyAssemblyWork) };
    }
    if (kind === "centre" && isCentreWork(saved) && history.every(isCentreWork)) {
      return { kind, open, checked, ...copyCentreWork(saved), undo: history.map(copyCentreWork) };
    }
  }

  const flags = { open: false, checked: false, undo: [] };
  return kind === "assembly" ? { kind, ...flags, ...emptyAssemblyWork() } : { kind, ...flags, cuts: [] };
}

function recordAssembly(draft: LibraryAssemblyDraft, work: AssemblyWork): LibraryAssemblyDraft {
  const { cut, selected, pieces, measurement } = draft;
  const snapshot = { cut, selected, pieces, measurement: { ...measurement, checked: false } };
  return { ...draft, ...work, checked: false, undo: [...draft.undo.slice(1 - undoLimit), snapshot] };
}

function recordCentre(draft: LibraryCentreDraft, cuts: readonly LibraryCentreCut[]): LibraryCentreDraft {
  return { ...draft, cuts, checked: false, undo: [...draft.undo.slice(1 - undoLimit), { cuts: draft.cuts }] };
}

function editAssembly(draft: LibraryAssemblyDraft, action: LibraryGeometryAction): LibraryAssemblyDraft {
  switch (action.kind) {
    case "cut":
      return draft.cut ? draft : recordAssembly(draft, {
        cut: true, selected: draft.selected, pieces: draft.pieces, measurement: draft.measurement,
      });
    case "selectPiece":
      return draft.cut && libraryAssemblyPieces.includes(action.piece) ? { ...draft, selected: action.piece } : draft;
    case "transform": {
      const { piece, operation } = action;
      if (!draft.cut || !libraryAssemblyPieces.includes(piece)) return draft;
      const placement = libraryAssemblyTransform(draft.pieces[piece], operation);
      return placement ? recordAssembly(draft, {
        cut: true, selected: draft.selected, pieces: { ...draft.pieces, [piece]: placement },
        measurement: { ...draft.measurement, checked: false },
      }) : draft;
    }
    case "enterMeasurement":
      if (!canMeasureLibraryAssembly(draft) || (action.field !== "cells" && action.field !== "cm")) return draft;
      return { ...draft, measurement: { ...draft.measurement, [action.field]: normalizeMeasurement(action.value), checked: false } };
    case "checkMeasurement":
      return canMeasureLibraryAssembly(draft) ? { ...draft, measurement: { ...draft.measurement, checked: true } } : draft;
    case "clear":
      return draft.cut ? recordAssembly(draft, emptyAssemblyWork()) : { ...draft, checked: false };
    case "undo": {
      const previous = draft.undo.at(-1);
      return previous ? { ...draft, ...previous, checked: false, undo: draft.undo.slice(0, -1) } : draft;
    }
    default: return draft;
  }
}

function editCentre(draft: LibraryCentreDraft, action: LibraryGeometryAction): LibraryCentreDraft {
  switch (action.kind) {
    case "toggleCut": {
      const { cut } = action;
      if (!libraryCentreCuts.includes(cut)) return draft;
      const selected = draft.cuts.includes(cut);
      const cuts = libraryCentreCuts.filter(option => option === cut ? !selected : draft.cuts.includes(option));
      return recordCentre(draft, cuts);
    }
    case "clear":
      return draft.cuts.length ? recordCentre(draft, []) : { ...draft, checked: false };
    case "undo": {
      const previous = draft.undo.at(-1);
      return previous ? { ...draft, cuts: previous.cuts, checked: false, undo: draft.undo.slice(0, -1) } : draft;
    }
    default: return draft;
  }
}

export function editLibraryGeometry(
  kind: LibraryGeometryKind, saved: unknown, action: LibraryGeometryAction,
): LibraryGeometryDraft {
  const draft = readLibraryGeometry(kind, saved);
  if (action.kind === "open") return { ...draft, open: true };
  if (!draft.open) return draft;
  if (action.kind === "close") return { ...draft, open: false };
  if (action.kind === "check") return { ...draft, checked: true };
  return draft.kind === "assembly" ? editAssembly(draft, action) : editCentre(draft, action);
}

export function libraryGeometryResult(draft: LibraryGeometryDraft): LibraryGeometryResult | undefined {
  if (!draft.open || !draft.checked) return undefined;
  if (draft.kind === "centre") return checkLibraryCentreCuts(draft.cuts);
  if (!draft.cut) return { kind: "uncut" };
  const result = checkLibraryAssembly(draft.pieces);
  return result.kind === "rectangle" ? { kind: "rectangle" } : result;
}

export function canMeasureLibraryAssembly(draft: LibraryGeometryDraft): boolean {
  return draft.kind === "assembly" && draft.open && checkedRectangle(draft) !== undefined;
}

export function libraryMeasurementResult(draft: LibraryGeometryDraft): LibraryMeasurementResult | undefined {
  if (draft.kind !== "assembly" || !draft.open || !draft.measurement.checked) return undefined;
  const rectangle = checkedRectangle(draft);
  return rectangle ? checkLibraryMeasurement(draft.measurement, rectangle.longSide) : undefined;
}
