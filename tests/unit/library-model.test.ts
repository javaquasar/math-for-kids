import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { checkLibraryLayout, readLibraryModel } from "../../src/math/library-model";
import { blankLibraryModel, editLibraryModel, libraryModelFeedback } from "../../src/learning/library-model";

type Cell = 0 | 1 | 2;
const mosaicRows = [
  "· 4 2 2 2 1", "5 □ □ □ □ □", "3 □ □ □ □ □", "2 □ □ □ □ □", "1 □ □ □ □ □",
];
const lightRows = ["2 □ □ □", "□ 3 2 □", "□ □ □ 0"];
const moveRows = ["■ □ □    □ ■ □", "■ ■ ■  → ■ ■ ■", "□ □ ■    □ ■ □"];

function readModel(kind: "mosaic" | "lights" | "moves", rows: string[]) {
  const parsed = readLibraryModel(kind, rows);
  if (!parsed) throw new Error("The authored board could not be parsed.");
  return parsed;
}

function editedLayout(width: number, height: number, placements: readonly [number, number][]): Cell[] {
  const indices = new Set(placements.map(([row, column]) => width * (row - 1) + column - 1));
  return Array.from({ length: width * height }, (_, index) => indices.has(index) ? 1 : 0);
}

function candidates(size: number): Cell[][] {
  return Array.from({ length: 1 << size }, (_, mask) =>
    Array.from({ length: size }, (_, index) => (mask & 1 << index) ? 1 : 0));
}

function sum(cells: readonly Cell[]) {
  return cells.filter(cell => cell === 1).length;
}

test.skipIf(!existsSync("content/library.json"))("the playable records match the public drawings used by the checks", () => {
  const source = JSON.parse(readFileSync("content/library.json", "utf8")) as {
    id: string; answer: number; figure: { rows: string[] };
  }[];
  for (const [id, answer, rows] of [["M071", 3, mosaicRows], ["M079", 3, lightRows], ["M102", 2, moveRows]] as const) {
    expect(source.find(item => item.id === id)).toMatchObject({ answer, figure: { rows } });
  }
});

