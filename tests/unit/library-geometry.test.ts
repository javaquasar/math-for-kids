import { expect, test } from "vitest";
import type { LibraryFigure } from "../../src/content/library";
import { blankLibraryDraft, editLibraryDraft, type LibraryDraft } from "../../src/learning/library";
import { libraryDraftKey, readLibraryDraft } from "../../src/learning/library-answer-edits";
import {
  canMeasureLibraryAssembly, editLibraryGeometry, geometryForLibraryProblem, libraryGeometryResult, libraryMeasurementResult,
  readLibraryGeometry, type LibraryGeometryAction,
} from "../../src/learning/library-geometry";
import {
  checkLibraryAssembly, checkLibraryCentreCuts, isLibraryAssemblyPlacements, isLibraryCentreCuts,
  libraryAssemblyOriginalPieces, libraryAssemblyTransform, libraryAssemblyView, libraryCentreSectors,
  type LibraryAssemblyPlacement, type LibraryCentreCut,
} from "../../src/math/library-geometry";
import { blankProfile } from "../../src/storage/learner";

const open = { kind: "open" } as const;
const cut = { kind: "cut" } as const;
const check = { kind: "check" } as const;
const undo = { kind: "undo" } as const;
const clear = { kind: "clear" } as const;
const measure = { kind: "checkMeasurement" } as const;
const transform = (
  piece: Extract<LibraryGeometryAction, { kind: "transform" }>["piece"],
  operation: Extract<LibraryGeometryAction, { kind: "transform" }>["operation"],
) => ({ kind: "transform", piece, operation }) as const;
const toggle = (ray: LibraryCentreCut) => ({ kind: "toggleCut", cut: ray }) as const;
const enter = (field: "cells" | "cm", value: string) => ({ kind: "enterMeasurement", field, value }) as const;

function assembly(saved: unknown, ...actions: LibraryGeometryAction[]) {
  let draft = readLibraryGeometry("assembly", saved);
  for (const action of actions) draft = editLibraryGeometry("assembly", draft, action);
  if (draft.kind !== "assembly") throw new Error("Expected piece assembly");
  return draft;
}

function centre(saved: unknown, ...actions: LibraryGeometryAction[]) {
  let draft = readLibraryGeometry("centre", saved);
  for (const action of actions) draft = editLibraryGeometry("centre", draft, action);
  if (draft.kind !== "centre") throw new Error("Expected centre cuts");
  return draft;
}

const horizontal = (row: number, column: number): LibraryAssemblyPlacement => ({ row, column, orientation: "horizontal" });
const vertical = (row: number, column: number): LibraryAssemblyPlacement => ({ row, column, orientation: "vertical" });
const horizontalMoves = [
  transform("B", "up"), transform("B", "up"), transform("B", "right"),
  transform("B", "right"), transform("B", "right"), transform("B", "right"),
] as const;

test("binds geometry to the exact original figure kind, rows and case", () => {
  const grid: LibraryFigure = { kind: "grid", rows: ["A A A A", "A A A A", "B B B B", "B B B B"], alt: "Grid" };
  const diagram: LibraryFigure = {
    kind: "diagram", rows: ["A──────B", "│      │", "│  O   │", "│      │", "D──────C"], alt: "Square",
  };
  expect(geometryForLibraryProblem({ id: "M100", figure: grid })).toBe("assembly");
  expect(geometryForLibraryProblem({ id: "M109", figure: diagram })).toBe("centre");
  expect(geometryForLibraryProblem({ id: "M100" })).toBeUndefined();
  expect(geometryForLibraryProblem({ id: "M109", figure: grid })).toBeUndefined();
  expect(geometryForLibraryProblem({ id: "M108", figure: diagram })).toBeUndefined();
  expect(geometryForLibraryProblem({ id: "M100", figure: { ...grid, kind: "diagram" } })).toBeUndefined();
  expect(geometryForLibraryProblem({ id: "M100", figure: { ...grid, rows: grid.rows.slice(1) } })).toBeUndefined();
  expect(geometryForLibraryProblem({ id: "M109", figure: { ...diagram, rows: [...diagram.rows].reverse() } })).toBeUndefined();
  expect(blankLibraryDraft.geometry).toBeUndefined();
});

