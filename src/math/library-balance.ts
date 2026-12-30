const tiles = ["A", "B", "C", "D"] as const;
const outcomes = ["left", "balance", "right"] as const;

export type LibraryBalanceTile = typeof tiles[number];
export type LibraryBalanceOutcome = typeof outcomes[number];

export type LibraryBalanceComparison = {
  id: string;
  left: readonly LibraryBalanceTile[];
  right: readonly LibraryBalanceTile[];
};

export type LibraryBalancePlan = {
  opening: string | null;
  followUps: Readonly<Partial<Record<LibraryBalanceOutcome, string>>>;
};

export type LibraryBalanceCandidate = {
  tile: LibraryBalanceTile;
  odd: "lighter" | "heavier";
};

type LibraryBalanceTrace = {
  candidate: LibraryBalanceCandidate;
  first: LibraryBalanceOutcome;
  second: LibraryBalanceOutcome | null;
};

export type LibraryBalanceResult =
  | { kind: "missing-opening" }
  | { kind: "missing-follow-up"; first: LibraryBalanceOutcome; candidates: readonly LibraryBalanceCandidate[] }
  | { kind: "unresolved"; first: LibraryBalanceOutcome; second: LibraryBalanceOutcome; candidates: readonly LibraryBalanceCandidate[] }
  | { kind: "guaranteed" };

const pans = [
  ...tiles.map(tile => [tile]),
  ...tiles.flatMap((tile, position) => tiles.slice(position + 1).map(other => [tile, other])),
];

export const libraryBalanceComparisons: readonly LibraryBalanceComparison[] = pans.flatMap(left => pans
  .filter(right => right.length === left.length && left.every(tile => !right.includes(tile)))
  .map(right => ({ id: left.join("") + ":" + right.join(""), left, right })),
);

const comparisonsById = new Map(libraryBalanceComparisons.map(comparison => [comparison.id, comparison]));

export function libraryBalanceComparison(id: unknown): LibraryBalanceComparison | undefined {
  return typeof id === "string" ? comparisonsById.get(id) : undefined;
}

const hiddenCases: readonly LibraryBalanceCandidate[] = tiles.flatMap(tile =>
  (["lighter", "heavier"] as const).map(odd => ({ tile, odd })),
);

function outcomeFor(comparison: LibraryBalanceComparison, { tile, odd }: LibraryBalanceCandidate): LibraryBalanceOutcome {
  // Equal numbers of tiles cancel their standard weights. Only the odd tile can tip a pan.
  const pan = Number(comparison.left.includes(tile)) - Number(comparison.right.includes(tile));
  const difference = pan * (odd === "heavier" ? 1 : -1);
  if (difference > 0) return "left";
  if (difference < 0) return "right";
  return "balance";
}

export function libraryBalanceBranches(opening: unknown): readonly LibraryBalanceOutcome[] {
  const comparison = libraryBalanceComparison(opening);
  if (!comparison) return [];
  const reachable = new Set(hiddenCases.map(candidate => outcomeFor(comparison, candidate)));
  return outcomes.filter(outcome => reachable.has(outcome));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

export function isLibraryBalancePlan(plan: unknown): plan is LibraryBalancePlan {
  if (!isRecord(plan) || !isRecord(plan.followUps)) return false;
  const { opening, followUps } = plan;
  if (opening !== null && !libraryBalanceComparison(opening)) return false;
  const reachable = libraryBalanceBranches(opening);
  return Object.entries(followUps).every(([outcome, id]) =>
    reachable.some(branch => branch === outcome) && libraryBalanceComparison(id) !== undefined,
  );
}

export function traceLibraryBalancePlan(plan: LibraryBalancePlan): readonly LibraryBalanceTrace[] {
  const opening = libraryBalanceComparison(plan.opening);
  if (!opening) return [];
  return hiddenCases.map(candidate => {
    const first = outcomeFor(opening, candidate);
    const followUp = libraryBalanceComparison(plan.followUps[first]);
    return { candidate, first, second: followUp ? outcomeFor(followUp, candidate) : null };
  });
}

function hasDifferentTiles(candidates: readonly LibraryBalanceCandidate[]): boolean {
  return candidates.some(candidate => candidate.tile !== candidates[0].tile);
}

export function checkLibraryBalancePlan(plan: unknown): LibraryBalanceResult | undefined {
  if (!isLibraryBalancePlan(plan)) return undefined;
  if (plan.opening === null) return { kind: "missing-opening" };

  const traces = traceLibraryBalancePlan(plan);
  for (const first of outcomes) {
    const candidates = traces.filter(trace => trace.first === first && trace.second === null).map(trace => trace.candidate);
    if (hasDifferentTiles(candidates)) return { kind: "missing-follow-up", first, candidates };
  }

  for (const first of outcomes) {
    for (const second of outcomes) {
      const candidates = traces.filter(trace => trace.first === first && trace.second === second).map(trace => trace.candidate);
      if (hasDifferentTiles(candidates)) return { kind: "unresolved", first, second, candidates };
    }
  }
  return { kind: "guaranteed" };
}
