export type PairMode = "ordered" | "unordered";
export type Pair = readonly [string, string];

export function pairKey([first, second]: Pair, mode: PairMode) {
  return JSON.stringify(mode === "unordered" && first > second ? [second, first] : [first, second]);
}

export function pairFamilies(objects: readonly string[]) {
  return objects.flatMap((first, index) => objects.slice(index + 1).map(second => ({
    forward: [first, second] as Pair,
    reverse: [second, first] as Pair,
  })));
}

export function allPairs(objects: readonly string[], mode: PairMode): Pair[] {
  return pairFamilies(objects).flatMap(({ forward, reverse }) => mode === "ordered" ? [forward, reverse] : [forward]);
}
