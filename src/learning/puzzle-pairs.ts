import { allPairs, pairFamilies, pairKey, type Pair, type PairMode } from "../math/puzzle-pairs";

type Notice = "blank" | "same" | "duplicate" | "added" | "removed" | "swapped";
type Result = "incomplete" | "complete" | "revealed";
type ModeDraft = {
  slots: Pair;
  pairs: Pair[];
  notice: Notice | null;
  result: Result | null;
  hinted: boolean;
};

export type PairDraft = { mode: PairMode; ordered: ModeDraft; unordered: ModeDraft };

export type PairAction =
  | { type: "mode"; mode: PairMode }
  | { type: "pick"; slot: 0 | 1; value: string }
  | { type: "remove"; pair: Pair }
  | { type: "add" | "swap" | "check" | "hint" | "reveal" | "retry" };

const empty = (): ModeDraft => ({ slots: ["", ""], pairs: [], notice: null, result: null, hinted: false });
const finished = ({ result }: ModeDraft) => result === "complete" || result === "revealed";
export const pairDraft = (): PairDraft => ({ mode: "ordered", ordered: empty(), unordered: empty() });

function editMode(objects: readonly string[], mode: PairMode, draft: ModeDraft, action: Exclude<PairAction, { type: "mode" }>): ModeDraft {
  if (action.type === "retry") return empty();
  if (finished(draft)) return draft;
  const [first, second] = draft.slots;
  switch (action.type) {
    case "pick":
      if (action.value && !objects.includes(action.value)) return draft;
      return { ...draft, notice: null, slots: action.slot === 0 ? [action.value, second] : [first, action.value] };
    case "swap":
      if (!first || !second || first === second) return draft;
      return { ...draft, slots: [second, first], notice: "swapped" };
    case "add":
      if (!objects.includes(first) || !objects.includes(second)) return { ...draft, notice: "blank" };
      if (first === second) return { ...draft, notice: "same" };
      if (draft.pairs.some(pair => pairKey(pair, mode) === pairKey(draft.slots, mode))) {
        return { ...draft, notice: "duplicate" };
      }
      return { ...draft, pairs: [...draft.pairs, draft.slots], notice: "added", result: null };
    case "remove": {
      const pairs = draft.pairs.filter(pair => pairKey(pair, mode) !== pairKey(action.pair, mode));
      if (pairs.length === draft.pairs.length) return draft;
      return { ...draft, pairs, notice: "removed", result: null };
    }
    case "check": {
      const expected = allPairs(objects, mode);
      const submitted = new Set(draft.pairs.map(pair => pairKey(pair, mode)));
      const complete = expected.length === submitted.size && expected.length === draft.pairs.length &&
        expected.every(pair => submitted.has(pairKey(pair, mode)));
      return { ...draft, notice: null, result: complete ? "complete" : "incomplete" };
    }
    case "hint": return { ...draft, hinted: !draft.hinted };
    case "reveal": return { ...draft, notice: null, result: "revealed" };
  }
}

export function editPairs(objects: readonly string[], draft: PairDraft, action: PairAction): PairDraft {
  if (action.type === "mode") return draft.mode === action.mode ? draft : { ...draft, mode: action.mode };
  const current = draft[draft.mode];
  const next = editMode(objects, draft.mode, current, action);
  return current === next ? draft : { ...draft, [draft.mode]: next };
}

export function pairView(objects: readonly string[], draft: PairDraft) {
  const current = draft[draft.mode];
  const done = finished(current);
  const families = done ? pairFamilies(objects) : [];
  const comparison = done && finished(draft.ordered) && finished(draft.unordered)
    ? { ordered: allPairs(objects, "ordered").length, unordered: families.length } : null;
  return { current, done, families, comparison, canSwap: !!current.slots[0] && !!current.slots[1] &&
    current.slots[0] !== current.slots[1] };
}
