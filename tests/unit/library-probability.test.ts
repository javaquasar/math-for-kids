import { expect, test } from "vitest";
import { editLibraryDraft, libraryResult } from "../../src/learning/library";
import {
  editLibraryProbability, probabilityForLibraryProblem, readLibraryProbability, viewLibraryProbability,
  type LibraryProbabilityAction, type LibraryProbabilityDraft,
} from "../../src/learning/library-probability";
import {
  isLibraryProbabilityPairList, libraryProbabilityPairKey, libraryProbabilityRate, libraryProbabilityTally,
  libraryProbabilityWins, sampleLibraryProbability, type LibraryProbabilityPair,
} from "../../src/math/library-probability";

const tiles = ["1-circle", "1-triangle", "1-square", "2-circle", "2-triangle", "2-square"] as const;
const pairs = tiles.flatMap((first, index) => tiles.slice(index + 1).map(second => [first, second] as const));
const win = ["1-circle", "2-triangle"] as const;
const loss = ["1-circle", "1-triangle"] as const;
const open = () => editLibraryProbability(undefined, { kind: "open" });

function act(draft: LibraryProbabilityDraft, ...actions: LibraryProbabilityAction[]) {
  return actions.reduce(editLibraryProbability, draft);
}

function add(draft: LibraryProbabilityDraft, [first, second]: LibraryProbabilityPair) {
  return act(draft, { kind: "choose", position: 0, tile: first }, { kind: "choose", position: 1, tile: second }, { kind: "add" });
}

test("only activates for the reviewed tile arrangement of M118", () => {
  const figure = { kind: "grid" as const, rows: ["1○ 1△ 1□", "2○ 2△ 2□"], alt: "Two rows" };
  expect(probabilityForLibraryProblem({ id: "M118", figure })).toBe(true);
  expect(probabilityForLibraryProblem({ id: "M117", figure })).toBe(false);
  expect(probabilityForLibraryProblem({ id: "M118", figure: { ...figure, rows: [...figure.rows].reverse() } })).toBe(false);
});

test("six then five equal-width ranges reach all ordered outcomes without replacement", () => {
  const ordered = [];
  for (let first = 0; first < 6; first++) {
    for (let second = 0; second < 5; second++) {
      const rolls = [(first + 0.5) / 6, (second + 0.5) / 5];
      const pick = sampleLibraryProbability(() => rolls.shift()!);
      expect(rolls).toEqual([]);
      expect(pick).toEqual([tiles[first], tiles.filter(tile => tile !== tiles[first])[second]]);
      const [a, b] = pick.map(tile => tile.split("-"));
      expect(libraryProbabilityWins(pick)).toBe(a[0] !== b[0] && a[1] !== b[1]);
      ordered.push(pick);
    }
  }

  expect(new Set(ordered.map(libraryProbabilityPairKey)).size).toBe(30);
  expect(new Set(ordered.map(pair => [...pair].sort().join("/"))).size).toBe(15);
  expect(libraryProbabilityTally(ordered)).toEqual({ wins: 12, total: 30 });
  expect(sampleLibraryProbability(() => 0)).toEqual(["1-circle", "1-triangle"]);
  expect(sampleLibraryProbability(() => 0.99999)).toEqual(["2-square", "2-triangle"]);
});

test("batch results match the same single draws on a fresh six-tile tray each time", () => {
  const sequence = [...pairs, win, win, loss, loss, win];
  const draw = (trials: readonly LibraryProbabilityPair[]): LibraryProbabilityAction => ({ kind: "draw", trials });
  const individual = sequence.reduce((draft, trial) => act(draft, draw([trial])), open());
  const repeated = act(open(), draw(sequence.slice(0, 10)), draw(sequence.slice(10)));
  expect(repeated.trials).toEqual(individual.trials);
  expect(repeated.trials).toEqual({ total: 20, wins: 9, last: win });
  expect(repeated.prediction).toBeNull();
  expect(viewLibraryProbability(repeated, true)).toMatchObject({
    complete: false, exact: undefined, observed: { value: 0.45, rounded: false },
  });
  expect(act(repeated, { kind: "undo" }).trials).toEqual(act(open(), draw(sequence.slice(0, 10))).trials);
  expect(act(repeated, draw([win, loss])).trials).toEqual(repeated.trials);
  expect(act(repeated, draw([["1-circle", "1-circle"]])).trials).toEqual(repeated.trials);
});

