import { expect, test } from "vitest";
import {
  blankCreativeCuts, blankCreativeGame, blankCreativeTiles, creativeTileExplanation, editCreativeCuts, editCreativeGame,
  editCreativeTiles, viewCreativeCuts, viewCreativeGame, viewCreativeTiles,
  type CreativeCutsDraft, type CreativeGameDraft, type CreativeTilesDraft,
} from "../../src/learning/library-creative";
import { checkCreativeCut } from "../../src/math/library-creative";

function selections(size: number, marks: number): boolean[][] {
  return Array.from({ length: 1 << size }, (_, mask) =>
    Array.from({ length: size }, (_, index) => Boolean(mask & (1 << index))))
    .filter(cells => cells.filter(Boolean).length === marks);
}

function coordinatesAdjacent(first: number, second: number, width: number) {
  return Math.abs(Math.floor(first / width) - Math.floor(second / width)) + Math.abs(first % width - second % width) === 1;
}

// Label groups by merging any two adjacent positions with matching states.
function independentCut(cells: boolean[]) {
  let group = cells.map((_, index) => index);
  const borders: { first: number; second: number }[] = [];
  for (let first = 0; first < cells.length; first++) {
    for (let second = first + 1; second < cells.length; second++) {
      if (!coordinatesAdjacent(first, second, 4)) continue;
      if (cells[first] === cells[second]) {
        const merge = group[second];
        group = group.map(label => label === merge ? group[first] : label);
      } else {
        borders.push({ first, second });
      }
    }
  }
  const connected = (chosen: boolean) => new Set(group.filter((_, index) => cells[index] === chosen)).size === 1;
  return { chosen: connected(true), other: connected(false), borders };
}

test("W25 cut validation agrees with all 924 balanced boards under an independent geometry check", () => {
  const layouts = selections(12, 6);
  expect(layouts).toHaveLength(924);
  const reasons = new Set<string>();
  for (const cells of layouts) {
    const { chosen, other, borders } = independentCut(cells);
    const result = checkCreativeCut(cells);
    if (chosen && other) {
      expect(result).toEqual({ kind: "valid", length: borders.length, edges: borders });
    } else {
      const expected = chosen ? "disconnected-other" : other ? "disconnected-chosen" : "disconnected-both";
      expect(result).toEqual({ kind: expected });
    }
    reasons.add(result.kind);
  }
  expect(reasons).toEqual(new Set(["valid", "disconnected-chosen", "disconnected-other", "disconnected-both"]));
  expect(checkCreativeCut(Array<boolean>(12).fill(false))).toEqual({ kind: "count" });
  expect(checkCreativeCut(Array<boolean>(6).fill(true))).toEqual({ kind: "count" });
});

function chooseCut(indices: number[], draft = blankCreativeCuts) {
  return indices.reduce((next, index) => editCreativeCuts(next, { kind: "cell", index }), draft);
}

test("W25 cuts report checked lengths only and preserve the best legal observation across undo and clear", () => {
  const firstTrial = chooseCut([0, 1, 2, 3, 4, 5]);
  expect(viewCreativeCuts(firstTrial)).toMatchObject({ selectedCount: 6, canUndo: true, feedback: null, best: null });
  const firstChecked = editCreativeCuts(firstTrial, { kind: "check" });
  expect(viewCreativeCuts(firstChecked)).toMatchObject({ best: 5, feedback: { kind: "valid", length: 5 } });
  expect(editCreativeCuts(firstChecked, { kind: "check" })).toBe(firstChecked);

  const undone = editCreativeCuts(firstChecked, { kind: "undo" });
  expect(viewCreativeCuts(undone)).toMatchObject({ selectedCount: 5, best: 5, feedback: null });
  const invalid = editCreativeCuts(undone, { kind: "check" });
  expect(viewCreativeCuts(invalid)).toMatchObject({ best: 5, feedback: { kind: "count" } });
  const cleared = editCreativeCuts(invalid, { kind: "reset" });
  expect(viewCreativeCuts(cleared)).toMatchObject({ selectedCount: 0, canUndo: false, best: 5, feedback: null });

  const otherTrial = chooseCut([0, 1, 4, 5, 8, 9], cleared);
  const otherChecked = editCreativeCuts(otherTrial, { kind: "check" });
  expect(viewCreativeCuts(otherChecked)).toMatchObject({ best: 3, feedback: { kind: "valid", length: 3 } });
  const repeated = chooseCut([0, 1, 2, 3, 4, 5], editCreativeCuts(otherChecked, { kind: "reset" }));
  expect(viewCreativeCuts(editCreativeCuts(repeated, { kind: "check" })))
    .toMatchObject({ best: 3, feedback: { kind: "valid", length: 5 } });
  for (const index of [-1, 12, 1.5, Infinity]) expect(editCreativeCuts(repeated, { kind: "cell", index })).toBe(repeated);
});