test("derives shared one-based placements and shows overlap during legal stepwise moves", () => {
  const initial = assembly(undefined, open);
  expect(initial.pieces).toEqual({ A: horizontal(1, 1), B: horizontal(3, 1) });
  expect(assembly(initial, transform("B", "up"))).toEqual(initial);
  expect(libraryGeometryResult(assembly(initial, check))).toEqual({ kind: "uncut" });

  const joined = assembly(initial, cut, check);
  expect(libraryGeometryResult(joined)).toEqual({ kind: "square" });
  expect(assembly(joined, transform("A", "up"))).toEqual(joined);
  expect(assembly(joined, transform("A", "left"))).toEqual(joined);
  const selected = assembly(joined, { kind: "selectPiece", piece: "B" });
  expect(selected.selected).toBe("B");
  expect(selected.undo).toEqual(joined.undo);
  expect(libraryGeometryResult(selected)).toEqual({ kind: "square" });
  expect(assembly(JSON.parse(JSON.stringify(selected)), { kind: "close" }, open).selected).toBe("B");
  const moved = assembly(selected, transform("B", "up"));
  const view = libraryAssemblyView(moved.pieces);
  expect(view.cells).toHaveLength(64);
  expect(view.placements.B).toEqual({ ...horizontal(2, 1), width: 4, height: 2 });
  expect(view.cells.find(cell => cell.row === 2 && cell.column === 3)?.pieces).toEqual(["A", "B"]);
  expect(view.overlap).toEqual([1, 2, 3, 4].map(column => ({ row: 2, column })));
  expect(libraryGeometryResult(moved)).toBeUndefined();
  expect(libraryGeometryResult(assembly(moved, check))).toEqual({ kind: "overlap", cells: view.overlap });
  expect(libraryAssemblyTransform(horizontal(7, 1), "rotate")).toBeUndefined();
  expect(libraryAssemblyTransform(horizontal(1, 5), "right")).toBeUndefined();
  expect(libraryAssemblyTransform(vertical(5, 1), "down")).toBeUndefined();
  expect(libraryAssemblyTransform(horizontal(3, 5), "rotate")).toEqual(vertical(3, 5));
  expect(libraryAssemblyTransform(vertical(3, 5), "rotate")).toEqual(horizontal(3, 5));
});

test("distinguishes gaps and offset joins by actual missing cells", () => {
  expect(checkLibraryAssembly({ A: horizontal(1, 1), B: horizontal(4, 1) })).toEqual({
    kind: "gap", cells: [1, 2, 3, 4].map(column => ({ row: 3, column })),
  });
  const result = checkLibraryAssembly({ A: horizontal(1, 1), B: horizontal(2, 5) });
  expect(result.kind).toBe("gap");
  if (result.kind === "gap") {
    expect(result.cells).toHaveLength(8);
    expect(result.cells).toContainEqual({ row: 1, column: 8 });
    expect(result.cells).toContainEqual({ row: 3, column: 1 });
  }
});

test("rejects overlap and uncovered cells even when the bounding square has area 16", () => {
  const pieces = { A: horizontal(1, 1), B: vertical(1, 3) };
  expect(checkLibraryAssembly(pieces)).toEqual({
    kind: "overlap", cells: [{ row: 1, column: 3 }, { row: 1, column: 4 }, { row: 2, column: 3 }, { row: 2, column: 4 }],
  });
});

test("agrees with an independent occupied-cell model for all 4,900 in-bounds piece pairs", () => {
  const placements = [];
  for (const [width, height] of [[4, 2], [2, 4]]) {
    for (let top = 0; top + height <= 8; top++) for (let left = 0; left + width <= 8; left++) {
      const area = new Set<number>();
      for (let row = top; row < top + height; row++) for (let col = left; col < left + width; col++) area.add(8 * row + col);
      const placement = width === 4 ? horizontal(top + 1, left + 1) : vertical(top + 1, left + 1);
      placements.push({ placement, area });
    }
  }

  let successes = 0;
  let squares = 0;
  for (const first of placements) for (const second of placements) {
    const combined = new Set([...first.area, ...second.area]);
    const usedRows = [...combined].map(cell => Math.floor(cell / 8));
    const usedColumns = [...combined].map(cell => cell % 8);
    const height = Math.max(...usedRows) - Math.min(...usedRows) + 1;
    const width = Math.max(...usedColumns) - Math.min(...usedColumns) + 1;
    const expected = combined.size < 16 ? "overlap" :
      combined.size !== height * width ? "gap" : width === height ? "square" : "rectangle";
    const pieces = { A: first.placement, B: second.placement };
    const result = checkLibraryAssembly(pieces);
    if (result.kind !== expected) throw new Error("Wrong classification for " + JSON.stringify(pieces));
    if (result.kind === "rectangle") {
      if (result.longSide !== 8) throw new Error("Wrong longer side for " + JSON.stringify(pieces));
      successes++;
    }
    if (result.kind === "square") squares++;
  }
  expect(placements.length ** 2).toBe(4900);
  expect(successes).toBe(28);
  expect(squares).toBe(100);
});

