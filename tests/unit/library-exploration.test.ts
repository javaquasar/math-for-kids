import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { blankLibraryFilters, findLibraryProblems } from "../../src/content/find-library";
import { libraryWords } from "../../src/content/library-copy";
import type { LibraryFigure, LibraryProblem } from "../../src/content/library";
import { explorationForLibraryProblem, isInteractiveLibraryProblem, modelForLibraryProblem } from "../../src/content/library-models";
import { libraryEdition, readLibrary } from "../../src/content/library-publication";
import { blankLibraryDraft, editLibraryDraft, libraryResult, type LibraryDraft } from "../../src/learning/library";
import {
  editLibraryExploration, viewLibraryExploration, type LibraryExplorationAction, type LibraryExplorationDraft,
} from "../../src/learning/library-exploration";
import type { LibraryExploration } from "../../src/math/library-exploration";

const lampRows = ["● ○ ●", "● ● ○"];
const trayRows = ["1 2 3 4 5", "□ □ □ □ □", "□ □ □ ■ ■", "A  ■ ■ ■", "B  ■ ■", "C  ■ ■ ■"];

const problem = (id: string, figure?: LibraryFigure, topic: LibraryProblem["topic"] = "geometry"): LibraryProblem => ({
  id, figure, topic, level: 2, answer: 0, question: "Test question", hint: "Test clue", solution: "Test explanation",
});

const snapshots = { ...problem("M104", { kind: "grid", rows: lampRows, alt: "Two rows" }, "patterns"), answer: 22 };
const tray = { ...problem("M113", { kind: "diagram", rows: trayRows, alt: "Tray and bars" }), answer: 3 };

function exploration(item: LibraryProblem) {
  const model = explorationForLibraryProblem(item);
  if (!model) throw new Error("Expected an exploration model");
  return model;
}

function trayView(model: LibraryExploration, draft?: LibraryExplorationDraft) {
  const view = viewLibraryExploration(model, draft);
  if (view.kind !== "tray") throw new Error("Expected a tray view");
  return view;
}

const place = (row: number, column: number): LibraryExplorationAction => ({ kind: "place", row, column });

test("only W21 problems with a usable owned figure have an exploration", () => {
  expect(exploration(snapshots)).toEqual({ kind: "snapshots", width: 3, height: 2, start: [1, 0, 1, 1, 1, 0] });
  expect(exploration(tray)).toEqual({
    kind: "tray", width: 5, height: 2, columns: [1, 2, 3, 4, 5],
    start: [null, null, null, null, null, null, null, null, "fixed", "fixed"],
    bars: [{ id: "A", length: 3 }, { id: "B", length: 2 }, { id: "C", length: 3 }],
  });
  const lampFigure = (rows: string[]) => ({ ...snapshots, figure: { ...snapshots.figure!, rows } });
  const trayFigure = (rows: string[]) => ({ ...tray, figure: { ...tray.figure!, rows } });
  expect(exploration(lampFigure(["○ ○ ●", "● ● ○"]))).toMatchObject({ start: [0, 0, 1, 1, 1, 0] });
  expect(exploration(trayFigure(trayRows.with(2, "■ □ □ □ ■")))).toMatchObject({
    start: [null, null, null, null, null, "fixed", null, null, null, "fixed"],
  });
  expect(exploration(trayFigure(trayRows.with(3, "A  ■ ■").with(4, "B  ■ ■ ■")))).toMatchObject({
    bars: [{ id: "A", length: 2 }, { id: "B", length: 3 }, { id: "C", length: 3 }],
  });
  for (const item of [
    problem("M104"), problem("M113"), { ...snapshots, id: "M105" }, { ...tray, id: "M115" },
    { ...snapshots, figure: { ...snapshots.figure!, kind: "diagram" as const } },
    lampFigure(lampRows.with(1, "● ●")), lampFigure(lampRows.with(1, "● ● x")),
    trayFigure(trayRows.with(0, "0 1 2 3 4")), trayFigure(trayRows.with(1, "□ □ □ □")),
    trayFigure(trayRows.with(4, "C  ■ ■")), trayFigure(trayRows.with(4, "B  □ ■")),
    trayFigure(trayRows.with(4, "B  ■ ■ ■")),
  ]) {
    expect(explorationForLibraryProblem(item)).toBeNull();
    expect(isInteractiveLibraryProblem(item)).toBe(false);
  }
  expect(modelForLibraryProblem(snapshots)).toBeNull();
  expect(modelForLibraryProblem(tray)).toBeNull();
});

