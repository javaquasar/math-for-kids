import { expect, test } from "vitest";
import {
  arrangementForLibraryProblem, editLibraryArrangement, libraryArrangementChoices, libraryArrangementResult,
  readLibraryArrangement, type LibraryArrangementKind,
} from "../../src/learning/library-arrangement";
import { blankLibraryDraft, editLibraryDraft, libraryResult, type LibraryDraft } from "../../src/learning/library";
import { checkLibraryArrangement } from "../../src/math/library-arrangement";

const square = [16, 2, 12, 6, 10, 14, 8, 18, 4];

test("registers only the two base cases and gives them the complete choice sets", () => {
  const ids = Array.from({ length: 123 }, (_, i) => "M" + String(i + 1).padStart(3, "0"));
  expect(ids.flatMap(id => {
    const kind = arrangementForLibraryProblem(id);
    return kind ? [[id, kind]] : [];
  })).toEqual([["M003", "square"], ["M038", "letters"]]);
  expect(libraryArrangementChoices.square).toEqual([2, 4, 6, 8, 10, 12, 14, 16, 18]);
  expect(libraryArrangementChoices.letters).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
});

test("accepts exactly the eight squares found by enumerating every placement", () => {
  const tiles = Array.from({ length: 9 }, (_, i) => (i + 1) * 2);
  let valid = 0;
  let visited = 0;

  function visit(position: number) {
    if (position === tiles.length) {
      const sums = Array<number>(8).fill(0);
      for (const [index, tile] of tiles.entries()) {
        const row = Math.floor(index / 3);
        const column = index % 3;
        sums[row] += tile;
        sums[3 + column] += tile;
        if (row === column) sums[6] += tile;
        if (row + column === 2) sums[7] += tile;
      }
      const expected = sums.every(sum => sum === sums[0]);
      const actual = checkLibraryArrangement("square", tiles)?.kind === "correct";
      if (actual !== expected) throw new Error(`Unexpected verdict for ${tiles.join(", ")}`);
      if (expected) valid++;
      visited++;
      return;
    }
    for (let next = position; next < tiles.length; next++) {
      [tiles[position], tiles[next]] = [tiles[next], tiles[position]];
      visit(position + 1);
      [tiles[position], tiles[next]] = [tiles[next], tiles[position]];
    }
  }

  visit(0);
  expect(visited).toBe(362_880);
  expect(valid).toBe(8);
  expect(checkLibraryArrangement("square", [8, 6, 16, 18, 10, 2, 4, 14, 12])).toEqual({ kind: "correct" });
  expect(checkLibraryArrangement("square", [12, 2, 16, 14, 10, 6, 4, 18, 8])).toEqual({ kind: "correct" });
});

test("identifies a conflicting row, column or either diagonal without reporting the desired sum", () => {
  expect(checkLibraryArrangement("square", [6, 2, 12, 16, 10, 14, 8, 18, 4]))
    .toEqual({ kind: "line", line: "row", index: 0 });
  expect(checkLibraryArrangement("square", [2, 16, 12, 6, 10, 14, 8, 18, 4]))
    .toEqual({ kind: "line", line: "column", index: 0 });
  expect(checkLibraryArrangement("square", [6, 10, 14, 16, 2, 12, 8, 18, 4]))
    .toEqual({ kind: "line", line: "diagonal", index: 0 });
  expect(checkLibraryArrangement("square", [4, 8, 18, 12, 16, 2, 14, 6, 10]))
    .toEqual({ kind: "line", line: "diagonal", index: 1 });
});

