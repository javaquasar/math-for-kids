import { readLibraryInteger } from "./library";

export const libraryAssemblySize = 8;
export const libraryAssemblyScale = 2;
export const libraryAssemblyPieces = ["A", "B"] as const;

export type LibraryAssemblyPiece = typeof libraryAssemblyPieces[number];
export type LibraryAssemblyNumberField = "cells" | "cm";
export type LibraryAssemblyOperation = "up" | "down" | "left" | "right" | "rotate";

type AssemblyPoint = { row: number; column: number };
export type LibraryAssemblyPlacement = AssemblyPoint & { orientation: "horizontal" | "vertical" };
export type LibraryAssemblyPlacements = Readonly<Record<LibraryAssemblyPiece, LibraryAssemblyPlacement>>;
type AssemblyBounds = LibraryAssemblyPlacement & { width: number; height: number };
type AssemblyCell = AssemblyPoint & { pieces: readonly LibraryAssemblyPiece[] };

export const libraryAssemblyOriginalPieces: LibraryAssemblyPlacements = {
  A: { row: 1, column: 1, orientation: "horizontal" },
  B: { row: 3, column: 1, orientation: "horizontal" },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function pieceBounds(placement: LibraryAssemblyPlacement): AssemblyBounds {
  const horizontal = placement.orientation === "horizontal";
  return { ...placement, width: horizontal ? 4 : 2, height: horizontal ? 2 : 4 };
}

function isAssemblyPlacement(placement: unknown): placement is LibraryAssemblyPlacement {
  if (!isRecord(placement)) return false;
  const { row, column, orientation } = placement;
  if (typeof row !== "number" || typeof column !== "number" || !Number.isInteger(row) || !Number.isInteger(column) ||
    (orientation !== "horizontal" && orientation !== "vertical")) return false;
  const { width, height } = pieceBounds({ row, column, orientation });
  return row >= 1 && column >= 1 && row + height - 1 <= libraryAssemblySize && column + width - 1 <= libraryAssemblySize;
}

export function isLibraryAssemblyPlacements(placements: unknown): placements is LibraryAssemblyPlacements {
  return isRecord(placements) && libraryAssemblyPieces.every(piece => isAssemblyPlacement(placements[piece]));
}

export function sameLibraryAssemblyPlacement(left: LibraryAssemblyPlacement, right: LibraryAssemblyPlacement): boolean {
  return left.row === right.row && left.column === right.column && left.orientation === right.orientation;
}

export function libraryAssemblyTransform(
  placement: LibraryAssemblyPlacement, operation: LibraryAssemblyOperation,
): LibraryAssemblyPlacement | undefined {
  let { row, column, orientation } = placement;
  switch (operation) {
    case "up": row--; break;
    case "down": row++; break;
    case "left": column--; break;
    case "right": column++; break;
    case "rotate": orientation = orientation === "horizontal" ? "vertical" : "horizontal"; break;
    default: return undefined;
  }
  const next = { row, column, orientation };
  return isAssemblyPlacement(next) ? next : undefined;
}

function cellInPiece({ row, column }: AssemblyPoint, piece: AssemblyBounds): boolean {
  return row >= piece.row && row < piece.row + piece.height &&
    column >= piece.column && column < piece.column + piece.width;
}

export function libraryAssemblyView(pieces: LibraryAssemblyPlacements): {
  placements: Readonly<Record<LibraryAssemblyPiece, AssemblyBounds>>;
  cells: readonly AssemblyCell[];
  overlap: readonly AssemblyPoint[];
} {
  const placements = { A: pieceBounds(pieces.A), B: pieceBounds(pieces.B) };
  const cells = Array.from({ length: libraryAssemblySize ** 2 }, (_, index) => {
    const point = { row: Math.floor(index / libraryAssemblySize) + 1, column: index % libraryAssemblySize + 1 };
    return { ...point, pieces: libraryAssemblyPieces.filter(piece => cellInPiece(point, placements[piece])) };
  });
  const overlap = cells.filter(cell => cell.pieces.length > 1).map(({ row, column }) => ({ row, column }));
  return { placements, cells, overlap };
}

export type LibraryAssemblyResult =
  | { kind: "overlap" | "gap"; cells: readonly AssemblyPoint[] }
  | { kind: "square" }
  | { kind: "rectangle"; longSide: number };

export function checkLibraryAssembly(pieces: LibraryAssemblyPlacements): LibraryAssemblyResult {
  const { cells, overlap } = libraryAssemblyView(pieces);
  if (overlap.length) return { kind: "overlap", cells: overlap };

  const occupied = cells.filter(cell => cell.pieces.length);
  const rows = occupied.map(cell => cell.row);
  const columns = occupied.map(cell => cell.column);
  const top = Math.min(...rows);
  const bottom = Math.max(...rows);
  const left = Math.min(...columns);
  const right = Math.max(...columns);
  const gaps = cells.filter(cell => !cell.pieces.length && cell.row >= top && cell.row <= bottom &&
    cell.column >= left && cell.column <= right).map(({ row, column }) => ({ row, column }));
  if (gaps.length) return { kind: "gap", cells: gaps };

  const width = right - left + 1;
  const height = bottom - top + 1;
  return width === height ? { kind: "square" } : { kind: "rectangle", longSide: Math.max(width, height) };
}

export type LibraryMeasurementVerdict = "blank" | "invalid" | "incorrect" | "correct";
export type LibraryMeasurementResult = Readonly<Record<LibraryAssemblyNumberField, LibraryMeasurementVerdict>>;
export type LibraryMeasurementAnswer = Readonly<Record<LibraryAssemblyNumberField, string>>;

function checkLength(input: string, expected: number): LibraryMeasurementVerdict {
  const text = input.trim();
  if (!text) return "blank";
  const length = readLibraryInteger(text);
  if (length === null) return "invalid";
  return length === expected ? "correct" : "incorrect";
}

export function checkLibraryMeasurement(measurement: LibraryMeasurementAnswer, longSide: number): LibraryMeasurementResult {
  return { cells: checkLength(measurement.cells, longSide), cm: checkLength(measurement.cm, longSide * libraryAssemblyScale) };
}

export const libraryCentreCuts = ["OA", "OB", "OC", "OD"] as const;
export type LibraryCentreCut = typeof libraryCentreCuts[number];

const sectors = [
  { edge: "AB", corners: ["A", "B"], cuts: ["OA", "OB"] },
  { edge: "BC", corners: ["B", "C"], cuts: ["OB", "OC"] },
  { edge: "CD", corners: ["C", "D"], cuts: ["OC", "OD"] },
  { edge: "DA", corners: ["D", "A"], cuts: ["OD", "OA"] },
] as const;

export type LibraryCentreEdge = typeof sectors[number]["edge"];
export type LibraryCentreCorner = typeof sectors[number]["corners"][number];

export function isLibraryCentreCuts(value: unknown): value is readonly LibraryCentreCut[] {
  return Array.isArray(value) && value.length <= libraryCentreCuts.length &&
    Array.from(value).every(cut => libraryCentreCuts.includes(cut)) && new Set(value).size === value.length;
}

export function libraryCentreSectors(cuts: readonly LibraryCentreCut[]): readonly {
  edge: LibraryCentreEdge; corners: readonly [LibraryCentreCorner, LibraryCentreCorner]; complete: boolean;
}[] {
  return sectors.map(sector => ({ edge: sector.edge, corners: sector.corners, complete: sector.cuts.every(cut => cuts.includes(cut)) }));
}

export type LibraryCentreResult =
  | { kind: "complete-cuts" }
  | { kind: "incomplete-cuts"; conflict: "centre-on-edge" | "unfinished"; missing: readonly LibraryCentreEdge[] };

export function checkLibraryCentreCuts(cuts: readonly LibraryCentreCut[]): LibraryCentreResult {
  const missing = libraryCentreSectors(cuts).filter(sector => !sector.complete).map(sector => sector.edge);
  if (missing.length === 0) return { kind: "complete-cuts" };

  const straightAcross = (cuts.includes("OA") && cuts.includes("OC")) || (cuts.includes("OB") && cuts.includes("OD"));
  return { kind: "incomplete-cuts", conflict: straightAcross ? "centre-on-edge" : "unfinished", missing };
}