test("only a manual action changes the snapshot and every one of the six positions flips", () => {
  const model = exploration(snapshots);
  const lit = [1, 0, 1, 1, 1, 0];
  const flipped = [0, 1, 0, 0, 0, 1];
  const tally = Array<null>(7).fill(null);
  const tallyChoices = [0, 1, 2, 3, 4, 5, 6];
  const initial = {
    kind: "snapshots", width: 3, height: 2, current: { number: 1, cells: lit }, previous: null, canNext: true, canUndo: false,
    tally, tallyChoices,
  };
  expect(viewLibraryExploration(model)).toEqual(initial);
  let draft = editLibraryExploration(model, undefined, { kind: "undo" });
  expect(viewLibraryExploration(model, draft)).toEqual(initial);
  expect(editLibraryExploration(model, draft, place(1, 1))).toBe(draft);

  for (let number = 2; number <= 7; number++) {
    draft = editLibraryExploration(model, draft, { kind: "next" });
    const isOdd = number % 2 === 1;
    expect(viewLibraryExploration(model, draft)).toEqual({
      kind: "snapshots", width: 3, height: 2,
      current: { number, cells: isOdd ? lit : flipped },
      previous: { number: number - 1, cells: isOdd ? flipped : lit },
      canNext: number < 7, canUndo: true, tally, tallyChoices,
    });
  }

  expect(editLibraryExploration(model, draft, { kind: "next" })).toBe(draft);
  expect(viewLibraryExploration(model, editLibraryExploration(model, draft, { kind: "reset" }))).toEqual(initial);
  for (let number = 6; number >= 2; number--) {
    draft = editLibraryExploration(model, draft, { kind: "undo" });
    expect(viewLibraryExploration(model, draft)).toMatchObject({ current: { number }, previous: { number: number - 1 } });
  }
  draft = editLibraryExploration(model, draft, { kind: "undo" });
  expect(editLibraryExploration(model, draft, { kind: "undo" })).toBe(draft);
  expect(viewLibraryExploration(model, draft)).toEqual(initial);
});

