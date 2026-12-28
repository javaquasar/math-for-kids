import { expect, test } from "vitest";
import { editLibraryExploration, viewLibraryExploration, type LibraryExplorationDraft } from "../../src/learning/library-exploration";
import { readLibrarySnapshots } from "../../src/math/library-exploration";

const model = readLibrarySnapshots(["● ○ ●", "● ● ○"])!;

test("resumes a frame from an older draft with a blank tally", () => {
  const saved = { kind: "snapshots", number: 4 } as const;
  expect(viewLibraryExploration(model, saved)).toMatchObject({
    current: { number: 4 },
    previous: { number: 3 },
    tally: [null, null, null, null, null, null, null],
    tallyChoices: [0, 1, 2, 3, 4, 5, 6],
  });
  expect(editLibraryExploration(model, saved, { kind: "next" })).toEqual({ kind: "snapshots", number: 5 });
});

test("stores independent marks for all seven frames even when they differ from the lamps", () => {
  let saved: LibraryExplorationDraft | undefined;
  for (let mark = 0; mark <= 6; mark++) {
    saved = editLibraryExploration(model, saved, { kind: "mark", value: mark });
    saved = editLibraryExploration(model, saved, { kind: "next" });
  }
  expect(saved).toEqual({ kind: "snapshots", number: 7, tally: [0, 1, 2, 3, 4, 5, 6] });

  saved = editLibraryExploration(model, saved, { kind: "undo" });
  saved = editLibraryExploration(model, saved, { kind: "mark", value: null });
  saved = editLibraryExploration(model, saved, { kind: "next" });
  expect(viewLibraryExploration(model, saved)).toMatchObject({
    current: { number: 7, cells: model.start },
    tally: [0, 1, 2, 3, 4, null, 6],
  });
  expect(editLibraryExploration(model, saved, { kind: "mark", value: 7 })).toBe(saved);
  expect(editLibraryExploration(model, saved, { kind: "reset" })).toEqual({ kind: "snapshots", number: 1 });
});
