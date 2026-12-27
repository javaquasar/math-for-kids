export const creativeCutBoard = { width: 4, height: 3, requiredCount: 6 } as const;

export type CreativeCutEdge = Readonly<{ first: number; second: number }>;
export type CreativeCutFeedback =
  | { kind: "count" | "disconnected-chosen" | "disconnected-other" | "disconnected-both" }
  | { kind: "valid"; length: number; edges: CreativeCutEdge[] };

const { width: cutWidth, height: cutHeight, requiredCount: cutAreaPerHalf } = creativeCutBoard;
const cutArea = cutWidth * cutHeight;
const cutEdges = Array.from({ length: cutArea }, (_, first) => {
  const edges: CreativeCutEdge[] = [];
  if (first % cutWidth < cutWidth - 1) edges.push({ first, second: first + 1 });
  if (first + cutWidth < cutArea) edges.push({ first, second: first + cutWidth });
  return edges;
}).flat();
const cutNeighbours = Array.from({ length: cutArea }, (_, cell) =>
  cutEdges.flatMap(({ first, second }) => first === cell ? [second] : second === cell ? [first] : []));

function connectedCutHalf(cells: readonly boolean[], chosen: boolean) {
  const start = cells.indexOf(chosen);
  const seen = new Set([start]);
  const pending = [start];
  while (pending.length) {
    const cell = pending.pop()!;
    for (const neighbour of cutNeighbours[cell]) {
      if (cells[neighbour] !== chosen || seen.has(neighbour)) continue;
      seen.add(neighbour);
      pending.push(neighbour);
    }
  }
  return seen.size === cutAreaPerHalf;
}

export function checkCreativeCut(cells: readonly boolean[]): CreativeCutFeedback {
  if (cells.length !== cutArea || creativeCellCount(cells) !== cutAreaPerHalf) return { kind: "count" };
  const chosenConnected = connectedCutHalf(cells, true);
  const otherConnected = connectedCutHalf(cells, false);
  if (!chosenConnected && !otherConnected) return { kind: "disconnected-both" };
  if (!chosenConnected) return { kind: "disconnected-chosen" };
  if (!otherConnected) return { kind: "disconnected-other" };
  const edges = cutEdges.filter(({ first, second }) => cells[first] !== cells[second]);
  return { kind: "valid", length: edges.length, edges };
}

export const creativeGameStart = 11;
const greatestTake = 3;

export function creativeGameChoices(remaining: number) {
  return Array.from({ length: Math.min(greatestTake, remaining) }, (_, index) => index + 1);
}

export function creativeComputerTake(remaining: number) {
  if (remaining === 0) return null;
  const period = greatestTake + 1;
  const excess = remaining % period;
  // With no forcing move, use the number of full groups as a reproducible legal choice.
  return excess || Math.min(greatestTake, remaining / period);
}

export const creativeTileBoard = {
  width: 3, height: 3, requiredCount: 5,
  start: [true, false, false, true, true, true, false, false, true],
} as const;

export function creativeCellCount(cells: readonly boolean[]) {
  return cells.filter(Boolean).length;
}

export function creativeTilesMatch(first: readonly boolean[], second: readonly boolean[]) {
  return first.length === second.length && first.every((cell, index) => cell === second[index]);
}

export type CreativeTargetRejection = "count" | "same-target";

export function checkCreativeTileTarget(target: readonly boolean[]): CreativeTargetRejection | null {
  if (target.length !== creativeTileBoard.start.length || creativeCellCount(target) !== creativeTileBoard.requiredCount) {
    return "count";
  }
  return creativeTilesMatch(target, creativeTileBoard.start) ? "same-target" : null;
}

export function minimumCreativeTileMoves(target: readonly boolean[]) {
  return target.filter((occupied, index) => occupied && !creativeTileBoard.start[index]).length;
}