test("locates missing entries and reused tiles or digits in partial and complete trials", () => {
  expect(checkLibraryArrangement("square", [...square.slice(0, 8), null]))
    .toEqual({ kind: "incomplete", positions: [8] });
  expect(checkLibraryArrangement("square", [...square.slice(0, 8), 16]))
    .toEqual({ kind: "duplicate", positions: [0, 8] });
  expect(checkLibraryArrangement("letters", [4, 9, null])).toEqual({ kind: "incomplete", positions: [2] });
  expect(checkLibraryArrangement("letters", [4, null, 4])).toEqual({ kind: "duplicate", positions: [0, 2] });
  expect(checkLibraryArrangement("letters", [4, 4, 8])).toEqual({ kind: "duplicate", positions: [0, 1] });
  expect(checkLibraryArrangement("square", [...square.slice(0, 8), 20])).toBeUndefined();
  expect(checkLibraryArrangement("letters", [4, 9, 8, 3])).toBeUndefined();
});

test("matches independent whole-number addition for every assignment", () => {
  const solutions: number[][] = [];
  for (let a = 0; a <= 9; a++) {
    for (let b = 0; b <= 9; b++) {
      for (let c = 0; c <= 9; c++) {
        const aba = Number(`${a}${b}${a}`);
        const bcc = Number(`${b}${c}${c}`);
        const expected = aba >= 100 && bcc >= 100 && new Set([a, b, c]).size === 3 && aba * 2 === bcc;
        const actual = checkLibraryArrangement("letters", [a, b, c])?.kind === "correct";
        expect(actual, `A=${a}, B=${b}, C=${c}`).toBe(expected);
        if (expected) solutions.push([a, b, c]);
      }
    }
  }
  expect(solutions).toEqual([[4, 9, 8]]);
});

test("locates the leading zero or the first column conflict while carrying into the next column", () => {
  expect(checkLibraryArrangement("letters", [0, 9, 8])).toEqual({ kind: "leading-zero", position: 0 });
  expect(checkLibraryArrangement("letters", [4, 0, 8])).toEqual({ kind: "leading-zero", position: 1 });
  expect(checkLibraryArrangement("letters", [4, 9, 7])).toEqual({ kind: "addition", column: "ones" });
  expect(checkLibraryArrangement("letters", [5, 2, 0])).toEqual({ kind: "addition", column: "tens" });
  expect(checkLibraryArrangement("letters", [1, 6, 2])).toEqual({ kind: "addition", column: "hundreds" });
  expect(checkLibraryArrangement("letters", [4, 9, 8])).toEqual({ kind: "correct" });
});

function filled(kind: LibraryArrangementKind, values: readonly number[]) {
  let draft = editLibraryArrangement(kind, undefined, { kind: "open" });
  for (const [position, value] of values.entries()) {
    draft = editLibraryArrangement(kind, draft, { kind: "place", position, value });
  }
  return draft;
}

test("restores an open checked trial, hides it while closed, and clears feedback after edits and undo", () => {
  const kind = "letters";
  const draft = filled(kind, [4, 9, 8]);
  expect(libraryArrangementResult(draft)).toBeUndefined();
  const checked = editLibraryArrangement(kind, draft, { kind: "check" });
  expect(libraryArrangementResult(checked)).toEqual({ kind: "correct" });
  const restored = readLibraryArrangement(kind, JSON.parse(JSON.stringify(checked)));
  expect(restored).toEqual(checked);
  const closed = editLibraryArrangement(kind, restored, { kind: "close" });
  expect(libraryArrangementResult(closed)).toBeUndefined();
  expect(editLibraryArrangement(kind, closed, { kind: "clear" })).toEqual(closed);
  expect(editLibraryArrangement(kind, closed, { kind: "open" })).toEqual(checked);

  const changed = editLibraryArrangement(kind, restored, { kind: "place", position: 0, value: 1 });
  expect(changed.values).toEqual([1, 9, 8]);
  expect(libraryArrangementResult(changed)).toBeUndefined();
  const removed = editLibraryArrangement(kind, changed, { kind: "remove", position: 1 });
  expect(removed.values).toEqual([1, null, 8]);
  const removedChecked = editLibraryArrangement(kind, removed, { kind: "check" });
  expect(libraryArrangementResult(removedChecked)).toEqual({ kind: "incomplete", positions: [1] });
  const undone = editLibraryArrangement(kind, removedChecked, { kind: "undo" });
  expect(undone).toEqual(changed);
  const cleared = editLibraryArrangement(kind, restored, { kind: "clear" });
  expect(cleared).toMatchObject({ open: true, checked: false, values: [null, null, null] });
  expect(editLibraryArrangement(kind, cleared, { kind: "undo" })).toEqual(draft);
});

