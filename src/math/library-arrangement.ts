export type LibraryArrangementKind = "square" | "letters";
export type LibraryArrangementValues = readonly (number | null)[];

export const libraryArrangementChoices = {
  square: [2, 4, 6, 8, 10, 12, 14, 16, 18],
  letters: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
} as const;

export const libraryArrangementSize = { square: 9, letters: 3 };

export function isLibraryArrangementValue(kind: LibraryArrangementKind, value: unknown): value is number {
  const choices: readonly number[] = libraryArrangementChoices[kind];
  return typeof value === "number" && choices.includes(value);
}

export function isLibraryArrangementValues(kind: LibraryArrangementKind, values: unknown): values is LibraryArrangementValues {
  return Array.isArray(values) && values.length === libraryArrangementSize[kind] &&
    Array.from(values).every(value => value === null || isLibraryArrangementValue(kind, value));
}

export const libraryArrangementSquareLines = {
  row: [[0, 1, 2], [3, 4, 5], [6, 7, 8]],
  column: [[0, 3, 6], [1, 4, 7], [2, 5, 8]],
  diagonal: [[0, 4, 8], [2, 4, 6]],
} as const;

export type LibraryArrangementResult =
  | { kind: "correct" }
  | { kind: "incomplete" | "duplicate"; positions: number[] }
  | { kind: "leading-zero"; position: 0 | 1 }
  | { kind: "line"; line: keyof typeof libraryArrangementSquareLines; index: number }
  | { kind: "addition"; column: "ones" | "tens" | "hundreds" };

function checkSquare(values: readonly number[]): LibraryArrangementResult {
  // Every row in a valid square accounts for one third of the total tile value.
  const lineSum = values.reduce((total, value) => total + value, 0) / 3;
  for (const line of ["row", "column", "diagonal"] as const) {
    const index = libraryArrangementSquareLines[line].findIndex(positions =>
      positions.reduce<number>((sum, position) => sum + values[position], 0) !== lineSum);
    if (index >= 0) return { kind: "line", line, index };
  }
  return { kind: "correct" };
}

function checkLetters([a, b, c]: readonly number[]): LibraryArrangementResult {
  const ones = a + a;
  if (ones % 10 !== c) return { kind: "addition", column: "ones" };
  const tens = b + b + Math.floor(ones / 10);
  if (tens % 10 !== c) return { kind: "addition", column: "tens" };
  const hundreds = a + a + Math.floor(tens / 10);
  if (hundreds !== b) return { kind: "addition", column: "hundreds" };
  return { kind: "correct" };
}

export function checkLibraryArrangement(
  kind: LibraryArrangementKind, values: LibraryArrangementValues,
): LibraryArrangementResult | undefined {
  if (!isLibraryArrangementValues(kind, values)) return undefined;

  const duplicates: number[] = [];
  const missing: number[] = [];
  const numbers: number[] = [];
  for (const [position, value] of values.entries()) {
    if (value === null) {
      missing.push(position);
    } else {
      numbers.push(value);
      if (values.indexOf(value) !== values.lastIndexOf(value)) duplicates.push(position);
    }
  }
  if (duplicates.length) return { kind: "duplicate", positions: duplicates };
  if (kind === "letters") {
    if (values[0] === 0) return { kind: "leading-zero", position: 0 };
    if (values[1] === 0) return { kind: "leading-zero", position: 1 };
  }
  if (missing.length) return { kind: "incomplete", positions: missing };

  return kind === "square" ? checkSquare(numbers) : checkLetters(numbers);
}
