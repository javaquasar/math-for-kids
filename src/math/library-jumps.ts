export const libraryJumpSizes = [4, 2, 1] as const;
export type LibraryJumpSize = typeof libraryJumpSizes[number];
export type LibraryJumpCounts = Readonly<Record<LibraryJumpSize, number>>;

const limits: LibraryJumpCounts = { 4: 2, 2: 3, 1: 2 };
const target = 10;
const maximum = libraryJumpSizes.reduce((sum, length) => sum + length * limits[length], 0);
export const emptyLibraryJumpCounts: LibraryJumpCounts = { 4: 0, 2: 0, 1: 0 };

export function isLibraryJumpCounts(value: unknown): value is LibraryJumpCounts {
  if (typeof value !== "object" || value === null) return false;
  const counts = value as Partial<Record<LibraryJumpSize, unknown>>;
  return libraryJumpSizes.every(length => {
    const count = counts[length];
    return typeof count === "number" && Number.isInteger(count) && count >= 0 && count <= limits[length];
  });
}

export function changeLibraryJumpCount(counts: LibraryJumpCounts, length: LibraryJumpSize, step: 1 | -1) {
  const count = counts[length] + step;
  return count >= 0 && count <= limits[length] ? { ...counts, [length]: count } : counts;
}

export function describeLibraryJumps(counts: LibraryJumpCounts) {
  const rows = libraryJumpSizes.map(length => ({ length, count: counts[length], limit: limits[length] }));
  let distance = 0;
  const jumps = rows.flatMap(({ length, count }) => Array.from({ length: count }, () => {
    const from = distance;
    distance += length;
    return { length, from, to: distance };
  }));
  const relation = distance === target ? "at" : distance < target ? "below" : "above";
  return { rows, jumps, distance, relation, target, maximum } as const;
}
