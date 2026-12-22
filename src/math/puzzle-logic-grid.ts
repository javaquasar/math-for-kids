export type LogicClue =
  | { id: string; kind: "is" | "is-not"; row: string; column: string }
  | { id: string; kind: "before"; row: string; other: string };

export type LogicGrid = {
  rows: readonly { id: string }[];
  columns: readonly { id: string }[];
  clues: readonly LogicClue[];
};

export type Matching = Record<string, string>;

export function logicMatchings({ rows, columns }: Omit<LogicGrid, "clues">): Matching[] {
  if (rows.length !== columns.length) return [];
  function match(index: number, available: readonly string[]): Matching[] {
    if (index === rows.length) return [{}];
    return available.flatMap(column =>
      match(index + 1, available.filter(id => id !== column)).map(rest => ({ [rows[index].id]: column, ...rest })));
  }
  return match(0, columns.map(column => column.id));
}

export function matchesClue(matching: Matching, clue: LogicClue, columns: LogicGrid["columns"]) {
  switch (clue.kind) {
    case "is": return matching[clue.row] === clue.column;
    case "is-not": return matching[clue.row] !== clue.column;
    case "before":
      return columns.findIndex(column => column.id === matching[clue.row]) <
        columns.findIndex(column => column.id === matching[clue.other]);
  }
}

export function logicSolutions(grid: LogicGrid) {
  return logicMatchings(grid).filter(matching => grid.clues.every(clue => matchesClue(matching, clue, grid.columns)));
}

export function validateLogicGrid(grid: LogicGrid) {
  const rows = new Set(grid.rows.map(row => row.id));
  const columns = new Set(grid.columns.map(column => column.id));
  if (grid.rows.length !== 3 || rows.size !== 3 || grid.columns.length !== 3 || columns.size !== 3) {
    throw new Error("Expected three distinct rows and columns");
  }
  const clueIds = new Set(grid.clues.map(clue => clue.id));
  if (clueIds.size !== grid.clues.length || grid.clues.some(clue =>
    !rows.has(clue.row) || (clue.kind === "before" ? !rows.has(clue.other) : !columns.has(clue.column)))) {
    throw new Error("Invalid clue references");
  }
  if (logicSolutions(grid).length !== 1) throw new Error("Expected exactly one solution");
}
