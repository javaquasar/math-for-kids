import { expect, test } from "vitest";
import { blankLibraryDraft, editLibraryDraft, libraryResult, type LibraryDraft } from "../../src/learning/library";
import { editLibraryJumps, viewLibraryJumps, type LibraryJumpsAction } from "../../src/learning/library-jumps";
import { describeLibraryJumps, type LibraryJumpSize } from "../../src/math/library-jumps";

const change = (length: LibraryJumpSize, step: 1 | -1 = 1): LibraryJumpsAction => ({ kind: "change", length, step });

test("M107 all 36 selections match independent distances and endpoints", () => {
  const valid = [];
  let selections = 0;
  for (let fours = 0; fours <= 2; fours++) {
    for (let twos = 0; twos <= 3; twos++) {
      for (let ones = 0; ones <= 2; ones++) {
        const distance = 4 * fours + 2 * twos + ones;
        const view = describeLibraryJumps({ 4: fours, 2: twos, 1: ones });
        expect(view.target).toBe(10);
        expect(view.maximum).toBe(16);
        expect(view.distance).toBe(distance);
        expect(view.relation).toBe(distance < 10 ? "below" : distance > 10 ? "above" : "at");
        expect(view.rows).toEqual([
          { count: fours, length: 4, limit: 2 },
          { count: twos, length: 2, limit: 3 },
          { count: ones, length: 1, limit: 2 },
        ]);
        expect(view.jumps.map(jump => jump.length)).toEqual([
          ...Array<number>(fours).fill(4), ...Array<number>(twos).fill(2), ...Array<number>(ones).fill(1),
        ]);
        let start = 0;
        for (const jump of view.jumps) {
          expect(jump.from).toBe(start);
          start += jump.length;
          expect(jump.to).toBe(start);
        }
        expect(start).toBe(distance);
        if (view.relation === "at") valid.push([fours, twos, ones]);
        selections++;
      }
    }
  }
  expect(selections).toBe(36);
  expect(valid).toEqual([[1, 2, 2], [1, 3, 0], [2, 0, 2], [2, 1, 0]]);
});

test("M107 has the same drawing for every order of selecting the same counts", () => {
  const select = (order: LibraryJumpSize[]) => order.reduce(
    (draft, length) => editLibraryJumps(draft, change(length)), editLibraryJumps(undefined, { kind: "toggle" }),
  );
  expect(viewLibraryJumps(select([1, 2, 4, 1, 4]))).toEqual(viewLibraryJumps(select([4, 4, 2, 1, 1])));
});

test("M107 rejects lower and upper bound moves and undoes only accepted moves", () => {
  let draft = editLibraryJumps(undefined, { kind: "toggle" });
  expect(viewLibraryJumps(draft)).toMatchObject({ open: true, distance: 0, canUndo: false });
  for (const [length, max] of [[4, 2], [2, 3], [1, 2]] as const) {
    expect(editLibraryJumps(draft, change(length, -1))).toBe(draft);
    for (let count = 0; count < max; count++) draft = editLibraryJumps(draft, change(length));
    expect(editLibraryJumps(draft, change(length))).toBe(draft);
  }
  expect(viewLibraryJumps(draft)).toMatchObject({ distance: 16, relation: "above", canUndo: true });
  const undone = editLibraryJumps(draft, { kind: "undo" });
  expect(viewLibraryJumps(undone).distance).toBe(15);
  expect(viewLibraryJumps(editLibraryJumps(undone, { kind: "reset" })))
    .toMatchObject({ open: true, jumps: [], distance: 0, canUndo: false });
});

test("M107 recovers damaged model data without replacing the answer", () => {
  const damagedDraft = (jumps: unknown) =>
    JSON.parse(JSON.stringify({ ...blankLibraryDraft, value: "7", jumps })) as LibraryDraft;
  for (const counts of [undefined, { 4: 2, 2: 3, 1: 1e9 }, { 4: 2, 2: -1, 1: 1 }, { 4: 2, 2: 1.5, 1: 1 }]) {
    const draft = damagedDraft({ open: true, counts, history: [] });
    expect(viewLibraryJumps(draft.jumps)).toMatchObject({ open: true, distance: 0, canUndo: false });
    expect(viewLibraryJumps(editLibraryJumps(draft.jumps, change(4))).distance).toBe(4);
    expect(draft.value).toBe("7");
  }

  const counts = { 4: 1, 2: 2, 1: 0 };
  for (const history of [null, [{}], Array.from({ length: 21 }, () => counts)]) {
    const draft = damagedDraft({ open: true, counts, history });
    expect(viewLibraryJumps(draft.jumps)).toMatchObject({ open: true, distance: 8, canUndo: false });
    expect(viewLibraryJumps(editLibraryJumps(draft.jumps, { kind: "undo" })).distance).toBe(8);
    expect(draft.value).toBe("7");
  }
});

test("M107 keeps a bounded undo history outside the answer and preserves older drafts", () => {
  const legacy: LibraryDraft = { ...blankLibraryDraft, value: "7", phase: "checked", hint: true };
  expect(viewLibraryJumps(legacy.jumps)).toMatchObject({ open: false, jumps: [], distance: 0, canUndo: false });
  let jumps = editLibraryJumps(legacy.jumps, { kind: "toggle" });
  for (let index = 0; index < 25; index++) jumps = editLibraryJumps(jumps, change(1, index % 2 === 0 ? 1 : -1));
  expect(jumps.history).toHaveLength(20);
  const reopened = JSON.parse(JSON.stringify({ ...legacy, jumps })) as LibraryDraft;
  expect(viewLibraryJumps(reopened.jumps)).toEqual(viewLibraryJumps(jumps));
  expect(libraryResult(4, reopened)).toBe("incorrect");
  const correct = editLibraryDraft(4, editLibraryDraft(4, reopened, { kind: "enter", value: "4" }), { kind: "check" });
  expect(libraryResult(4, correct)).toBe("correct");
  expect(correct.jumps).toEqual(jumps);
  expect(editLibraryDraft(4, correct, { kind: "retry" })).toEqual(blankLibraryDraft);
});