test("W25 explores every learner game outcome and the computer always makes an optimal legal reply", () => {
  const outcomes = new Set<"learner" | "computer">();
  const fallback = new Map<number, number>();
  const firstCanWin: boolean[] = [false];
  for (let left = 1; left <= 11; left++) {
    firstCanWin[left] = [1, 2, 3].some(take => take <= left && !firstCanWin[left - take]);
  }
  expect(viewCreativeGame(blankCreativeGame))
    .toEqual({ remaining: 11, choices: [1, 2, 3], history: [], winner: null, canUndo: false });

  function exercise(draft: CreativeGameDraft) {
    const { remaining, winner, choices } = viewCreativeGame(draft);
    expect(choices).toEqual([1, 2, 3].filter(count => count <= remaining));
    if (winner) {
      expect(remaining).toBe(0);
      expect(choices).toEqual([]);
      expect(editCreativeGame(draft, { kind: "take", count: 1 })).toBe(draft);
      expect(editCreativeGame(draft, { kind: "replay" })).toEqual(blankCreativeGame);
      outcomes.add(winner);
      return;
    }
    for (const count of [Infinity, NaN, 0, -1, 1.5, 4, remaining + 1]) {
      expect(editCreativeGame(draft, { kind: "take", count })).toBe(draft);
    }
    for (const taken of choices) {
      const after = editCreativeGame(draft, { kind: "take", count: taken });
      const exchange = after.history.slice(draft.history.length);
      expect(exchange[0]).toEqual({ actor: "learner", taken, remaining: remaining - taken });
      const playerLeft = exchange[0].remaining;
      if (playerLeft === 0) {
        expect(exchange).toHaveLength(1);
        expect(viewCreativeGame(after).winner).toBe("learner");
      } else {
        expect(exchange).toHaveLength(2);
        const reply = exchange[1];
        expect(reply.actor).toBe("computer");
        expect([1, 2, 3].filter(count => count <= playerLeft)).toContain(reply.taken);
        expect(reply.remaining).toBe(playerLeft - reply.taken);
        if (firstCanWin[playerLeft]) expect(firstCanWin[reply.remaining]).toBe(false);
        else fallback.set(playerLeft, reply.taken);
        expect(editCreativeGame(draft, { kind: "take", count: taken })).toEqual(after);
      }
      expect(editCreativeGame(after, { kind: "undo" })).toEqual(draft);
      exercise(after);
    }
  }

  exercise(blankCreativeGame);
  expect(outcomes).toEqual(new Set(["learner", "computer"]));
  expect(fallback).toEqual(new Map([[4, 1], [8, 2]]));
  expect(editCreativeGame(blankCreativeGame, { kind: "undo" })).toBe(blankCreativeGame);
});

const tileStart = [true, false, false, true, true, true, false, false, true];
type Pair = readonly [from: number, to: number];

function tileKey(cells: boolean[]) {
  return cells.map(cell => Number(cell)).join("");
}

// Traverse every tile board by breadth first search to obtain an independent shortest route.
function shortestRoutes() {
  const queue = [{ cells: tileStart, route: [] as Pair[] }];
  const routes = new Map([[tileKey(tileStart), [] as Pair[]]]);
  for (let next = 0; next < queue.length; next++) {
    const { cells, route } = queue[next];
    for (let from = 0; from < cells.length; from++) {
      if (!cells[from]) continue;
      for (let to = 0; to < cells.length; to++) {
        if (cells[to]) continue;
        const after = cells.with(from, false).with(to, true);
        const key = tileKey(after);
        if (routes.has(key)) continue;
        const path = [...route, [from, to] as const];
        routes.set(key, path);
        queue.push({ cells: after, route: path });
      }
    }
  }
  return routes;
}

function buildTarget(target: boolean[]) {
  return target.reduce((draft, occupied, index) =>
    occupied ? editCreativeTiles(draft, { kind: "cell", index }) : draft, blankCreativeTiles);
}

function moveTile(draft: CreativeTilesDraft, [from, to]: Pair) {
  return editCreativeTiles(editCreativeTiles(draft, { kind: "cell", index: from }), { kind: "cell", index: to });
}

