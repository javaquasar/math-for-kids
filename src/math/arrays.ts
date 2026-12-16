export type Rectangle = {
  supply: number;
  rows: number;
  columns: number;
  product: number;
  spare: number;
  missing: number;
  exact: boolean;
};

const limit = 36;
const frameBounds = "Frame sides must be positive whole numbers with at most 36 places";

function validateSupply(supply: number) {
  if (!Number.isInteger(supply) || supply < 1 || supply > limit) {
    throw new Error("Tile supply must be a whole number from 1 to 36");
  }
}

function rectangle(supply: number, rows: number, columns: number): Rectangle {
  const product = rows * columns;
  return {
    supply, rows, columns, product,
    spare: Math.max(0, supply - product),
    missing: Math.max(0, product - supply),
    exact: supply === product,
  };
}

export function arrange(supply: number, rows: number): Rectangle {
  validateSupply(supply);
  if (!Number.isInteger(rows) || rows < 1 || rows > supply) {
    throw new Error("Row count must be a whole number from 1 to the tile supply");
  }
  return rectangle(supply, rows, Math.floor(supply / rows));
}

export function maxColumns(rows: number): number {
  if (!Number.isInteger(rows) || rows < 1 || rows > limit) throw new Error(frameBounds);
  return Math.floor(limit / rows);
}

export function frame(supply: number, rows: number, columns: number): Rectangle {
  validateSupply(supply);
  const maximum = maxColumns(rows);
  if (!Number.isInteger(columns) || columns < 1 || columns > maximum) throw new Error(frameBounds);
  return rectangle(supply, rows, columns);
}

function validateRectangle(rect: Rectangle): Rectangle {
  const current = frame(rect.supply, rect.rows, rect.columns);
  if (rect.product !== current.product || rect.spare !== current.spare ||
      rect.missing !== current.missing || rect.exact !== current.exact) {
    throw new Error("Rectangle counts do not match its sides and tile supply");
  }
  return current;
}

export function turn(rect: Rectangle): Rectangle {
  const { supply, rows, columns, exact } = validateRectangle(rect);
  return exact ? rectangle(supply, columns, rows) : rect;
}

export function rowCounts(rect: Rectangle): { tiles: number; empty: number }[] {
  const { supply, rows, columns } = validateRectangle(rect);
  let remaining = supply;
  return Array.from({ length: rows }, () => {
    const tiles = Math.min(remaining, columns);
    remaining -= tiles;
    return { tiles, empty: columns - tiles };
  });
}

export function factorPairs(supply: number): [number, number][] {
  validateSupply(supply);
  const pairs: [number, number][] = [];
  for (let side = 1; side * side <= supply; side++) {
    if (supply % side === 0) pairs.push([side, supply / side]);
  }
  return pairs;
}
