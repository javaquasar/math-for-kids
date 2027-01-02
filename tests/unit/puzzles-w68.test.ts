import { expect, test } from "vitest";
import { logicGridCases } from "../../src/content/puzzle-logic-grid";
import { editLogicGrid, logicCorrectionCell, logicDraft } from "../../src/learning/puzzle-logic-grid";

const grid = logicGridCases[0];
const mark = (row: string, column: string) => ({ type: "mark", row, column } as const);

test("W68 focuses a conflicting column's existing match even when the column is not first", () => {
  const first = editLogicGrid(grid, logicDraft(), mark("taras", "shelf"));
  const both = editLogicGrid(grid, first, mark("mira", "shelf"));
  const checked = editLogicGrid(grid, both, { type: "check" });
  expect(checked.feedback).toEqual({ kind: "column", id: "shelf" });
  expect(logicCorrectionCell(grid, checked)).toEqual({ row: "taras", column: "shelf", mark: "yes" });
  expect(checked.marks).toBe(both.marks);
});

test("W68 chooses the next editable mark using the learner's marks without using a solution", () => {
  const first = editLogicGrid(grid, logicDraft(), mark("ada", "window"));
  const excluded = editLogicGrid(grid, editLogicGrid(grid, first, mark("taras", "window")), mark("taras", "window"));
  const checked = editLogicGrid(grid, excluded, { type: "check" });
  expect(checked.result).toBe("incomplete");
  expect(logicCorrectionCell(grid, checked)).toEqual({ row: "taras", column: "shelf", mark: "unknown" });
  const scrambledClues = { ...grid, clues: [] };
  expect(logicCorrectionCell(scrambledClues, checked)).toEqual(logicCorrectionCell(grid, checked));
  expect(checked.marks).toBe(excluded.marks);
});
