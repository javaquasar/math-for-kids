import { arrange } from "./arrays";

export const factorTotals = [6, 7, 27] as const;
export const factorRowWidths = [2, 3] as const;

export type FactorTotal = typeof factorTotals[number];
export type FactorRowWidth = typeof factorRowWidths[number];

export function compareFactors(total: FactorTotal, width: FactorRowWidth) {
  if (!factorTotals.includes(total) || !factorRowWidths.includes(width)) {
    throw new RangeError("Choose a supported tile count and row width");
  }

  // With the row width fixed, the other rectangle side counts the full rows.
  const { columns: fullRows, product: grouped, spare: loose, exact } = arrange(total, width);
  const reversedExact = width % total === 0;
  return {
    total, width, fullRows, rowTiles: Array.from({ length: fullRows }, () => width), grouped, loose,
    even: total % 2 === 0,
    isFactor: exact,
    isMultiple: exact,
    reversedIsFactor: reversedExact,
    reversedIsMultiple: reversedExact,
  };
}
