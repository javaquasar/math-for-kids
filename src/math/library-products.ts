import { readLibraryInteger } from "./library";

const rollCount = 90;

export const libraryPrimeSymbols = ["A", "B", "C", "D"] as const;
export const libraryPrimeLimits = [2, 1, 1, 1] as const;
export type LibraryPrimeChoices = readonly [number, number, number, number];
export type LibraryBagEntryError = "invalid" | "zero" | "uneven" | "too-large" | "one-bag";
export type LibraryProductListResult = "partial" | "complete";

function bagSizeError(size: number): LibraryBagEntryError | undefined {
  if (!Number.isSafeInteger(size) || size < 0) return "invalid";
  if (size === 0) return "zero";
  if (size > rollCount) return "too-large";
  if (size === rollCount) return "one-bag";
  if (rollCount % size !== 0) return "uneven";
}

export function readLibraryBagSize(input: string): number | LibraryBagEntryError {
  const size = readLibraryInteger(input.trim());
  if (size === null) return "invalid";
  return bagSizeError(size) ?? size;
}

// The list only calls this with a validated bag size.
export function libraryBagPair(size: number) {
  return { size, bags: rollCount / size };
}

export function isLibraryPrimeCopies(position: number, value: unknown): value is number {
  return Number.isInteger(position) && position >= 0 && position < libraryPrimeLimits.length &&
    typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= libraryPrimeLimits[position];
}

export function isLibraryPrimeChoices(choices: unknown): choices is LibraryPrimeChoices {
  return Array.isArray(choices) && choices.length === libraryPrimeSymbols.length &&
    libraryPrimeSymbols.every((_, position) => isLibraryPrimeCopies(position, choices[position]));
}

export function libraryPrimeProduct(choices: LibraryPrimeChoices): string {
  return libraryPrimeSymbols.flatMap((symbol, position) =>
    Array.from({ length: choices[position] }, () => symbol),
  ).join(" × ") || "1";
}

export function libraryPrimeKey(choices: LibraryPrimeChoices): string {
  return choices.join(",");
}

const bagSizes = Array.from({ length: rollCount - 1 }, (_, index) => index + 1)
  .filter(size => rollCount % size === 0);

const primeKeys = libraryPrimeLimits.reduce<string[]>((prefixes, limit) =>
  prefixes.flatMap(prefix => Array.from({ length: limit + 1 }, (_, value) => prefix ? prefix + "," + value : String(value))),
[""]);

export function isLibraryBagList(entries: unknown): entries is readonly number[] {
  return Array.isArray(entries) && entries.length <= bagSizes.length && new Set(entries).size === entries.length &&
    Array.from(entries).every(entry => typeof entry === "number" && bagSizeError(entry) === undefined);
}

export function isLibraryPrimeList(entries: unknown): entries is readonly LibraryPrimeChoices[] {
  return Array.isArray(entries) && entries.length <= primeKeys.length && Array.from(entries).every(isLibraryPrimeChoices) &&
    new Set(entries.map(libraryPrimeKey)).size === entries.length;
}

export function checkLibraryBagList(entries: unknown): LibraryProductListResult | undefined {
  if (!isLibraryBagList(entries)) return undefined;
  const entered = new Set(entries);
  return bagSizes.every(size => entered.has(size)) ? "complete" : "partial";
}

export function checkLibraryPrimeList(entries: unknown): LibraryProductListResult | undefined {
  if (!isLibraryPrimeList(entries)) return undefined;
  const entered = new Set(entries.map(libraryPrimeKey));
  return primeKeys.every(key => entered.has(key)) ? "complete" : "partial";
}