test("every possible tray coordinate preserves bounds, order, overlap and full support", () => {
  const model = exploration(tray);
  const initial = trayView(model);
  const fullBottom = editLibraryExploration(model, undefined, place(2, 1));
  const A = "A";
  const B = "B";
  const C = "C";
  const fixtures = [
    { before: undefined, bar: A, expected: [
      ["unsupported", "unsupported", "unsupported", "out-of-bounds", "out-of-bounds"],
      [null, "overlap", "overlap", "out-of-bounds", "out-of-bounds"],
    ] },
    { before: fullBottom, bar: B, expected: [
      [null, null, null, null, "out-of-bounds"],
      ["overlap", "overlap", "overlap", "overlap", "out-of-bounds"],
    ] },
    ...[
      ["overlap", "overlap", null, "out-of-bounds", "out-of-bounds"],
      ["overlap", "overlap", "overlap", "out-of-bounds", "out-of-bounds"],
      ["overlap", "overlap", "overlap", "out-of-bounds", "out-of-bounds"],
      [null, "overlap", "overlap", "out-of-bounds", "out-of-bounds"],
    ].map((top, index) => ({
      before: editLibraryExploration(model, fullBottom, place(1, index + 1)), bar: C,
      expected: [top, ["overlap", "overlap", "overlap", "out-of-bounds", "out-of-bounds"]],
    })),
  ];

  for (const { before, bar, expected } of fixtures) {
    const current = trayView(model, before);
    expect(current.nextBar?.id).toBe(bar);
    for (const [rowIndex, outcomes] of expected.entries()) {
      for (const [columnIndex, kind] of outcomes.entries()) {
        const row = rowIndex + 1;
        const column = columnIndex + 1;
        const result = editLibraryExploration(model, before, place(row, column));
        const after = trayView(model, result);
        if (kind) {
          expect(after).toEqual({ ...current, feedback: { kind, bar, row, column } });
        } else {
          const occupied = after.cells.slice(rowIndex * 5 + columnIndex, rowIndex * 5 + columnIndex + current.nextBar!.length);
          expect(occupied).toEqual(Array(current.nextBar!.length).fill(bar));
          expect(after.feedback).toBeNull();
          expect(after.canUndo).toBe(true);
          expect(trayView(model, editLibraryExploration(model, result, { kind: "undo" }))).toEqual(current);
        }
      }
    }
  }

  for (const [row, column] of [[0, 1], [3, 1], [2, 0], [2, 6], [1.5, 1], [2, 1.5], [2, Infinity]]) {
    expect(trayView(model, editLibraryExploration(model, undefined, place(row, column)))).toEqual({
      ...initial, feedback: { kind: "out-of-bounds", bar: A, row, column },
    });
  }
});

test("undo removes one legal placement after rejected moves and both completions are accepted", () => {
  const model = exploration(tray);
  const start = editLibraryExploration(model, undefined, { kind: "reset" });
  expect(editLibraryExploration(model, start, { kind: "undo" })).toBe(start);
  expect(editLibraryExploration(model, start, { kind: "next" })).toBe(start);

  const firstBar = editLibraryExploration(model, start, place(2, 1));
  for (const bColumn of [2, 3]) {
    const secondBar = editLibraryExploration(model, firstBar, place(1, bColumn));
    expect(trayView(model, secondBar).feedback).toBeNull();
    const collision = editLibraryExploration(model, secondBar, place(1, 1));
    expect(trayView(model, collision).feedback?.kind).toBe("overlap");
    expect(editLibraryExploration(model, collision, { kind: "undo" })).toEqual(firstBar);
  }

  for (const [bColumn, cColumn] of [[1, 3], [4, 1]]) {
    const secondBar = editLibraryExploration(model, firstBar, place(1, bColumn));
    const completed = editLibraryExploration(model, secondBar, place(1, cColumn));
    const top = bColumn === 1 ? ["B", "B", "C", "C", "C"] : ["C", "C", "C", "B", "B"];
    expect(trayView(model, completed)).toEqual({
      ...trayView(model),
      cells: [...top, "A", "A", "A", "fixed", "fixed"], nextBar: null, feedback: null, canUndo: true,
    });
    expect(editLibraryExploration(model, completed, place(1, 1))).toBe(completed);
    expect(editLibraryExploration(model, completed, { kind: "undo" })).toEqual(secondBar);
    expect(editLibraryExploration(model, completed, { kind: "reset" })).toEqual(start);
  }
});

