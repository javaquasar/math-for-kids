type Shape = { width: number; height: number };
export type LampState = 0 | 1;
export type LibrarySnapshots = Shape & { kind: "snapshots"; start: LampState[] };
export type LibraryBarId = "A" | "B" | "C";
export type LibraryBar = { id: LibraryBarId; length: number };
export type LibraryTrayCell = "fixed" | LibraryBarId | null;
export type LibraryTray = Shape & {
  kind: "tray";
  columns: number[];
  start: LibraryTrayCell[];
  bars: LibraryBar[];
};

export type LibraryExploration = LibrarySnapshots | LibraryTray;

export const librarySnapshotCount = 7;

export function librarySnapshotTallyValues(model: LibrarySnapshots) {
  return Array.from({ length: model.start.length + 1 }, (_, count) => count);
}

export function readLibrarySnapshots(rows: string[]): LibrarySnapshots | null {
  const grid = rows.map(row => row.split(" "));
  if (grid.length !== 2 || grid.some(row =>
    row.length !== 3 || row.some(cell => cell !== "●" && cell !== "○"))) return null;
  return { kind: "snapshots", width: grid[0].length, height: grid.length,
    start: grid.flat().map(cell => cell === "●" ? 1 : 0) };
}

const barIds = ["A", "B", "C"] as const;

export function readLibraryTray(rows: string[]): LibraryTray | null {
  if (rows.length !== 3 + barIds.length) return null;
  const [header, top, bottom, ...barsInFigure] = rows;
  const labels = header.split(" ");
  if (labels.some((label, index) => label !== String(index + 1))) return null;
  const grid = [top.split(" "), bottom.split(" ")];
  const width = labels.length;
  if (grid.some(row => row.length !== width || row.some(cell => cell !== "■" && cell !== "□"))) return null;

  const bars: LibraryBar[] = [];
  for (const [index, row] of barsInFigure.entries()) {
    const [label, ...cells] = row.split(/ +/);
    const id = barIds[index];
    if (label !== id || cells.length === 0 || cells.length > width || cells.some(cell => cell !== "■")) return null;
    bars.push({ id, length: cells.length });
  }

  const start = grid.flat().map<LibraryTrayCell>(cell => cell === "■" ? "fixed" : null);
  if (bars.reduce((sum, bar) => sum + bar.length, 0) !== start.filter(cell => cell === null).length) return null;
  return { kind: "tray", width, height: grid.length, columns: labels.map(Number), start, bars };
}

export function librarySnapshot(model: LibrarySnapshots, number: number) {
  const cells = number % 2 === 1 ? model.start : model.start.map<LampState>(cell => cell === 0 ? 1 : 0);
  return { number, cells };
}

export type LibraryTrayPlacement = { row: number; column: number };
export type LibraryTrayRejection = "out-of-bounds" | "overlap" | "unsupported";

function trayPlacementCells(width: number, bar: LibraryBar, { row, column }: LibraryTrayPlacement) {
  const left = (row - 1) * width + column - 1;
  return Array.from({ length: bar.length }, (_, offset) => left + offset);
}

export function libraryTrayCells(model: LibraryTray, placements: LibraryTrayPlacement[]) {
  const cells = model.start.slice();
  for (const [index, placement] of placements.entries()) {
    const bar = model.bars[index];
    for (const cell of trayPlacementCells(model.width, bar, placement)) cells[cell] = bar.id;
  }
  return cells;
}

export function checkLibraryTrayPlacement(
  model: LibraryTray, cells: LibraryTrayCell[], bar: LibraryBar, placement: LibraryTrayPlacement,
): LibraryTrayRejection | null {
  const { row, column } = placement;
  if (!Number.isInteger(row) || !Number.isInteger(column) || row < 1 || row > model.height ||
    column < 1 || column + bar.length - 1 > model.width) return "out-of-bounds";
  const occupied = trayPlacementCells(model.width, bar, placement);
  if (occupied.some(index => cells[index] !== null)) return "overlap";
  if (row < model.height && occupied.some(index => cells[index + model.width] === null)) return "unsupported";
  return null;
}
