import { expect, it } from "vitest";
import { geometryCases } from "../../src/content/puzzle-geometry";
import { checkGeometry, editGeometry, geometryView, initialGeometry, type GeometryAction } from "../../src/learning/puzzle-geometry";
import { coverage, divideFigure, findConstruction, fitPieces, placePiece, rotatedPiece,
  type Cell, type Grid, type Pieces, type Placements, type Turns } from "../../src/math/puzzle-geometry";

const authored = [
  { id: "square-strip", source: ["##", "##"], target: ["####"], legal: 6, fit: 2, form: 4 },
  { id: "rectangle-stairs", source: ["###", "###"], target: ["##..", ".##.", "..##"], legal: 15, fit: 2, form: 4 },
  { id: "corner-arrow", source: ["###", ".##", ".##"], target: [".#.", "###", "###"], legal: 16, fit: 6, form: 6 },
  { id: "clipped-wave", source: [".##", "###", "###"], target: ["##..", "####", "..##"], legal: 28, fit: 2, form: 4 },
] as const;

const key = (point: Cell) => point.join(",");
const codes = (cells: readonly Cell[]) => cells.map(key).sort();

function readGrid(grid: Grid) {
  const cells: Cell[] = [];
  for (const [row, line] of grid.entries()) {
    for (const [column, symbol] of Array.from(line).entries()) {
      if (symbol === "#") cells.push([row, column]);
    }
  }
  return cells;
}

function adjacentComponent(cells: readonly Cell[]) {
  const reached = new Set(cells.slice(0, 1));
  for (const current of reached) {
    for (const next of cells) {
      const distance = Math.abs(current[0] - next[0]) + Math.abs(current[1] - next[1]);
      if (distance === 1) reached.add(next);
    }
  }
  return reached.size;
}

function turn(cells: readonly Cell[], rotation: Turns): Cell[] {
  return cells.map(([r, c]) => {
    const choices: Cell[] = [[r, c], [c, -r], [-r, -c], [-c, r]];
    return choices[rotation];
  });
}

function align(cells: readonly Cell[], point: Cell, target: Cell): Cell[] {
  return cells.map(([r, c]) => [r - point[0] + target[0], c - point[1] + target[1]]);
}

function anchored(cells: readonly Cell[], rotation: Turns, anchor: Cell) {
  const oriented = turn(cells, rotation);
  const top = oriented.reduce((best, cell) =>
    cell[0] < best[0] || (cell[0] === best[0] && cell[1] < best[1]) ? cell : best);
  return align(oriented, top, anchor);
}

function translatedOptions(piece: Cell[], target: Cell[]) {
  const targetKeys = new Set(target.map(key));
  const distinct = new Map<string, string[]>();
  for (const n of [0, 1, 2, 3] as const) {
    const oriented = turn(piece, n);
    for (const point of target) {
      const positions = codes(align(oriented, oriented[0], point));
      if (positions.every(position => targetKeys.has(position))) distinct.set(positions.join(";"), positions);
    }
  }
  return [...distinct.values()];
}

function covers(pieces: Pieces, placements: Placements, target: Cell[]) {
  if (!placements[1] || !placements[2]) return false;
  const first = anchored(pieces[1], placements[1].turns, placements[1].anchor);
  const second = anchored(pieces[2], placements[2].turns, placements[2].anchor);
  const used = codes([...first, ...second]);
  return used.join(";") === codes(target).join(";");
}

it.each(authored)("D32 independently enumerates every marked cut and distinct target construction for $id", expected => {
  const item = geometryCases.find(candidate => candidate.id === expected.id)!;
  expect(item.source).toEqual(expected.source);
  expect(item.target).toEqual(expected.target);
  const source = readGrid(expected.source);
  const target = readGrid(expected.target);
  expect(source).toHaveLength(target.length);
  const totalMasks = 2 ** source.length;
  let legal = 0;
  let fit = 0;
  let form = 0;
  for (let mask = 0; mask < totalMasks; mask++) {
    const inFirst = (index: number) => Math.floor(mask / 2 ** index) % 2 === 1;
    const first = source.filter((_, index) => inFirst(index));
    const second = source.filter((_, index) => !inFirst(index));
    const marks = first.map(key);
    const actual = divideFigure(item.source, marks);
    if (!first.length || !second.length) {
      expect(actual.kind).toBe("empty");
      continue;
    }
    const connected = adjacentComponent(first) === first.length && adjacentComponent(second) === second.length;
    expect(actual.kind).toBe(connected ? "cut" : "split");
    if (actual.kind !== "cut") continue;
    expect(codes(actual.pieces[1])).toEqual(codes(first));
    expect(codes(actual.pieces[2])).toEqual(codes(second));
    const firstOptions = translatedOptions(first, target);
    const secondOptions = translatedOptions(second, target);
    let valid = 0;
    for (const a of firstOptions) {
      for (const b of secondOptions) {
        if (b.every(point => !a.includes(point))) valid++;
      }
    }
    const solution = fitPieces(item.target, actual.pieces);
    expect(solution === null).toBe(valid === 0);
    if (solution) expect(covers({ 1: first, 2: second }, solution, target)).toBe(true);
    // Keep only masks containing the first source cell when counting an unlabeled cut.
    if (inFirst(0)) {
      legal++;
      if (valid) fit++;
      form += valid;
    }
  }
  expect({ legal, fit, form }).toEqual({ legal: expected.legal, fit: expected.fit, form: expected.form });
  const worked = findConstruction(item.source, item.target);
  expect(worked).not.toBeNull();
  if (!worked) return;
  expect(codes([...worked.pieces[1], ...worked.pieces[2]])).toEqual(codes(source));
  for (const piece of Object.values(worked.pieces)) expect(adjacentComponent(piece)).toBe(piece.length);
  expect(covers(worked.pieces, worked.placements, target)).toBe(true);
});