test("checks whole-percent predictions and locks them after the first trial", () => {
  let draft = open();
  expect(viewLibraryProbability(draft, false).observed).toBeUndefined();
  for (const invalid of ["101", "-1", "25.5", "a number", "9".repeat(65)]) {
    draft = act(draft, { kind: "predictionInput", value: invalid }, { kind: "savePrediction" });
    expect(draft).toMatchObject({ prediction: null, predictionError: true });
  }
  draft = act(draft, { kind: "predictionInput", value: " 0 " }, { kind: "savePrediction" });
  expect(draft).toMatchObject({ prediction: 0, predictionError: false });
  draft = act(draft, { kind: "predictionInput", value: "100" }, { kind: "savePrediction" }, { kind: "draw", trials: [loss] });
  expect(draft.prediction).toBe(100);
  expect(viewLibraryProbability(draft, false).observed).toEqual({ value: 0, rounded: false });
  expect(act(draft, { kind: "predictionInput", value: "40" }, { kind: "savePrediction" })).toEqual(draft);
  expect(act(draft, { kind: "undo" })).toMatchObject({ prediction: 100, trials: { total: 0 } });
  expect(libraryProbabilityRate({ wins: 1, total: 3 })).toEqual({ value: 1 / 3, rounded: true });
});

test("the first draw uses the visible entry and keeps an invalid entry available for correction", () => {
  const saved = act(open(), { kind: "predictionInput", value: "30" }, { kind: "savePrediction" });
  const draw = { kind: "draw", trials: [win] } as const;
  const invalid = act(saved, { kind: "predictionInput", value: "105" }, draw);
  expect(invalid).toMatchObject({ predictionError: true, prediction: 30, predictionInput: "105", trials: { total: 0 } });
  expect(viewLibraryProbability(invalid, false).needsPredictionCorrection).toBe(true);

  const drawn = act(invalid, { kind: "predictionInput", value: "75" }, draw);
  expect(drawn).toMatchObject({ predictionError: false, prediction: 75, trials: { total: 1 } });
  expect(act(drawn, { kind: "undo" })).toMatchObject({ prediction: 30, predictionInput: "75", trials: { total: 0 } });
  expect(act(saved, { kind: "predictionInput", value: "" }, draw).prediction).toBeNull();
  expect(readLibraryProbability({ ...drawn, predictionError: true })).toEqual(readLibraryProbability(undefined));
  expect(readLibraryProbability({ ...saved, predictionError: true })).toEqual(readLibraryProbability(undefined));
});

