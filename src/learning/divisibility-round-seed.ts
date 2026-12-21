import { roundSize } from "../content/divisibility";

// A key describes the mathematical task, independently of locale, layout and slot.
export function promptKeys(key: (index: number) => string) {
  return Array.from({ length: roundSize }, (_, index) => key(index));
}

export function nextRoundSeed(latest: number, retained: readonly string[], generate: (seed: number) => string[],
  displaced: readonly string[] = []) {
  const seen = new Set(retained);
  const older = new Set(displaced);
  let seed = latest;
  let best = latest;
  let least = Infinity;
  for (let attempt = 0; attempt < 32; attempt++) {
    seed = seed === 2147483647 ? 1 : seed + 1;
    const keys = generate(seed);
    const matches = keys.filter(key => seen.has(key)).length;
    // The retained work takes priority over all six displaced prompts together.
    const cost = matches * (roundSize + 1) + keys.filter(key => older.has(key)).length;
    if (!cost) return seed;
    if (cost < least) {
      best = seed;
      least = cost;
    }
  }
  // An exhausted pool still returns a deterministic round. Keep the earliest tie.
  return best;
}
