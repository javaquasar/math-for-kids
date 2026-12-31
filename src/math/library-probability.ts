const tiles = {
  "1-circle": { number: 1, shape: "circle" },
  "1-triangle": { number: 1, shape: "triangle" },
  "1-square": { number: 1, shape: "square" },
  "2-circle": { number: 2, shape: "circle" },
  "2-triangle": { number: 2, shape: "triangle" },
  "2-square": { number: 2, shape: "square" },
} as const;

export type LibraryProbabilityTile = keyof typeof tiles;
export type LibraryProbabilityShape = typeof tiles[LibraryProbabilityTile]["shape"];
export type LibraryProbabilityPair = readonly [LibraryProbabilityTile, LibraryProbabilityTile];
export const libraryProbabilityTiles = Object.keys(tiles) as LibraryProbabilityTile[];

export function libraryProbabilityTile(tile: LibraryProbabilityTile) {
  return tiles[tile];
}

export function isLibraryProbabilityTile(value: unknown): value is LibraryProbabilityTile {
  return typeof value === "string" && Object.hasOwn(tiles, value);
}

export function isLibraryProbabilityPair(value: unknown): value is LibraryProbabilityPair {
  return Array.isArray(value) && value.length === 2 && isLibraryProbabilityTile(value[0]) &&
    isLibraryProbabilityTile(value[1]) && value[0] !== value[1];
}

export function libraryProbabilityPair(first: LibraryProbabilityTile, second: LibraryProbabilityTile): LibraryProbabilityPair {
  return libraryProbabilityTiles.indexOf(first) < libraryProbabilityTiles.indexOf(second)
    ? [first, second] : [second, first];
}

export function libraryProbabilityPairKey(pair: LibraryProbabilityPair) {
  return pair.join("--");
}

export function libraryProbabilityWins([first, second]: LibraryProbabilityPair) {
  return tiles[first].number !== tiles[second].number && tiles[first].shape !== tiles[second].shape;
}

const pairCount = libraryProbabilityTiles.length * (libraryProbabilityTiles.length - 1) / 2;

export function isLibraryProbabilityPairList(value: unknown): value is readonly LibraryProbabilityPair[] {
  if (!Array.isArray(value) || value.length > pairCount) return false;
  const seen = new Set<string>();
  for (const pair of Array.from(value) as unknown[]) {
    if (!isLibraryProbabilityPair(pair) || libraryProbabilityPair(...pair)[0] !== pair[0]) return false;
    const key = libraryProbabilityPairKey(pair);
    if (seen.has(key)) return false;
    seen.add(key);
  }
  return true;
}

export function sampleLibraryProbability(random: () => number): LibraryProbabilityPair {
  const size = libraryProbabilityTiles.length;
  const first = Math.floor(random() * size);
  const remainingIndex = Math.floor(random() * (size - 1));
  const second = remainingIndex >= first ? remainingIndex + 1 : remainingIndex;
  return [libraryProbabilityTiles[first], libraryProbabilityTiles[second]];
}

export function libraryProbabilityTally(pairs: readonly LibraryProbabilityPair[]) {
  const total = pairs.length;
  const wins = pairs.filter(libraryProbabilityWins).length;
  return { total, wins };
}

export function libraryProbabilityCompleteList(pairs: readonly LibraryProbabilityPair[]) {
  return pairs.length === pairCount && isLibraryProbabilityPairList(pairs);
}

export function libraryProbabilityRate({ wins, total }: { wins: number; total: number }) {
  if (!total) return undefined;
  return { value: wins / total, rounded: wins * 1000 % total !== 0 };
}