test("reveals fractions only from a checked complete list and the percent only with answer disclosure", () => {
  let draft = open();
  draft = add(draft, ["1-circle", "1-circle"]);
  expect(viewLibraryProbability(draft, false).pairResult).toBe("self");
  draft = add(draft, win);
  draft = add(draft, ["2-triangle", "1-circle"]);
  expect(viewLibraryProbability(draft, false)).toMatchObject({
    pairResult: "duplicate", tally: { wins: 1, total: 1 },
  });
  draft = act(draft, { kind: "check" });
  expect(viewLibraryProbability(draft, true)).toMatchObject({
    pairResult: "incomplete", complete: false, exact: undefined,
  });

  draft = pairs.toReversed().filter(pair => libraryProbabilityPairKey(pair) !== libraryProbabilityPairKey(win))
    .reduce(add, draft);
  expect(viewLibraryProbability(draft, true)).toMatchObject({ complete: false, exact: undefined });
  draft = act(draft, { kind: "check" }, { kind: "draw", trials: [win] }, { kind: "draw", trials: [loss] });
  expect(viewLibraryProbability(draft, false)).toMatchObject({
    pairResult: "complete", tally: { wins: 6, total: 15 }, exact: undefined, observed: { value: 0.5 },
  });
  expect(viewLibraryProbability(draft, true)).toMatchObject({ exact: 0.4, observed: { value: 0.5 } });
  draft = act(draft, { kind: "draw", trials: [win] }, { kind: "draw", trials: [loss] }, { kind: "draw", trials: [loss] });
  expect(viewLibraryProbability(draft, true)).toMatchObject({ exact: 0.4, observed: { value: 0.4 } });
  const removed = act(draft, { kind: "remove", key: libraryProbabilityPairKey(win) });
  expect(viewLibraryProbability(removed, true).exact).toBeUndefined();
  expect(viewLibraryProbability(act(removed, { kind: "undo" }), true).exact).toBe(0.4);
  expect(isLibraryProbabilityPairList([win, win])).toBe(false);
  expect(isLibraryProbabilityPairList([["2-triangle", "1-circle"]])).toBe(false);
});

test("bounds repeated and single draws and can undo the final full batch", () => {
  let draft = { ...open(), trials: { total: 990, wins: 3, last: loss } };
  const batch = { kind: "draw", trials: Array.from({ length: 10 }, () => win) } as const;
  const single = { kind: "draw", trials: [loss] } as const;
  expect(viewLibraryProbability(draft, false)).toMatchObject({ canDraw: true, canBatch: true });
  const topped = act(draft, batch);
  expect(topped.trials).toEqual({ total: 1000, wins: 13, last: win });
  expect(viewLibraryProbability(topped, false)).toMatchObject({ canDraw: false, canBatch: false });
  expect(act(topped, single)).toEqual(topped);
  expect(act(topped, { kind: "undo" }).trials).toEqual(draft.trials);
  draft = { ...draft, trials: { total: 991, wins: 3, last: loss } };
  expect(viewLibraryProbability(draft, false)).toMatchObject({ canDraw: true, canBatch: false });
  expect(act(draft, batch).trials).toEqual(draft.trials);
  expect(act(draft, single).trials.total).toBe(992);
});

test("keeps bounded recoverable work and validates both current and undo snapshots", () => {
  const blank = readLibraryProbability(undefined);
  let draft = add(open(), win);
  for (let i = 0; i < 21; i++) draft = act(draft, { kind: "draw", trials: [win] });
  expect(draft.undo).toHaveLength(20);
  expect(readLibraryProbability(JSON.parse(JSON.stringify(draft)))).toEqual(draft);
  expect(readLibraryProbability({ ...draft, pairs: [win, win] })).toEqual(blank);
  expect(readLibraryProbability({ ...draft, undo: [{ ...draft, input: [null, "unknown"] }] })).toEqual(blank);
  expect(readLibraryProbability({ ...draft, undo: Array(21).fill(draft) })).toEqual(blank);
  expect(readLibraryProbability({ ...draft, trials: { total: 1, wins: 0, last: win } })).toEqual(blank);
  const closed = act(draft, { kind: "close" });
  const reloaded = act(readLibraryProbability(JSON.parse(JSON.stringify(closed))), { kind: "open" });
  expect(reloaded).toEqual(draft);

  const reset = act(draft, { kind: "reset" });
  expect(reset).toMatchObject({ pairs: [], trials: { total: 0, wins: 0, last: null }, open: true });
  expect(act(reset, { kind: "reset" })).toEqual(reset);
  expect(act(reset, { kind: "undo" })).toMatchObject({ pairs: [win], trials: { total: 21, wins: 21 } });
  const ordinary = { value: "40", phase: "editing", invalid: false, hint: true, probability: draft } as const;
  expect(libraryResult(40, ordinary)).toBeNull();
  expect(editLibraryDraft(40, ordinary, { kind: "retry" })).toEqual({ value: null, phase: "editing", invalid: false, hint: false });
});
