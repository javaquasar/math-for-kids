export function findFollowUpNumber(
  source: number,
  excluded: ReadonlySet<number>,
  assess: (candidate: number) => "acceptable" | "preferred" | null,
) {
  let fallback: number | null = null;
  // D6 rounds stop below the 9xxx band, so it is the first place to look for a new example.
  for (const [low, count] of [[9000, 1000], [1000, 8000]]) {
    const start = (source * 31 + 17) % count;
    for (let offset = 0; offset < count; offset++) {
      const candidate = low + (start + offset) % count;
      if (candidate === source || excluded.has(candidate)) continue;
      const fit = assess(candidate);
      if (fit === "preferred") return candidate;
      if (fit === "acceptable") fallback ??= candidate;
    }
  }
  return fallback;
}