test.each([
  { item: snapshots, actions: [{ kind: "next" }] },
  { item: tray, actions: [place(2, 1), place(1, 4), place(1, 1)] },
] satisfies { item: LibraryProblem; actions: LibraryExplorationAction[] }[])(
  "keeps exploration and ordinary drafts independent for $item.id",
  ({ item, actions }) => {
    const model = exploration(item);
    const { answer } = item;
    const old = { ...blankLibraryDraft, value: "1", hint: true } satisfies LibraryDraft;
    const remaining = { ...old, phase: "checked" } as const;
    expect(viewLibraryExploration(model, undefined)).toEqual(viewLibraryExploration(model));
    const run = (draft: LibraryDraft, action: LibraryExplorationAction): LibraryDraft =>
      ({ ...draft, exploration: editLibraryExploration(model, draft.exploration, action) });
    const saved = actions.reduce(run, remaining);
    expect(libraryResult(answer, saved)).toBe("incorrect");
    expect(saved).toMatchObject(remaining);
    const restored = JSON.parse(JSON.stringify(saved)) as LibraryDraft;
    const otherEdition = { ...item, figure: { ...item.figure!, alt: "Інший опис" } };
    expect(viewLibraryExploration(exploration(otherEdition), restored.exploration))
      .toEqual(viewLibraryExploration(model, saved.exploration));

    const reset = run(restored, { kind: "reset" });
    expect(reset).toMatchObject(remaining);
    expect(viewLibraryExploration(model, reset.exploration)).toEqual(viewLibraryExploration(model));

    const entered = editLibraryDraft(answer, restored, { kind: "enter", value: String(answer) });
    const checked = editLibraryDraft(answer, entered, { kind: "check" });
    expect(libraryResult(answer, checked)).toBe("correct");
    expect(checked.exploration).toEqual(restored.exploration);
    expect(editLibraryDraft(answer, checked, { kind: "retry" })).toEqual(blankLibraryDraft);
    expect(restored).toEqual(saved);
  },
);

test("interactive filtering intersects topic, picture and scoped search with illustrated and text-only models", () => {
  const items = [
    problem("M071", { kind: "grid", rows: ["· 1", "1 □"], alt: "One clue" }, "logic"),
    problem("M079", { kind: "grid", rows: ["□ 1"], alt: "One light" }, "logic"),
    problem("M102", { kind: "diagram", rows: ["■ □  → □ ■"], alt: "Two boards" }),
    snapshots,
    problem("M107", undefined, "counting"),
    tray,
    { ...tray, id: "M115" },
  ];
  const filters = { ...blankLibraryFilters, activity: "interactive" } as const;
  const findIds = (extra: Partial<typeof blankLibraryFilters> = {}) =>
    findLibraryProblems(items, { ...filters, ...extra }, libraryWords("en").topics, "en").map(item => item.id);
  expect(findIds()).toEqual(["M071", "M079", "M102", "M104", "M107", "M113"]);
  expect(findIds({ topic: "geometry", pictures: "with" })).toEqual(["M102", "M113"]);
  expect(findIds({ topic: "patterns", queries: { en: "104", uk: "M113" } })).toEqual(["M104"]);
  expect(findIds({ topic: "patterns", queries: { en: "M113" } })).toEqual([]);
  expect(findIds({ pictures: "without" })).toEqual(["M107"]);
  expect(findIds({ pictures: "with" })).toEqual(["M071", "M079", "M102", "M104", "M113"]);
  expect(findIds({ queries: { en: "M115" }, activity: "" })).toEqual(["M115"]);
});

test.runIf(existsSync("content/library.json"))("five interactive cases have an original figure and M107 stays text-only", () => {
  const cases = readLibrary("content")!;
  for (const locale of ["en", "uk", "ru"] as const) {
    const { problems } = libraryEdition(cases, locale);
    const items = findLibraryProblems(problems, { ...blankLibraryFilters, activity: "interactive" }, libraryWords(locale).topics, locale);
    expect(items.map(item => item.id)).toEqual(["M071", "M079", "M102", "M104", "M107", "M113"]);
    expect(items.filter(item => !item.figure).map(item => item.id)).toEqual(["M107"]);
    expect(problems.filter(item => item.figure)).toHaveLength(37);
    expect(exploration(items[3])).toEqual(exploration(snapshots));
    expect(exploration(items[5])).toEqual(exploration(tray));
    expect([items[3].answer, items[5].answer]).toEqual([snapshots.answer, tray.answer]);
  }
});
