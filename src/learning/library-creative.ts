import {
  checkCreativeCut, checkCreativeTileTarget, creativeCellCount, creativeComputerTake, creativeCutBoard, creativeGameChoices,
  creativeGameStart, creativeTileBoard, creativeTilesMatch, minimumCreativeTileMoves, type CreativeTargetRejection,
} from "../math/library-creative";

type CellAction = { kind: "cell"; index: number };

function isCellIndex(cells: boolean[], index: number) {
  return Number.isInteger(index) && index >= 0 && index < cells.length;
}

export type CreativeCutsDraft = {
  cells: boolean[];
  history: boolean[][];
  checked: boolean;
  best: number | null;
};

export type CreativeCutsAction = CellAction | { kind: "check" | "undo" | "reset" };

export const blankCreativeCuts: CreativeCutsDraft = {
  cells: Array<boolean>(creativeCutBoard.width * creativeCutBoard.height).fill(false), history: [], checked: false, best: null,
};

export function viewCreativeCuts(draft: CreativeCutsDraft) {
  return {
    ...creativeCutBoard, cells: draft.cells, selectedCount: creativeCellCount(draft.cells),
    best: draft.best, canUndo: draft.history.length > 0, feedback: draft.checked ? checkCreativeCut(draft.cells) : null,
  };
}

export function editCreativeCuts(draft: CreativeCutsDraft, action: CreativeCutsAction): CreativeCutsDraft {
  switch (action.kind) {
    case "cell": {
      const { index } = action;
      if (!isCellIndex(draft.cells, index)) return draft;
      return {
        ...draft, cells: draft.cells.with(index, !draft.cells[index]),
        history: [...draft.history, draft.cells], checked: false,
      };
    }
    case "check": {
      if (draft.checked) return draft;
      const result = checkCreativeCut(draft.cells);
      const best = result.kind === "valid" ? Math.min(draft.best ?? result.length, result.length) : draft.best;
      return { ...draft, checked: true, best };
    }
    case "undo": {
      const cells = draft.history.at(-1);
      return cells ? { ...draft, cells, history: draft.history.slice(0, -1), checked: false } : draft;
    }
    case "reset":
      return { ...blankCreativeCuts, best: draft.best };
  }
}

type GameActor = "learner" | "computer";
type GameTurn = { actor: GameActor; taken: number; remaining: number };

export type CreativeGameDraft = { history: GameTurn[] };
export type CreativeGameAction = { kind: "take"; count: number } | { kind: "undo" | "replay" };

export const blankCreativeGame: CreativeGameDraft = { history: [] };

export function viewCreativeGame(draft: CreativeGameDraft) {
  const last = draft.history.at(-1);
  const remaining = last?.remaining ?? creativeGameStart;
  return {
    remaining, choices: creativeGameChoices(remaining), history: draft.history,
    winner: last?.remaining === 0 ? last.actor : null, canUndo: draft.history.length > 0,
  };
}

export function editCreativeGame(draft: CreativeGameDraft, action: CreativeGameAction): CreativeGameDraft {
  switch (action.kind) {
    case "replay":
      return blankCreativeGame;
    case "undo": {
      const turn = draft.history.findLastIndex(({ actor }) => actor === "learner");
      return turn === -1 ? draft : { history: draft.history.slice(0, turn) };
    }
    case "take": {
      const { remaining, choices } = viewCreativeGame(draft);
      if (!choices.includes(action.count)) return draft;
      const afterLearner = remaining - action.count;
      const history: GameTurn[] = [...draft.history, { actor: "learner", taken: action.count, remaining: afterLearner }];
      const taken = creativeComputerTake(afterLearner);
      if (taken !== null) history.push({ actor: "computer", taken, remaining: afterLearner - taken });
      return { history };
    }
  }
}

export type CreativeTilesDraft = {
  phase: "design" | "move";
  target: boolean[];
  cells: boolean[];
  history: boolean[][];
  selected: number | null;
  feedback: CreativeTargetRejection | null;
};

export type CreativeTilesAction = CellAction | { kind: "lock" | "undo" | "retry" | "edit-target" };

export const blankCreativeTiles: CreativeTilesDraft = {
  phase: "design", target: creativeTileBoard.start.map(() => false), cells: [...creativeTileBoard.start],
  history: [], selected: null, feedback: null,
};

function reachedTileTarget(draft: CreativeTilesDraft) {
  return draft.phase === "move" && creativeTilesMatch(draft.cells, draft.target);
}

export function viewCreativeTiles(draft: CreativeTilesDraft) {
  const { phase, cells, target, selected, feedback } = draft;
  return {
    ...creativeTileBoard, phase, cells, target, selected, feedback,
    targetCount: creativeCellCount(target), moves: draft.history.length,
    reached: reachedTileTarget(draft), canUndo: draft.history.length > 0,
  };
}

export function editCreativeTiles(draft: CreativeTilesDraft, action: CreativeTilesAction): CreativeTilesDraft {
  if (draft.phase === "design") {
    if (action.kind === "cell" && isCellIndex(draft.target, action.index)) {
      return { ...draft, target: draft.target.with(action.index, !draft.target[action.index]), feedback: null };
    }
    if (action.kind === "lock") {
      const feedback = checkCreativeTileTarget(draft.target);
      return feedback ? { ...draft, feedback } : { ...draft, phase: "move", feedback: null };
    }
    return draft;
  }

  switch (action.kind) {
    case "retry":
      return { ...blankCreativeTiles, phase: "move", target: draft.target };
    case "edit-target":
      return { ...blankCreativeTiles, target: draft.target };
    case "undo": {
      const cells = draft.history.at(-1);
      return cells ? { ...draft, cells, history: draft.history.slice(0, -1), selected: null } : draft;
    }
    case "cell": {
      const { index } = action;
      if (!isCellIndex(draft.cells, index) || reachedTileTarget(draft)) return draft;
      if (draft.cells[index]) return { ...draft, selected: draft.selected === index ? null : index };
      if (draft.selected === null) return draft;
      const cells = draft.cells.with(draft.selected, false).with(index, true);
      return { ...draft, cells, history: [...draft.history, draft.cells], selected: null };
    }
    case "lock":
      return draft;
  }
}

export function creativeTileExplanation(draft: CreativeTilesDraft) {
  if (!reachedTileTarget(draft)) return null;
  const minimum = minimumCreativeTileMoves(draft.target);
  const moves = draft.history.length;
  return { minimum, moves, isShortest: moves === minimum };
}