test("W25 every distinct five-tile target can be reached in the independent shortest route", () => {
  expect(viewCreativeTiles(blankCreativeTiles).start).toEqual(tileStart);
  const routes = shortestRoutes();
  expect(routes.size).toBe(126);
  let distinct = 0;
  for (const target of selections(9, 5)) {
    const board = editCreativeTiles(buildTarget(target), { kind: "lock" });
    if (tileKey(target) === tileKey(tileStart)) {
      expect(board).toMatchObject({ phase: "design", feedback: "same-target" });
      continue;
    }
    distinct++;
    expect(viewCreativeTiles(board)).toMatchObject({ phase: "move", cells: tileStart, target, moves: 0, reached: false, feedback: null });
    expect(creativeTileExplanation(board)).toBeNull();
    const solution = routes.get(tileKey(target))!;
    const completed = solution.reduce(moveTile, board);
    const view = viewCreativeTiles(completed);
    expect(view).toMatchObject({ reached: true, moves: solution.length, cells: target, target, canUndo: true });
    expect(view).not.toHaveProperty("minimum");
    expect(view).not.toHaveProperty("isShortest");
    expect(creativeTileExplanation(completed)).toEqual({ moves: solution.length, minimum: solution.length, isShortest: true });
  }
  expect(distinct).toBe(125);
});

test("W25 tile selection, detour, undo, retry and edit preserve the intended boards", () => {
  const target = tileStart.with(0, false).with(1, true);
  const blankRejected = editCreativeTiles(blankCreativeTiles, { kind: "lock" });
  expect(viewCreativeTiles(blankRejected)).toMatchObject({ feedback: "count", phase: "design" });
  const excessive = editCreativeTiles(buildTarget(target.with(2, true)), { kind: "lock" });
  expect(viewCreativeTiles(excessive)).toMatchObject({ feedback: "count", phase: "design" });

  const locked = editCreativeTiles(buildTarget(target), { kind: "lock" });
  expect(editCreativeTiles(locked, { kind: "cell", index: 1 })).toBe(locked);
  const selected = editCreativeTiles(locked, { kind: "cell", index: 0 });
  expect(viewCreativeTiles(selected)).toMatchObject({ selected: 0, moves: 0, canUndo: false });
  expect(editCreativeTiles(selected, { kind: "cell", index: 0 })).toEqual(locked);
  expect(viewCreativeTiles(editCreativeTiles(selected, { kind: "cell", index: 3 })))
    .toMatchObject({ selected: 3, moves: 0 });
  for (const index of [-1, 9, 1.5, NaN]) expect(editCreativeTiles(selected, { kind: "cell", index })).toBe(selected);

  const inMotion = moveTile(locked, [0, 2]);
  const detour = moveTile(inMotion, [2, 1]);
  expect(viewCreativeTiles(detour)).toMatchObject({ target, cells: target, moves: 2, reached: true, selected: null });
  expect(creativeTileExplanation(detour)).toEqual({ moves: 2, minimum: 1, isShortest: false });
  expect(editCreativeTiles(detour, { kind: "cell", index: 1 })).toBe(detour);
  expect(creativeTileExplanation(editCreativeTiles(detour, { kind: "undo" }))).toBeNull();
  expect(editCreativeTiles(detour, { kind: "undo" })).toEqual(inMotion);
  expect(editCreativeTiles(detour, { kind: "retry" })).toEqual(locked);

  const reopened = editCreativeTiles(detour, { kind: "edit-target" });
  expect(viewCreativeTiles(reopened)).toMatchObject({ target, cells: tileStart, phase: "design", moves: 0, reached: false });
  const adjusted = editCreativeTiles(reopened, { kind: "cell", index: 1 });
  expect(viewCreativeTiles(adjusted)).toMatchObject({ targetCount: 4, feedback: null });
});

test("W25 language-independent drafts preserve partial trials and their undo data through serialization", () => {
  const cut = editCreativeCuts(chooseCut([0, 1, 2, 3, 4, 5]), { kind: "check" });
  const game = editCreativeGame(blankCreativeGame, { kind: "take", count: 3 });
  const target = tileStart.with(0, false).with(1, true);
  const tiles = editCreativeTiles(editCreativeTiles(buildTarget(target), { kind: "lock" }), { kind: "cell", index: 0 });
  const restored = JSON.parse(JSON.stringify({ cut, game, tiles })) as {
    cut: CreativeCutsDraft; game: CreativeGameDraft; tiles: CreativeTilesDraft;
  };
  expect(viewCreativeCuts(restored.cut)).toEqual(viewCreativeCuts(cut));
  expect(viewCreativeGame(restored.game)).toEqual(viewCreativeGame(game));
  expect(viewCreativeTiles(restored.tiles)).toEqual(viewCreativeTiles(tiles));
  expect(editCreativeGame(restored.game, { kind: "undo" })).toEqual(blankCreativeGame);
  expect(viewCreativeCuts(editCreativeCuts(restored.cut, { kind: "undo" })).selectedCount).toBe(5);
  expect(viewCreativeTiles(editCreativeTiles(restored.tiles, { kind: "cell", index: 1 })).reached).toBe(true);
});
