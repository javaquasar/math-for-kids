export type Cell = readonly [row: number, column: number];
export type Grid = readonly string[];
export type PieceId = 1 | 2;
export type Turns = 0 | 1 | 2 | 3;
export type Placement = { anchor: Cell; turns: Turns };
export type Pieces = Record<PieceId, Cell[]>;
export type Placements = Record<PieceId, Placement | null>;

export const pieceIds = [1, 2] as const;
const turns = [0, 1, 2, 3] as const;
const steps: Cell[] = [[-1, 0], [1, 0], [0, -1], [0, 1]];

export function cellKey([row, column]: Cell) {
  return `${row},${column}`;
}

export function gridCells(grid: Grid) {
  return grid.flatMap((line, row) => Array.from(line, (char, column): Cell | null =>
    char === "#" ? [row, column] : null).filter(cell => cell !== null));
}

function connected(cells: Cell[]) {
  const remaining = new Set(cells.map(cellKey));
  const stack = [cells[0]];
  remaining.delete(cellKey(cells[0]));
  while (stack.length) {
    const [row, column] = stack.pop()!;
    for (const [dr, dc] of steps) {
      const neighbor: Cell = [row + dr, column + dc];
      if (remaining.delete(cellKey(neighbor))) stack.push(neighbor);
    }
  }
  return remaining.size === 0;
}

export function divideFigure(source: Grid, marks: readonly string[]) {
  const marked = new Set(marks);
  const cells = gridCells(source);
  const first = cells.filter(cell => marked.has(cellKey(cell)));
  const second = cells.filter(cell => !marked.has(cellKey(cell)));
  if (first.length !== marks.length) return { kind: "invalid" } as const;
  if (!first.length || !second.length) return { kind: "empty" } as const;
  if (!connected(first) || !connected(second)) return { kind: "split" } as const;
  return { kind: "cut", pieces: { 1: first, 2: second } satisfies Pieces } as const;
}

export function nextTurn(current: Turns) {
  return turns[(current + 1) % turns.length];
}

export function rotatedPiece(cells: Cell[], rotation: Turns): Cell[] {
  let oriented = cells;
  for (let turn = 0; turn < rotation; turn++) {
    oriented = oriented.map(([row, column]) => [column, -row]);
  }
  const top = Math.min(...oriented.map(([row]) => row));
  const left = Math.min(...oriented.map(([, column]) => column));
  return oriented.map(([row, column]): Cell => [row - top, column - left])
    .sort(([r1, c1], [r2, c2]) => r1 - r2 || c1 - c2);
}

// The placement anchor is the leftmost occupied cell in the piece's top row.
export function placePiece(piece: Cell[], placement: Placement): Cell[] {
  const cells = rotatedPiece(piece, placement.turns);
  const [top, left] = cells[0];
  const [row, column] = placement.anchor;
  return cells.map(([r, c]) => [r - top + row, c - left + column]);
}

export function gridSize(cells: Cell[]) {
  return {
    rows: Math.max(...cells.map(([row]) => row)) + 1,
    columns: Math.max(...cells.map(([, column]) => column)) + 1,
  };
}

export function coverage(target: Grid, pieces: Pieces, placements: Placements) {
  const targetKeys = new Set(gridCells(target).map(cellKey));
  const occupied = new Map<string, PieceId[]>();
  const missing: PieceId[] = [];
  const invalid: PieceId[] = [];
  for (const id of pieceIds) {
    const placement = placements[id];
    if (!placement) {
      missing.push(id);
      continue;
    }
    if (!turns.includes(placement.turns) || !validCell(placement.anchor)) {
      invalid.push(id);
      continue;
    }
    for (const cell of placePiece(pieces[id], placement)) {
      const key = cellKey(cell);
      occupied.set(key, [...(occupied.get(key) ?? []), id]);
    }
  }
  const outside = [...occupied.keys()].filter(key => !targetKeys.has(key));
  const overlaps = [...occupied].filter(([, ids]) => ids.length > 1).map(([key]) => key);
  const gaps = [...targetKeys].filter(key => !occupied.has(key));
  return { missing, invalid, outside, overlaps, gaps, occupied };
}

function validCell(cell: Cell) {
  return Array.isArray(cell) && cell.length === 2 && cell.every(Number.isSafeInteger);
}

export function boardLayout(grid: Grid, occupied: ReadonlyMap<string, readonly PieceId[]> = new Map(),
  preview: Cell[] = [], anchor?: Cell) {
  const previewKeys = new Set(preview.map(cellKey));
  const columns = grid[0].length;
  const cells = grid.flatMap((line, row) => Array.from(line, (char, column) => {
    const position: Cell = [row, column];
    const key = cellKey(position);
    return {
      key, position, row: row + 1, column: column + 1, inside: char === "#",
      pieces: occupied.get(key) ?? [],
      preview: previewKeys.has(key), anchor: anchor !== undefined && key === cellKey(anchor),
    };
  }));
  return { cells, columns, columnLabels: Array.from(grid[0], (_, index) => index + 1) };
}

export function pieceMap(pieces: Pieces) {
  return new Map(pieceIds.flatMap(id => pieces[id].map(cell => [cellKey(cell), [id]] as const)));
}

export function pieceLayout(piece: Cell[], id: PieceId, rotation: Turns) {
  const cells = rotatedPiece(piece, rotation);
  const keys = new Set(cells.map(cellKey));
  const { rows, columns } = gridSize(cells);
  const grid = Array.from({ length: rows }, (_, row) =>
    Array.from({ length: columns }, (_, column) => keys.has(cellKey([row, column])) ? "#" : ".").join(""));
  const occupied = new Map(cells.map(cell => [cellKey(cell), [id]]));
  return boardLayout(grid, occupied, [], cells[0]);
}

export function fitPieces(target: Grid, pieces: Pieces) {
  const cells = gridCells(target);
  const targetKeys = new Set(cells.map(cellKey));
  const options = (id: PieceId) => turns.flatMap(rotation => cells.flatMap(anchor => {
    const placement = { anchor, turns: rotation };
    const keys = placePiece(pieces[id], placement).map(cellKey);
    return keys.every(key => targetKeys.has(key)) ? [{ placement, keys }] : [];
  }));
  const second = options(2);
  if (pieces[1].length + pieces[2].length !== cells.length) return null;
  for (const first of options(1)) {
    const other = second.find(({ keys }) => keys.every(key => !first.keys.includes(key)));
    if (other) return { 1: first.placement, 2: other.placement };
  }
  return null;
}

export function findConstruction(source: Grid, target: Grid) {
  const keys = gridCells(source).sort(([r1, c1], [r2, c2]) => c1 - c2 || r1 - r2).map(cellKey);
  // Both pieces are labeled after the cut. For a worked example, swapping their
  // labels gives the same cut, so only consider partitions with the first cell.
  let selections: string[][] = [[keys[0]]];
  for (const key of keys.slice(1)) {
    selections = [...selections, ...selections.map(selection => [...selection, key])];
  }
  for (const marks of selections) {
    const cut = divideFigure(source, marks);
    if (cut.kind !== "cut") continue;
    const placements = fitPieces(target, cut.pieces);
    if (placements) return { marks, pieces: cut.pieces, placements };
  }
  return null;
}
