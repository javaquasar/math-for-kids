export type LibraryModelKind = "moves" | "mosaic" | "lights";
export type LibraryCell = 0 | 1 | 2;
type Shape = { width: number; height: number };
export type LibraryModel = Shape & (
  | { kind: "moves"; start: LibraryCell[]; target: LibraryCell[] }
  | { kind: "mosaic"; rowTargets: number[]; columnTargets: number[] }
  | { kind: "lights"; clues: (number | null)[] }
);

const tileRow = /^([■□](?: [■□])*) {2,}(?:→ )?([■□](?: [■□])*)$/;
const digits = /^[0-9]+$/;

function widthOf(rows: string[][]) {
  const width = rows[0]?.length ?? 0;
  return rows.every(row => row.length === width) ? width : 0;
}

export function readTileBoards(rows: string[]) {
  const before: string[][] = [];
  const after: string[][] = [];
  if (rows.filter(row => row.includes("→")).length !== 1) return null;
  for (const row of rows) {
    const groups = row.match(tileRow);
    if (!groups) return null;
    before.push(groups[1].split(" "));
    after.push(groups[2].split(" "));
  }
  const width = widthOf(before);
  return width && widthOf(after) === width ? { before, after, width } : null;
}

export function readLibraryModel(kind: LibraryModelKind, rows: string[]): LibraryModel | null {
  if (kind === "moves") {
    const boards = readTileBoards(rows);
    if (!boards) return null;
    const occupancy = (board: string[][]) => board.flat().map(cell => cell === "■" ? 1 : 0);
    return { kind, width: boards.width, height: rows.length, start: occupancy(boards.before), target: occupancy(boards.after) };
  }

  const grid = rows.map(row => row.split(" "));
  const width = widthOf(grid);
  if (!width) return null;
  if (kind === "lights") {
    if (grid.flat().some(cell => cell !== "□" && !digits.test(cell))) return null;
    return { kind, width, height: grid.length, clues: grid.flat().map(cell => cell === "□" ? null : Number(cell)) };
  }

  const [header, ...body] = grid;
  const [corner, ...columnTargets] = header;
  const rowTargets = body.map(row => row[0]);
  if (corner !== "·" || !columnTargets.length || !body.length ||
    ![...columnTargets, ...rowTargets].every(target => digits.test(target)) ||
    !body.every(row => row.slice(1).every(cell => cell === "□"))) return null;
  return { kind, width: width - 1, height: body.length, rowTargets: rowTargets.map(Number), columnTargets: columnTargets.map(Number) };
}

export function libraryCoordinates(width: number, index: number) {
  return { row: Math.floor(index / width) + 1, column: index % width + 1 };
}

export function occupiedKey(cells: LibraryCell[]) {
  return cells.map(cell => cell === 1 ? "1" : "0").join("");
}

export type LibraryLayoutMismatch =
  | { kind: "row" | "column"; index: number; actual: number; target: number }
  | { kind: "clue"; row: number; column: number; actual: number; target: number };

export function checkLibraryLayout(model: Exclude<LibraryModel, { kind: "moves" }>, cells: LibraryCell[]): LibraryLayoutMismatch | null {
  if (model.kind === "mosaic") {
    const rowCounts = model.rowTargets.map(() => 0);
    const columnCounts = model.columnTargets.map(() => 0);
    for (const [index, cell] of cells.entries()) {
      if (cell !== 1) continue;
      const { row, column } = libraryCoordinates(model.width, index);
      rowCounts[row - 1]++;
      columnCounts[column - 1]++;
    }
    const row = model.rowTargets.findIndex((target, index) => rowCounts[index] !== target);
    if (row !== -1) return { kind: "row", index: row + 1, actual: rowCounts[row], target: model.rowTargets[row] };
    const column = model.columnTargets.findIndex((target, index) => columnCounts[index] !== target);
    return column === -1 ? null :
      { kind: "column", index: column + 1, actual: columnCounts[column], target: model.columnTargets[column] };
  }

  for (const [index, target] of model.clues.entries()) {
    if (target === null) continue;
    const { row, column } = libraryCoordinates(model.width, index);
    const actual = cells.filter((cell, neighbour) => {
      if (cell !== 1 || neighbour === index) return false;
      const other = libraryCoordinates(model.width, neighbour);
      return Math.abs(other.row - row) <= 1 && Math.abs(other.column - column) <= 1;
    }).length;
    if (actual !== target) return { kind: "clue", row, column, actual, target };
  }
  return null;
}
