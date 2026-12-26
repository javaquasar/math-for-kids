import { checkLibraryLayout, occupiedKey, type LibraryCell, type LibraryModel } from "../math/library-model";

type Feedback = "invalid" | "saved" | "duplicate" | "opened";
export type LibraryModelDraft = {
  cells: LibraryCell[];
  history: LibraryCell[][];
  selected: number | null;
  marking: boolean;
  found: LibraryCell[][];
  feedback: Feedback | null;
};

export type LibraryModelAction =
  | { kind: "cell" | "open"; index: number }
  | { kind: "marking"; marking: boolean }
  | { kind: "undo" | "reset" | "record" };

export function blankLibraryModel(model: LibraryModel): LibraryModelDraft {
  return {
    cells: model.kind === "moves" ? model.start : Array<LibraryCell>(model.width * model.height).fill(0),
    history: [], selected: null, marking: false, found: [], feedback: null,
  };
}

function changeCells(draft: LibraryModelDraft, cells: LibraryCell[]): LibraryModelDraft {
  if (cells.every((cell, index) => cell === draft.cells[index])) return draft;
  return { ...draft, cells, history: [...draft.history, draft.cells], selected: null, feedback: null };
}

export function editLibraryModel(
  model: LibraryModel, saved: LibraryModelDraft | undefined, action: LibraryModelAction,
): LibraryModelDraft {
  const draft = saved ?? blankLibraryModel(model);
  switch (action.kind) {
    case "marking":
      return model.kind !== "moves" ? { ...draft, marking: action.marking } : draft;
    case "reset":
      return { ...blankLibraryModel(model), found: draft.found };
    case "undo": {
      const previous = draft.history.at(-1);
      return previous ? { ...draft, cells: previous, history: draft.history.slice(0, -1), selected: null, feedback: null } : draft;
    }
    case "open": {
      const cells = draft.found[action.index];
      return cells ? { ...changeCells(draft, cells), feedback: "opened" } : draft;
    }
    case "record": {
      if (model.kind === "moves") return draft;
      if (checkLibraryLayout(model, draft.cells)) return { ...draft, feedback: "invalid" };
      const key = occupiedKey(draft.cells);
      if (draft.found.some(found => occupiedKey(found) === key)) return { ...draft, feedback: "duplicate" };
      const layout = draft.cells.map(cell => cell === 1 ? 1 : 0);
      return { ...draft, found: [...draft.found, layout], feedback: "saved" };
    }
    case "cell": {
      const { index } = action;
      if (!Number.isInteger(index) || index < 0 || index >= draft.cells.length) return draft;
      if (model.kind === "lights" && model.clues[index] !== null) return draft;
      const current = draft.cells[index];
      if (model.kind === "moves") {
        if (current === 1) return { ...draft, selected: draft.selected === index ? null : index };
        if (draft.selected === null) return draft;
        const cells = draft.cells.slice();
        cells[draft.selected] = 0;
        cells[index] = 1;
        return changeCells(draft, cells);
      }

      const mark = draft.marking ? 2 : 1;
      const cells = draft.cells.slice();
      cells[index] = current === mark ? 0 : mark;
      return changeCells(draft, cells);
    }
  }
}

export function libraryModelFeedback(model: LibraryModel, draft: LibraryModelDraft) {
  if (model.kind === "moves") {
    return occupiedKey(draft.cells) === occupiedKey(model.target) ? { kind: "target" } as const : null;
  }
  if (draft.feedback === "invalid") return checkLibraryLayout(model, draft.cells);
  return draft.feedback ? { kind: draft.feedback } as const : null;
}