test("accepts translated, label-swapped horizontal and vertical rectangles", () => {
  for (const pieces of [
    { A: horizontal(6, 5), B: horizontal(6, 1) },
    { A: horizontal(5, 1), B: horizontal(5, 5) },
    { A: vertical(5, 7), B: vertical(1, 7) },
    { A: vertical(1, 6), B: vertical(5, 6) },
  ]) expect(checkLibraryAssembly(pieces)).toEqual({ kind: "rectangle", longSide: 8 });

  const rotated = assembly(undefined, open, cut, transform("A", "rotate"), transform("B", "rotate"),
    transform("B", "down"), transform("B", "down"), check);
  expect(rotated.pieces).toEqual({ A: vertical(1, 1), B: vertical(5, 1) });
  expect(libraryGeometryResult(rotated)).toEqual({ kind: "rectangle" });
});

test("keeps measurement locked until a checked rectangle and checks the two manual entries independently", () => {
  const area = assembly(undefined, open, cut, ...horizontalMoves);
  expect(canMeasureLibraryAssembly(area)).toBe(false);
  expect(assembly(area, enter("cells", "8"), measure)).toEqual(area);

  const checked = assembly(area, check);
  expect(canMeasureLibraryAssembly(checked)).toBe(true);
  expect(checked.measurement).toEqual({ cells: "", cm: "", checked: false });
  expect(libraryMeasurementResult(checked)).toBeUndefined();
  expect(libraryGeometryResult(checked)).toEqual({ kind: "rectangle" });
  expect(libraryMeasurementResult(assembly(checked, measure))).toEqual({ cells: "blank", cm: "blank" });
  expect(libraryMeasurementResult(assembly(checked, enter("cells", "8"), enter("cm", "8"), measure)))
    .toEqual({ cells: "correct", cm: "incorrect" });
  expect(libraryMeasurementResult(assembly(checked, enter("cells", "16"), enter("cm", "16"), measure)))
    .toEqual({ cells: "incorrect", cm: "correct" });
  expect(libraryMeasurementResult(assembly(checked, enter("cells", "08"), enter("cm", "16"), measure)))
    .toEqual({ cells: "correct", cm: "correct" });
});

test("sanitizes measurement text, clears feedback and restores prior entries only behind a new shape check", () => {
  const ready = assembly(undefined, open, cut, ...horizontalMoves, check);
  const invalid = assembly(ready, enter("cells", "8 клітинок"), enter("cm", "16.0"), measure);
  expect(invalid.measurement).toMatchObject({ cells: "8 ????????", cm: "16.0" });
  expect(libraryMeasurementResult(invalid)).toEqual({ cells: "invalid", cm: "invalid" });
  const overlong = assembly(ready, enter("cm", "16" + " ".repeat(70) + "x"), measure);
  expect(libraryMeasurementResult(overlong)?.cm).toBe("invalid");

  const answered = assembly(invalid, enter("cells", "8"), enter("cm", "16"), measure);
  expect(libraryMeasurementResult(assembly(answered, enter("cm", "15")))).toBeUndefined();
  const moved = assembly(answered, transform("B", "left"));
  expect(libraryGeometryResult(moved)).toBeUndefined();
  expect(canMeasureLibraryAssembly(moved)).toBe(false);
  expect(libraryMeasurementResult(moved)).toBeUndefined();

  const reopened = assembly(JSON.parse(JSON.stringify(assembly(moved, undo))), check);
  expect(reopened.measurement).toEqual({ cells: "8", cm: "16", checked: false });
  expect(libraryMeasurementResult(reopened)).toBeUndefined();
  expect(libraryMeasurementResult(assembly(reopened, measure))).toEqual({ cells: "correct", cm: "correct" });
  const closed = assembly(answered, { kind: "close" });
  expect(libraryMeasurementResult(closed)).toBeUndefined();
  expect(libraryMeasurementResult(assembly(JSON.parse(JSON.stringify(closed)), open))).toEqual({ cells: "correct", cm: "correct" });
});

const rays = ["OA", "OB", "OC", "OD"] as const;
const sectorPairs = [[0, 1], [1, 2], [2, 3], [3, 0]] as const;

function permutations<T>(values: readonly T[]): readonly (readonly T[])[] {
  return values.length ? values.flatMap((item, index) =>
    permutations(values.filter((_, position) => position !== index)).map(rest => [item, ...rest]),
  ) : [[]];
}

