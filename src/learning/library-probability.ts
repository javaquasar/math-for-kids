import type { LibraryProblem } from "../content/library";
import { readLibraryInteger } from "../math/library";
import {
  isLibraryProbabilityPair, isLibraryProbabilityPairList, isLibraryProbabilityTile, libraryProbabilityCompleteList,
  libraryProbabilityPair, libraryProbabilityPairKey, libraryProbabilityRate, libraryProbabilityTally,
  libraryProbabilityTile, libraryProbabilityTiles, libraryProbabilityWins,
  type LibraryProbabilityPair, type LibraryProbabilityTile,
} from "../math/library-probability";

export {
  libraryProbabilityPairKey, libraryProbabilityTile, libraryProbabilityTiles, sampleLibraryProbability,
} from "../math/library-probability";
export type { LibraryProbabilityShape, LibraryProbabilityTile } from "../math/library-probability";

const glyphs = { circle: "○", triangle: "△", square: "□" };

export function libraryProbabilityTileGlyph(tile: LibraryProbabilityTile) {
  const { number, shape } = libraryProbabilityTile(tile);
  return number + glyphs[shape];
}

export function probabilityForLibraryProblem({ id, figure }: Pick<LibraryProblem, "id" | "figure">) {
  if (id !== "M118" || figure?.kind !== "grid") return false;
  const labels = libraryProbabilityTiles.map(libraryProbabilityTileGlyph);
  const rows = [labels.slice(0, 3).join(" "), labels.slice(3).join(" ")];
  return figure.rows.length === rows.length && rows.every((row, index) => figure.rows[index] === row);
}

type Trials = { total: number; wins: number; last: LibraryProbabilityPair | null };
type PairInput = readonly [LibraryProbabilityTile | null, LibraryProbabilityTile | null];
type Work = {
  prediction: number | null;
  predictionInput: string;
  trials: Trials;
  pairs: readonly LibraryProbabilityPair[];
  input: PairInput;
  checked: boolean;
};

type PairError = "missing" | "self" | "duplicate";

export type LibraryProbabilityDraft = Work & {
  open: boolean;
  predictionError: boolean;
  pairError: PairError | null;
  undo: readonly Work[];
};

export type LibraryProbabilityAction =
  | { kind: "open" | "close" | "savePrediction" | "add" | "check" | "undo" | "reset" }
  | { kind: "predictionInput"; value: string }
  | { kind: "draw"; trials: readonly LibraryProbabilityPair[] }
  | { kind: "choose"; position: 0 | 1; tile: LibraryProbabilityTile | null }
  | { kind: "remove"; key: string };

export const libraryProbabilityTrialLimit = 1000;
export const libraryProbabilityBatchSize = 10;
const undoLimit = 20;
const predictionLimit = 16;

function blankWork(): Work {
  return { prediction: null, predictionInput: "", trials: { total: 0, wins: 0, last: null }, pairs: [], input: [null, null], checked: false };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function boundedInteger(value: unknown, maximum: number): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= maximum;
}

function cleanPredictionInput(value: string) {
  const bounded = value.length > predictionLimit ? value.slice(0, predictionLimit - 1) + "?" : value;
  return bounded.replace(/[^0-9\s?]/gu, "?");
}

function enteredPrediction(value: string): number | null | "invalid" {
  const input = value.trim();
  if (!input) return null;
  const prediction = readLibraryInteger(input);
  return prediction !== null && prediction <= 100 ? prediction : "invalid";
}

function isTrials(value: unknown): value is Trials {
  if (!isRecord(value) || !boundedInteger(value.total, libraryProbabilityTrialLimit) ||
    !boundedInteger(value.wins, value.total)) return false;
  if (!value.total) return value.last === null;
  return isLibraryProbabilityPair(value.last) &&
    (libraryProbabilityWins(value.last) ? value.wins > 0 : value.wins < value.total);
}

function isInput(value: unknown): value is PairInput {
  return Array.isArray(value) && value.length === 2 &&
    (value[0] === null || isLibraryProbabilityTile(value[0])) && (value[1] === null || isLibraryProbabilityTile(value[1]));
}

function isWork(value: unknown): value is Work {
  return isRecord(value) && (value.prediction === null || boundedInteger(value.prediction, 100)) &&
    typeof value.predictionInput === "string" && cleanPredictionInput(value.predictionInput) === value.predictionInput &&
    isTrials(value.trials) && isLibraryProbabilityPairList(value.pairs) && isInput(value.input) && typeof value.checked === "boolean";
}

function copyWork({ prediction, predictionInput, trials, pairs, input, checked }: Work): Work {
  return { prediction, predictionInput, trials, pairs, input, checked };
}

function canResetProbability(draft: LibraryProbabilityDraft) {
  return draft.predictionInput !== "" || draft.prediction !== null || draft.trials.total > 0 ||
    draft.pairs.length > 0 || draft.input.some(Boolean) || draft.checked || draft.pairError !== null;
}

