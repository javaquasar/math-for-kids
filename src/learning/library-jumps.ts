import {
  changeLibraryJumpCount, describeLibraryJumps, emptyLibraryJumpCounts, isLibraryJumpCounts,
  type LibraryJumpCounts, type LibraryJumpSize,
} from "../math/library-jumps";

export type LibraryJumpsDraft = {
  open: boolean;
  counts: LibraryJumpCounts;
  history: readonly LibraryJumpCounts[];
};

export type LibraryJumpsAction =
  | { kind: "toggle" | "undo" | "reset" }
  | { kind: "change"; length: LibraryJumpSize; step: 1 | -1 };

const initial: LibraryJumpsDraft = { open: false, counts: emptyLibraryJumpCounts, history: [] };
const historyLimit = 20;

export function readLibraryJumps(saved: LibraryJumpsDraft | undefined): LibraryJumpsDraft {
  if (!saved) return initial;
  const open = saved.open === true;
  if (!isLibraryJumpCounts(saved.counts)) return { ...initial, open };
  const history = saved.history;
  if (Array.isArray(history) && history.length <= historyLimit && history.every(isLibraryJumpCounts) && open === saved.open) {
    return saved;
  }
  return { open, counts: saved.counts, history: [] };
}

export function viewLibraryJumps(previous: LibraryJumpsDraft | undefined) {
  const { counts, open, history } = readLibraryJumps(previous);
  return { ...describeLibraryJumps(counts), open, canUndo: history.length > 0 };
}

export function editLibraryJumps(previous: LibraryJumpsDraft | undefined, action: LibraryJumpsAction): LibraryJumpsDraft {
  const saved = readLibraryJumps(previous);
  switch (action.kind) {
    case "toggle": return { ...saved, open: !saved.open };
    case "reset": return { ...initial, open: saved.open };
    case "undo": {
      const counts = saved.history.at(-1);
      return counts ? { ...saved, counts, history: saved.history.slice(0, -1) } : saved;
    }
    case "change": {
      const counts = changeLibraryJumpCount(saved.counts, action.length, action.step);
      if (counts === saved.counts) return saved;
      return { ...saved, counts, history: [...saved.history.slice(1 - historyLimit), saved.counts] };
    }
  }
}
