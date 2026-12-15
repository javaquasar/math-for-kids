export type Arrangement = { total: number; plates: number; each: number; outside: number };

// Proposed arrangements may have enough left outside for another round.
export function completeSharing(input: Arrangement): Arrangement {
  const { total, plates, each, outside } = input;
  if (![total, plates, each, outside].every(Number.isSafeInteger) ||
      total < 0 || total > 24 || plates < 1 || plates > 6 || each < 0 || outside < 0 ||
      plates * each + outside !== total) {
    throw new Error("Invalid sharing range or total (0–24 oranges, 1–6 plates)");
  }
  return { total, plates, each: Math.floor(total / plates), outside: total % plates };
}