it("D32 retains an asymmetric shape, uses its top occupied square as anchor and cycles four turns", () => {
  const piece: Cell[] = [[4, 6], [5, 6], [6, 6], [6, 7]];
  for (const n of [0, 1, 2, 3] as const) {
    const oriented = turn(piece, n);
    const top = Math.min(...oriented.map(([r]) => r));
    const left = Math.min(...oriented.map(([, c]) => c));
    expect(codes(rotatedPiece(piece, n))).toEqual(codes(align(oriented, [top, left], [0, 0])));
    expect(codes(placePiece(piece, { anchor: [3, 5], turns: n }))).toEqual(codes(anchored(piece, n, [3, 5])));
  }
  const item = geometryCases[0];
  const change = (draft: typeof initialGeometry, action: GeometryAction) => editGeometry(item, draft, action);
  const cut = ([{ kind: "mark", key: "0,0" }, { kind: "mark", key: "1,0" }, { kind: "cut" }] as const)
    .reduce(change, initialGeometry);
  const fullTurn = Array.from({ length: 4 }).reduce<typeof initialGeometry>(draft => change(draft, { kind: "turn" }), cut);
  expect(fullTurn.rotations).toEqual(cut.rotations);
});

it("D32 distinguishes a disconnected or impossible cut from an exact-area failure", () => {
  const item = geometryCases[0];
  expect(divideFigure(item.source, ["0,0", "0,0"]).kind).toBe("invalid");
  expect(divideFigure(item.source, ["8,8"]).kind).toBe("invalid");
  expect(divideFigure(item.source, ["0,0", "1,1"]).kind).toBe("split");
  const impossible = { ...initialGeometry, cut: true, marks: ["0,0"] };
  expect(geometryView(item, impossible)).toMatchObject({ impossible: true, worked: null });
  const shown = geometryView(item, editGeometry(item, impossible, { kind: "show" }));
  expect(shown.worked).toMatchObject({ alternate: true });
  expect(shown.worked?.target.cells.every(cell => cell.pieces.length === 1)).toBe(true);
  expect(editGeometry(item, impossible, { kind: "undo" })).toMatchObject({ cut: false, marks: ["0,0"] });

  const base = { ...initialGeometry, cut: true, marks: ["0,0", "1,0"] };
  const proposal = (a: Cell, b: Cell): Placements => ({ 1: { anchor: a, turns: 1 }, 2: { anchor: b, turns: 1 } });
  expect(checkGeometry(item, { ...base, placements: proposal([0, 0], [0, 1]) }))
    .toEqual({ kind: "revise", missing: 0, overlap: 1, gaps: 1, outside: 0 });
  expect(checkGeometry(item, { ...base, placements: proposal([0, 0], [0, 3]) }))
    .toEqual({ kind: "revise", missing: 0, overlap: 0, gaps: 1, outside: 1 });
  expect(checkGeometry(item, base)).toEqual({ kind: "revise", missing: 2, overlap: 0, gaps: 4, outside: 0 });
  expect(checkGeometry(item, { ...base, placements: proposal([0, 0], [0, 2]) }).kind).toBe("success");
  const swapped = proposal([0, 2], [0, 0]);
  const final = { ...base, placements: swapped, phase: "checked" } as const;
  expect(checkGeometry(item, final).kind).toBe("success");
  expect(geometryView(item, final).worked).toMatchObject({ alternate: false, placements: swapped });
  const pieces = divideFigure(item.source, base.marks);
  expect(pieces.kind).toBe("cut");
  if (pieces.kind === "cut") {
    const result = coverage(item.target, pieces.pieces, proposal([0, 0], [0, 1]));
    expect(result.occupied.get("0,1")).toEqual([1, 2]);
    expect(result.gaps).toEqual(["0,3"]);
  }
  expect(editGeometry(item, final, { kind: "retry" })).toEqual(initialGeometry);
});