test("bounds undo and ignores out-of-bounds, non-integer and off-palette edits", () => {
  const kind = "square";
  let draft = filled(kind, square);
  for (let i = 0; i < 35; i++) {
    draft = editLibraryArrangement(kind, draft, { kind: "place", position: 0, value: i % 2 ? 2 : 4 });
  }
  expect(draft.undo).toHaveLength(20);
  expect(editLibraryArrangement(kind, draft, { kind: "place", position: -1, value: 18 })).toEqual(draft);
  expect(editLibraryArrangement(kind, draft, { kind: "place", position: 0, value: 11 })).toEqual(draft);
  expect(editLibraryArrangement(kind, draft, { kind: "place", position: 1.5, value: 18 })).toEqual(draft);
  expect(editLibraryArrangement(kind, draft, { kind: "remove", position: 9 })).toEqual(draft);
  for (let i = 0; i < 20; i++) draft = editLibraryArrangement(kind, draft, { kind: "undo" });
  expect(draft.undo).toEqual([]);
  expect(draft.values[0]).toBe(4);
  expect(editLibraryArrangement(kind, draft, { kind: "undo" })).toEqual(draft);
});

test("recovers absent and malformed arrangement state without losing the saved answer, phase or hint", () => {
  const original: LibraryDraft = { value: "101", phase: "checked", invalid: false, hint: false, hintLevel: 1 };
  const example = filled("letters", [4, 9, 8]);
  const empty = { kind: "letters", open: false, checked: false, values: [null, null, null], undo: [] };
  for (const malformed of [
    undefined, "letters", [], { ...example, kind: "square" }, { ...example, open: "yes" },
    { ...example, checked: 1 }, { ...example, values: [4, 9, "8"] },
    { ...example, values: Object.assign(Array(3), { 0: 4, 2: 8 }) }, { ...example, undo: [[1, 2]] },
    { ...example, undo: Array(1) }, { ...example, undo: Array(21).fill([null, null, null]) },
  ]) {
    const saved = { ...original, arrangement: malformed };
    expect(readLibraryArrangement("letters", saved.arrangement)).toEqual(empty);
    const open = editLibraryArrangement("letters", saved.arrangement, { kind: "open" });
    expect({ ...saved, arrangement: open }).toEqual({ ...original, arrangement: { ...empty, open: true } });
  }

  expect(readLibraryArrangement("letters", { ...example, result: "incorrect" })).toEqual(example);
});

test("the arrangement check is independent of ordinary answers, hint, and solution disclosure", () => {
  const ordinary: LibraryDraft = { ...blankLibraryDraft, value: "100", phase: "checked", hint: true };
  const saved = { ...ordinary, arrangement: filled("letters", [4, 9, 8]) };
  const arrangement = editLibraryArrangement("letters", saved.arrangement, { kind: "check" });
  const checked = { ...saved, arrangement };
  expect(libraryArrangementResult(checked.arrangement)).toEqual({ kind: "correct" });
  expect(libraryResult(494, checked)).toBe("incorrect");
  expect(checked).toMatchObject(ordinary);

  const edited = editLibraryDraft(494, checked, { kind: "enter", value: "494" });
  expect(edited.arrangement).toEqual(arrangement);
  expect(libraryResult(494, editLibraryDraft(494, edited, { kind: "check" }))).toBe("correct");
  const revealed = editLibraryDraft(494, checked, { kind: "reveal" });
  expect(revealed).toMatchObject({ phase: "revealed", value: "100", hint: true, arrangement });
});