test("mosaic accepts exactly the three independent row-mask enumerations and rejects a bad row", () => {
  const model = readModel("mosaic", mosaicRows);
  if (model.kind !== "mosaic") throw new Error("Expected the mosaic.");
  const byRow = [5, 3, 2, 1].map(total => candidates(5).filter(row => sum(row) === total));
  const all = byRow.reduce<Cell[][][]>((previous, options) =>
    previous.flatMap(rows => options.map(row => [...rows, row])), [[]]);
  const expected = all.filter(rows =>
    [4, 2, 2, 2, 1].every((target, column) => sum(rows.map(row => row[column])) === target));
  expect(all).toHaveLength(500);
  expect(expected).toHaveLength(3);
  expect(all.filter(rows => checkLibraryLayout(model, rows.flat()) === null)).toEqual(expected);
  expect(checkLibraryLayout(model, Array<Cell>(20).fill(0))).toMatchObject({ kind: "row", actual: 0, target: 5 });
  expect(checkLibraryLayout(model, editedLayout(5, 4,
    [[1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [2, 1], [2, 2], [2, 3], [3, 1], [3, 4], [4, 5]],
  ))).toMatchObject({ kind: "column", actual: 3, target: 4 });
});

test("lights matches an independent exhaustive neighbourhood check, including a zero clue", () => {
  const model = readModel("lights", lightRows);
  if (model.kind !== "lights") throw new Error("Expected lights.");
  const clues = [[1, 1, 2], [2, 2, 3], [2, 3, 2], [3, 4, 0]];
  const blanks = [[1, 2], [1, 3], [1, 4], [2, 1], [2, 4], [3, 1], [3, 2], [3, 3]] satisfies [number, number][];
  const all = candidates(blanks.length);
  const expected = all.filter(pattern => clues.every(([row, column, target]) =>
    sum(pattern.filter((_, index) =>
      Math.max(Math.abs(blanks[index][0] - row), Math.abs(blanks[index][1] - column)) === 1)) === target));
  expect(all).toHaveLength(256);
  expect(expected).toHaveLength(3);
  const isValid = (pattern: Cell[]) => {
    const positions = blanks.filter((_, index) => pattern[index] === 1);
    return checkLibraryLayout(model, editedLayout(4, 3, positions)) === null;
  };
  expect(all.filter(isValid)).toEqual(expected);
  const zeroViolation = editedLayout(4, 3, [[1, 2], [2, 1], [3, 3]]);
  expect(checkLibraryLayout(model, zeroViolation)).toMatchObject({ kind: "clue", actual: 1, target: 0 });
});

test("saved layout identity ignores excluded-cell marks and survives a reset until a fresh draft", () => {
  const model = readModel("mosaic", mosaicRows);
  if (model.kind !== "mosaic") throw new Error("Expected the mosaic.");
  const initial = blankLibraryModel(model);
  const layout = editedLayout(5, 4,
    [[1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [2, 1], [2, 2], [2, 3], [3, 1], [3, 4], [4, 1]]);
  const first = editLibraryModel(model, { ...initial, cells: layout }, { kind: "record" });
  expect(first.found).toHaveLength(1);
  expect(libraryModelFeedback(model, first)).toEqual({ kind: "saved" });
  const marking = editLibraryModel(model, first, { kind: "marking", marking: true });
  const marked = editLibraryModel(model, marking, { kind: "cell", index: 19 });
  expect(marked.cells[19]).toBe(2);
  const duplicate = editLibraryModel(model, marked, { kind: "record" });
  expect(duplicate.found).toEqual(first.found);
  expect(libraryModelFeedback(model, duplicate)).toEqual({ kind: "duplicate" });
  const reset = editLibraryModel(model, duplicate, { kind: "reset" });
  expect(reset.cells).toEqual(initial.cells);
  expect(reset.found).toEqual(first.found);
  expect(reset.selected).toBeNull();
  const reopened = editLibraryModel(model, reset, { kind: "open", index: 0 });
  expect(reopened.cells).toEqual(layout);
  expect(libraryModelFeedback(model, reopened)).toEqual({ kind: "opened" });
  expect(blankLibraryModel(model).found).toEqual([]);
});

test("light controls never replace a numbered clue, including zero", () => {
  const model = readModel("lights", lightRows);
  if (model.kind !== "lights") throw new Error("Expected lights.");
  const initial = blankLibraryModel(model);
  for (const index of [0, 5, 6, 11]) {
    expect(editLibraryModel(model, initial, { kind: "cell", index }).cells).toEqual(initial.cells);
  }
});

test("moves count actual placements and support undo, reset and valid detours", () => {
  const model = readModel("moves", moveRows);
  if (model.kind !== "moves") throw new Error("Expected the tile board.");
  const initial = blankLibraryModel(model);
  const move = (draft: typeof initial, from: number, to: number) => editLibraryModel(
    model, editLibraryModel(model, draft, { kind: "cell", index: from }), { kind: "cell", index: to });
  const selected = editLibraryModel(model, initial, { kind: "cell", index: 0 });
  expect(selected.selected).toBe(0);
  expect(selected.history).toHaveLength(0);
  const away = move(initial, 0, 2);
  expect(away.cells).toEqual([0, 0, 1, 1, 1, 1, 0, 0, 1]);
  expect(away.history).toHaveLength(1);
  const undone = editLibraryModel(model, away, { kind: "undo" });
  expect(undone.cells).toEqual(initial.cells);
  expect(undone.history).toHaveLength(0);
  const detour = move(move(away, 2, 1), 8, 7);
  expect(detour.history).toHaveLength(3);
  expect(libraryModelFeedback(model, detour)).toEqual({ kind: "target" });
  const shortest = move(move(initial, 0, 1), 8, 7);
  expect(shortest.cells).toEqual(detour.cells);
  expect(shortest.history).toHaveLength(2);
  const otherPairing = move(move(initial, 0, 7), 8, 1);
  expect(otherPairing.cells).toEqual(shortest.cells);
  expect(otherPairing.history).toHaveLength(2);
  expect(libraryModelFeedback(model, otherPairing)).toEqual({ kind: "target" });
  expect(initial.cells.filter((value, index) => !value && shortest.cells[index] === 1)).toHaveLength(2);
  const reset = editLibraryModel(model, detour, { kind: "reset" });
  expect(reset.cells).toEqual(initial.cells);
  expect(reset.history).toHaveLength(0);
  expect(reset.selected).toBeNull();
  expect(libraryModelFeedback(model, reset)).toBeNull();
});
