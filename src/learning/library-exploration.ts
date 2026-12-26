import {
  checkLibraryTrayPlacement, librarySnapshot, libraryTrayCells, type LibraryBarId, type LibraryExploration,
  type LibraryTrayPlacement, type LibraryTrayRejection,
} from "../math/library-exploration";

type TrayFeedback = LibraryTrayPlacement & { kind: LibraryTrayRejection; bar: LibraryBarId };
type SnapshotsDraft = { kind: "snapshots"; number: number };
type TrayDraft = { kind: "tray"; placements: LibraryTrayPlacement[]; feedback: TrayFeedback | null };

export type LibraryExplorationDraft = SnapshotsDraft | TrayDraft;
export type LibraryExplorationAction =
  | { kind: "next" | "undo" | "reset" }
  | ({ kind: "place" } & LibraryTrayPlacement);

const lastSnapshot = 7;

function snapshotDraft(saved: LibraryExplorationDraft | undefined): SnapshotsDraft {
  return saved?.kind === "snapshots" ? saved : { kind: "snapshots", number: 1 };
}

function trayDraft(saved: LibraryExplorationDraft | undefined): TrayDraft {
  return saved?.kind === "tray" ? saved : { kind: "tray", placements: [], feedback: null };
}

export function viewLibraryExploration(model: LibraryExploration, saved?: LibraryExplorationDraft) {
  const { kind, width, height } = model;
  if (kind === "snapshots") {
    const { number } = snapshotDraft(saved);
    const canUndo = number > 1;
    return {
      kind, width, height, current: librarySnapshot(model, number),
      previous: canUndo ? librarySnapshot(model, number - 1) : null,
      canNext: number < lastSnapshot, canUndo,
    };
  }

  const { placements, feedback } = trayDraft(saved);
  return {
    kind, width, height, columns: model.columns, cells: libraryTrayCells(model, placements),
    bars: model.bars, nextBar: model.bars[placements.length] ?? null, canUndo: placements.length > 0, feedback,
  };
}

export function editLibraryExploration(
  model: LibraryExploration, saved: LibraryExplorationDraft | undefined, action: LibraryExplorationAction,
): LibraryExplorationDraft {
  if (model.kind === "snapshots") {
    const draft = snapshotDraft(saved);
    const { number } = draft;
    if (action.kind === "next" && number < lastSnapshot) return { ...draft, number: number + 1 };
    if (action.kind === "undo" && number > 1) return { ...draft, number: number - 1 };
    return action.kind === "reset" ? snapshotDraft(undefined) : draft;
  }

  const draft = trayDraft(saved);
  if (action.kind === "reset") return trayDraft(undefined);
  if (action.kind === "undo" && draft.placements.length > 0) {
    return { ...draft, placements: draft.placements.slice(0, -1), feedback: null };
  }
  const bar = model.bars[draft.placements.length];
  if (action.kind !== "place" || !bar) return draft;
  const { row, column } = action;
  const placement = { row, column };
  const problem = checkLibraryTrayPlacement(model, libraryTrayCells(model, draft.placements), bar, placement);
  if (problem) return { ...draft, feedback: { ...placement, kind: problem, bar: bar.id } };
  return { ...draft, placements: [...draft.placements, placement], feedback: null };
}
