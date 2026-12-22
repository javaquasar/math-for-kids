import { expect, test } from "vitest";
import { logicGridCases } from "../../src/content/puzzle-logic-grid";
import { editLogicGrid, logicDraft, logicMark, logicView } from "../../src/learning/puzzle-logic-grid";
import { logicSolutions, validateLogicGrid } from "../../src/math/puzzle-logic-grid";

const expected = {
  "library-corners": { ada: "window", taras: "shelf", mira: "door" },
  "kite-colors": { nina: "green", leo: "gold", danylo: "blue" },
  "garden-jobs": { sofia: "plant", ivan: "water", olena: "label" },
  "music-times": { maks: "middle", lina: "early", ira: "late" },
} as const;

test.each(Object.entries(expected))("D31 %s has exactly one one-to-one assignment", (id, answer) => {
  const item = logicGridCases.find(item => item.id === id);
  expect(item).toBeDefined();
  if (!item) throw new Error("Missing authored case " + id);
  const columns = item.columns.map(col => col.id);
  const rows = item.rows.map(row => row.id);
  // Enumerate all row assignments using arithmetic in base n, then filter by clue and bijection.
  const oracle = Array.from({ length: columns.length ** rows.length }, (_, code) => {
    const chosen = rows.map((_, i) => Math.floor(code / columns.length ** i) % columns.length);
    return Object.fromEntries(rows.map((row, i) => [row, columns[chosen[i]]]));
  }).filter(candidate => new Set(Object.values(candidate)).size === rows.length &&
    item.clues.every(clue => {
      if (clue.kind === "before") return columns.indexOf(candidate[clue.row]) < columns.indexOf(candidate[clue.other]);
      if (clue.kind === "is") return candidate[clue.row] === clue.column;
      return candidate[clue.row] !== clue.column;
    }));

  expect(oracle).toEqual([answer]);
  expect(logicSolutions(item)).toEqual(oracle);
});

test("D31 ambiguous and inconsistent clue sets have six and zero solutions", () => {
  const item = logicGridCases[0];
  const ambiguous = { ...item, clues: [] };
  const impossible = {
    ...item, clues: [
      { id: "yes", kind: "is", row: item.rows[0].id, column: item.columns[0].id },
      { id: "no", kind: "is-not", row: item.rows[0].id, column: item.columns[0].id },
    ] as const,
  };
  expect(logicSolutions(ambiguous)).toHaveLength(6);
  expect(logicSolutions(impossible)).toEqual([]);
  expect(logicSolutions({ ...item, clues: item.clues.slice(0, 1) })).toHaveLength(2);
  expect(() => validateLogicGrid(item)).not.toThrow();
  expect(() => validateLogicGrid(ambiguous)).toThrow("Expected exactly one solution");
  expect(() => validateLogicGrid(impossible)).toThrow("Expected exactly one solution");
  expect(() => validateLogicGrid({ ...item, clues: [{ id: "missing-row", kind: "is", row: "unknown", column: "window" }] }))
    .toThrow("Invalid clue references");
  expect(() => validateLogicGrid({ ...item, rows: [item.rows[0], ...item.rows.slice(0, 2)] }))
    .toThrow("Expected three distinct rows and columns");
});

test("D31 distinguishes conflicting, clue-invalid and incomplete marks from a corrected bijection", () => {
  const item = logicGridCases.find(item => item.id === "library-corners");
  if (!item) throw new Error("Missing library case");
  let draft = logicDraft();
  const act = (action: Parameters<typeof editLogicGrid>[2]) => {
    draft = editLogicGrid(item, draft, action);
    return draft;
  };
  const mark = (row: string, column: string) => {
    act({ type: "mark", row, column });
    return logicMark(draft, row, column);
  };
  expect(logicMark(draft, "ada", "door")).toBe("unknown");
  expect(mark("ada", "door")).toBe("yes");
  expect(mark("ada", "door")).toBe("no");
  expect(mark("ada", "door")).toBe("unknown");
  expect(act({ type: "check" }).result).toBe("incomplete");
  expect(logicView(item, draft).worked).toBeNull();

  mark("ada", "door");
  mark("ada", "window");
  expect(act({ type: "check" }).result).toBe("conflict");
  mark("ada", "window");
  mark("ada", "window");
  mark("taras", "door");
  expect(act({ type: "check" }).result).toBe("conflict");
  mark("taras", "door");
  mark("taras", "door");
  mark("taras", "shelf");
  mark("mira", "window");
  expect(act({ type: "check" }).result).toBe("clue");
  expect(logicView(item, draft).worked).toBeNull();

  act({ type: "retry" });
  mark("mira", "door");
  mark("ada", "window");
  mark("taras", "shelf");
  expect(act({ type: "check" }).result).toBe("complete");
  expect(logicView(item, draft).worked).toBeTruthy();
  expect(logicMark(draft, "taras", "window")).toBe("unknown");
  act({ type: "retry" });
  expect(act({ type: "reveal" }).result).toBe("revealed");
  expect(logicMark(draft, "taras", "shelf")).toBe("unknown");
});