test("derives the exact sectors for all 16 cut subsets in every selection order", () => {
  for (let mask = 0; mask < 16; mask++) {
    const selected = rays.filter((_, index) => (mask & 1 << index) !== 0);
    const expectedEdges = ["AB", "BC", "CD", "DA"];
    const expectedComplete = sectorPairs.map(pair => pair.every(index => (mask & 1 << index) !== 0));
    const expectedMissing = expectedEdges.filter((_, index) => !expectedComplete[index]);
    for (const order of permutations(selected)) {
      const sectors = libraryCentreSectors(order);
      expect(sectors.map(({ edge, corners }) => [edge, corners.join("")])).toEqual(expectedEdges.map(edge => [edge, edge]));
      expect(sectors.map(sector => sector.complete)).toEqual(expectedComplete);
      const draft = centre(undefined, open, ...order.map(toggle));
      expect(libraryGeometryResult(draft)).toBeUndefined();
      const expected = mask === 15 ? { kind: "complete-cuts" } : {
        kind: "incomplete-cuts", missing: expectedMissing,
        conflict: (mask & 5) === 5 || (mask & 10) === 10 ? "centre-on-edge" : "unfinished",
      };
      expect(checkLibraryCentreCuts(order)).toEqual(expected);
      expect(libraryGeometryResult(centre(draft, check))).toEqual(expected);
    }
  }
});

test("clears, undoes and bounds geometry history while keeping the main answer and hint", () => {
  const layout = assembly(undefined, open, cut, { kind: "selectPiece", piece: "B" },
    ...horizontalMoves, check, enter("cells", "8"), measure);
  const cleared = assembly(layout, clear);
  expect(cleared.cut).toBe(false);
  expect(cleared.selected).toBe("A");
  expect(cleared.pieces).toEqual(libraryAssemblyOriginalPieces);
  const undone = assembly(cleared, undo);
  expect(undone.pieces).toEqual(layout.pieces);
  expect(undone.selected).toBe("B");
  expect(undone.measurement).toEqual({ cells: "8", cm: "", checked: false });
  expect(libraryGeometryResult(undone)).toBeUndefined();
  expect(canMeasureLibraryAssembly(undone)).toBe(false);

  let cuts = centre(undefined, open, toggle("OA"), toggle("OB"), toggle("OC"), toggle("OD"), check);
  expect(libraryGeometryResult(cuts)).toEqual({ kind: "complete-cuts" });
  expect(libraryGeometryResult(centre(cuts, toggle("OB")))).toBeUndefined();
  expect(centre(cuts, clear, undo).cuts).toEqual(rays);
  for (let step = 0; step < 24; step++) cuts = centre(cuts, toggle("OC"));
  const restored = centre(JSON.parse(JSON.stringify(cuts)));
  expect(restored.undo).toHaveLength(20);
  expect(centre(restored, undo).cuts).not.toContain("OC");

  const ordinary: LibraryDraft = { ...blankLibraryDraft, value: "16", hint: true, geometry: layout };
  expect(editLibraryDraft(16, ordinary, { kind: "enter", value: "13" }).geometry).toEqual(layout);
  expect(editLibraryDraft(16, ordinary, { kind: "retry" })).toEqual(blankLibraryDraft);
});

test("rejects malformed, mismatched and out-of-bounds nested geometry with the ordinary state intact", () => {
  const ready = assembly(undefined, open, cut, ...horizontalMoves, check, enter("cm", "16"), measure);
  const ordinary: LibraryDraft = { ...blankLibraryDraft, value: "16", hint: true };
  for (const geometry of [
    undefined,
    { ...ready, checked: false },
    { ...ready, cut: false },
    { ...ready, kind: "centre" },
    { ...ready, open: "yes" },
    { ...ready, selected: "C" },
    { ...ready, pieces: { ...ready.pieces, B: horizontal(1, 6) } },
    { ...ready, pieces: libraryAssemblyOriginalPieces },
    { ...ready, measurement: { cells: "", cm: "16 cm", checked: false } },
    { ...ready, measurement: { cells: "", cm: "1".repeat(65), checked: false } },
    { ...ready, undo: Array(21).fill(ready.undo[0]) },
    { ...ready, undo: Array(1) },
    { ...ready, undo: [{ cut: true, selected: "A", pieces: ready.pieces, measurement: ready.measurement }] },
  ]) {
    const profile = { ...blankProfile(), slices: { [libraryDraftKey("M100")]: { ...ordinary, geometry } } };
    const saved = readLibraryDraft(profile, "M100");
    expect(readLibraryGeometry("assembly", saved.geometry)).toEqual(readLibraryGeometry("assembly", undefined));
    expect(saved).toMatchObject(ordinary);
  }

  const partial = centre(undefined, open, toggle("OB"), check);
  for (const geometry of [
    { ...partial, cuts: ["OB", "OB"] },
    { ...partial, cuts: ["AB"] },
    { ...partial, cuts: Array(1) },
    { ...partial, undo: [{ cuts: ["OX"] }] },
  ]) expect(centre(geometry)).toEqual(centre(undefined));
  expect(isLibraryAssemblyPlacements({ A: horizontal(0, 1), B: vertical(1, 7) })).toBe(false);
  expect(isLibraryAssemblyPlacements({ A: horizontal(1, 1.5), B: vertical(1, 7) })).toBe(false);
  expect(isLibraryCentreCuts(["DA"])).toBe(false);
});
