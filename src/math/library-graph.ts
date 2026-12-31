export const libraryGraphMarkers = ["A", "B", "C", "D", "E", "F", "G", "H", "I"] as const;
export type LibraryGraphMarker = typeof libraryGraphMarkers[number];
export type LibraryGraphEdge = readonly [LibraryGraphMarker, LibraryGraphMarker];

export function isLibraryGraphMarker(value: unknown): value is LibraryGraphMarker {
  return libraryGraphMarkers.some(marker => marker === value);
}

export function libraryGraphEdge(first: LibraryGraphMarker, second: LibraryGraphMarker): LibraryGraphEdge | undefined {
  if (first === second) return undefined;
  return first < second ? [first, second] : [second, first];
}

export function sameLibraryGraphEdge(left: LibraryGraphEdge, right: LibraryGraphEdge) {
  return left[0] === right[0] && left[1] === right[1];
}

export function isLibraryGraphEdges(value: unknown): value is readonly LibraryGraphEdge[] {
  if (!Array.isArray(value) || value.length > 36) return false;
  const edges: unknown[] = Array.from(value);
  const seen = new Set<string>();
  for (const edge of edges) {
    if (!Array.isArray(edge) || edge.length !== 2) return false;
    const [first, second] = edge as unknown[];
    if (!isLibraryGraphMarker(first) || !isLibraryGraphMarker(second) || first >= second) return false;
    const key = first + second;
    if (seen.has(key)) return false;
    seen.add(key);
  }
  return true;
}

export function libraryGraphCounts(edges: readonly LibraryGraphEdge[]) {
  const degrees = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, G: 0, H: 0, I: 0 };
  for (const [first, second] of edges) {
    degrees[first]++;
    degrees[second]++;
  }
  return {
    degrees,
    isolated: libraryGraphMarkers.filter(marker => degrees[marker] === 0),
    evenCount: libraryGraphMarkers.filter(marker => degrees[marker] > 0 && degrees[marker] % 2 === 0).length,
  };
}

export function checkLibraryGraph({ isolated, evenCount }: ReturnType<typeof libraryGraphCounts>) {
  if (isolated.length) return "isolated";
  if (evenCount < 2) return "too-few";
  // With no isolates all nine markers count. The total degree is twice the number of
  // edges, so the odd-degree marker count is even and the even-degree count is odd.
  return evenCount === 3 ? "minimum" : "too-many";
}
