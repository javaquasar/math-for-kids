import { logicMatchings, logicSolutions, matchesClue, type LogicGrid, type Matching } from "../math/puzzle-logic-grid";

export type LogicMark = "unknown" | "yes" | "no";
type Marks = Record<string, Record<string, Exclude<LogicMark, "unknown">>>;
type Result = "conflict" | "clue" | "incomplete" | "complete" | "revealed";
type Feedback =
  | { kind: "row" | "column"; id: string }
  | { kind: "no-matching" }
  | { kind: "clue"; clue: string; combined: boolean };

export type LogicDraft = { marks: Marks; result: Result | null; feedback: Feedback | null; hint: 0 | 1 | 2 };
export type LogicAction =
  | { type: "mark"; row: string; column: string }
  | { type: "check" | "hint" | "reveal" | "retry" };

export const logicDraft = (): LogicDraft => ({ marks: {}, result: null, feedback: null, hint: 0 });
export const logicMark = (draft: LogicDraft, row: string, column: string): LogicMark => draft.marks[row]?.[column] ?? "unknown";
const done = (draft: LogicDraft) => draft.result === "complete" || draft.result === "revealed";

export function logicCorrectionCell(grid: LogicGrid, draft: LogicDraft) {
  const cells = grid.rows.flatMap(row => grid.columns.map(column =>
    ({ row: row.id, column: column.id, mark: logicMark(draft, row.id, column.id) })));
  const { feedback, result } = draft;
  if (feedback?.kind === "row" || feedback?.kind === "column") {
    return cells.find(cell => cell[feedback.kind] === feedback.id && cell.mark === "yes") ?? cells[0];
  }
  if (result === "incomplete") {
    const matched = new Set(cells.filter(cell => cell.mark === "yes").map(cell => cell.row));
    return cells.find(cell => !matched.has(cell.row) && cell.mark === "unknown") ?? cells[0];
  }
  if (feedback?.kind === "clue") {
    const clue = grid.clues.find(clue => clue.id === feedback.clue);
    const marked = cells.find(cell => cell.mark !== "unknown" &&
      (cell.row === clue?.row || (clue?.kind === "before" && cell.row === clue.other)));
    if (marked) return marked;
  }
  return cells.find(cell => cell.mark !== "unknown") ?? cells[0];
}

function fitsMarks(grid: LogicGrid, draft: LogicDraft, matching: Matching) {
  return grid.rows.every(row => grid.columns.every(column => {
    const mark = logicMark(draft, row.id, column.id);
    return mark === "unknown" || (matching[row.id] === column.id) === (mark === "yes");
  }));
}

function check(grid: LogicGrid, draft: LogicDraft): Pick<LogicDraft, "result" | "feedback"> {
  const countInRow = (row: string) => grid.columns.filter(column => logicMark(draft, row, column.id) === "yes").length;
  const row = grid.rows.find(row => countInRow(row.id) > 1);
  if (row) return { result: "conflict", feedback: { kind: "row", id: row.id } };
  const column = grid.columns.find(column => grid.rows.filter(row => logicMark(draft, row.id, column.id) === "yes").length > 1);
  if (column) return { result: "conflict", feedback: { kind: "column", id: column.id } };
  const candidates = logicMatchings(grid).filter(matching => fitsMarks(grid, draft, matching));
  if (!candidates.length) return { result: "conflict", feedback: { kind: "no-matching" } };
  const incompatible = grid.clues.find(clue => candidates.every(matching => !matchesClue(matching, clue, grid.columns)));
  if (incompatible) return { result: "clue", feedback: { kind: "clue", clue: incompatible.id, combined: false } };
  let remaining = candidates;
  for (const clue of grid.clues) {
    remaining = remaining.filter(matching => matchesClue(matching, clue, grid.columns));
    if (!remaining.length) return { result: "clue", feedback: { kind: "clue", clue: clue.id, combined: true } };
  }
  return { result: grid.rows.every(row => countInRow(row.id) === 1) ? "complete" : "incomplete", feedback: null };
}

export function editLogicGrid(grid: LogicGrid, draft: LogicDraft, action: LogicAction): LogicDraft {
  if (action.type === "retry") return logicDraft();
  if (done(draft)) return draft;
  switch (action.type) {
    case "mark": {
      const { row, column } = action;
      if (!grid.rows.some(value => value.id === row) || !grid.columns.some(value => value.id === column)) return draft;
      const marks = { ...draft.marks[row] };
      const mark = logicMark(draft, row, column);
      if (mark === "no") delete marks[column];
      else marks[column] = mark === "unknown" ? "yes" : "no";
      return { ...draft, marks: { ...draft.marks, [row]: marks }, result: null, feedback: null };
    }
    case "hint": return { ...draft, hint: draft.hint === 0 ? 1 : draft.hint === 1 ? 2 : 0 };
    case "check": return { ...draft, ...check(grid, draft) };
    case "reveal": return { ...draft, result: "revealed", feedback: null };
  }
}

export function logicView(grid: LogicGrid, draft: LogicDraft) {
  const finished = done(draft);
  // Cases are accepted only with one solution.
  const [worked] = finished ? logicSolutions(grid) : [];
  return { done: finished, worked: worked ?? null };
}