function pairInputError({ input: [first, second], pairs }: Work): PairError | null {
  if (!first || !second) return "missing";
  if (first === second) return "self";
  const key = libraryProbabilityPairKey(libraryProbabilityPair(first, second));
  return pairs.some(pair => libraryProbabilityPairKey(pair) === key) ? "duplicate" : null;
}

export function readLibraryProbability(saved: unknown): LibraryProbabilityDraft {
  if (isRecord(saved)) {
    const { open, predictionError, pairError, undo } = saved;
    if (typeof open === "boolean" && typeof predictionError === "boolean" &&
      Array.isArray(undo) && undo.length <= undoLimit && isWork(saved) &&
      (!predictionError || (!saved.trials.total && enteredPrediction(saved.predictionInput) === "invalid"))) {
      const history: unknown[] = Array.from(undo);
      const currentPairError = pairError === null ? null : pairInputError(saved);
      if (pairError === currentPairError && history.every(isWork)) return {
        ...copyWork(saved), open, predictionError, pairError: currentPairError, undo: history.map(copyWork),
      };
    }
  }
  return { ...blankWork(), open: false, predictionError: false, pairError: null, undo: [] };
}

export function editLibraryProbability(saved: unknown, action: LibraryProbabilityAction): LibraryProbabilityDraft {
  const draft = readLibraryProbability(saved);
  if (action.kind === "open") return { ...draft, open: true };
  if (!draft.open) return draft;

  function record(work: Work): LibraryProbabilityDraft {
    return { ...draft, ...copyWork(work), predictionError: false, pairError: null,
      undo: [...draft.undo.slice(1 - undoLimit), copyWork(draft)],
    };
  }

  switch (action.kind) {
    case "close": return { ...draft, open: false };
    case "predictionInput":
      return draft.trials.total ? draft : { ...draft, predictionInput: cleanPredictionInput(action.value), predictionError: false };
    case "savePrediction": {
      if (draft.trials.total) return draft;
      const prediction = enteredPrediction(draft.predictionInput);
      if (prediction === "invalid") return { ...draft, predictionError: true };
      return prediction === draft.prediction ? { ...draft, predictionError: false } : record({ ...draft, prediction });
    }
    case "draw": {
      const draws = Array.from(action.trials);
      const { trials } = draft;
      if ((draws.length !== 1 && draws.length !== libraryProbabilityBatchSize) ||
        draws.length + trials.total > libraryProbabilityTrialLimit || !draws.every(isLibraryProbabilityPair)) return draft;
      const prediction = trials.total ? draft.prediction : enteredPrediction(draft.predictionInput);
      if (prediction === "invalid") return { ...draft, predictionError: true };
      const tally = libraryProbabilityTally(draws);
      return record({ ...draft, prediction,
        trials: { total: trials.total + tally.total, wins: trials.wins + tally.wins, last: draws.at(-1)! },
      });
    }
    case "choose": {
      const { tile, position } = action;
      if (tile !== null && !isLibraryProbabilityTile(tile)) return draft;
      const input: PairInput = position === 0 ? [tile, draft.input[1]] : [draft.input[0], tile];
      return { ...draft, input, pairError: null };
    }
    case "add": {
      const pairError = pairInputError(draft);
      const [first, second] = draft.input;
      if (pairError || !first || !second) return { ...draft, pairError };
      return record({ ...draft, pairs: [...draft.pairs, libraryProbabilityPair(first, second)], input: [null, null], checked: false });
    }
    case "remove": {
      const pairs = draft.pairs.filter(pair => libraryProbabilityPairKey(pair) !== action.key);
      return pairs.length === draft.pairs.length ? draft : record({ ...draft, pairs, checked: false });
    }
    case "check":
      return { ...draft, checked: true, pairError: null };
    case "undo": {
      const work = draft.undo.at(-1);
      return work ? { ...draft, ...copyWork(work), predictionError: false, pairError: null, undo: draft.undo.slice(0, -1) } : draft;
    }
    case "reset": return canResetProbability(draft) ? record(blankWork()) : draft;
  }
}

export function viewLibraryProbability(draft: LibraryProbabilityDraft, answerDisclosed: boolean) {
  const tally = libraryProbabilityTally(draft.pairs);
  const complete = draft.checked && libraryProbabilityCompleteList(draft.pairs);
  const pairResult: PairError | "complete" | "incomplete" | undefined =
    draft.pairError ?? (draft.checked ? (complete ? "complete" : "incomplete") : undefined);
  return {
    entries: draft.pairs.map(pair => ({ pair, wins: libraryProbabilityWins(pair) })),
    tally, complete,
    pairResult,
    exact: complete && answerDisclosed ? libraryProbabilityRate(tally)?.value : undefined,
    lastWin: draft.trials.last ? libraryProbabilityWins(draft.trials.last) : undefined,
    observed: libraryProbabilityRate(draft.trials),
    needsPredictionCorrection: !draft.trials.total && enteredPrediction(draft.predictionInput) === "invalid",
    canDraw: draft.trials.total < libraryProbabilityTrialLimit,
    canBatch: draft.trials.total + libraryProbabilityBatchSize <= libraryProbabilityTrialLimit,
    canReset: canResetProbability(draft),
  };
}
