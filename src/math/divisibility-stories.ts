export type StoryDirection = "add" | "remove";
export type StoryCheck = { value: number; pass: boolean };

export function matchingPlans(total: number, sizes: readonly [number, number]) {
  return sizes.filter(size => total % size === 0).length;
}

export function storyFacts(start: number, sizes: readonly [number, number], direction: StoryDirection) {
  if (!Number.isSafeInteger(start) || start < 1 || sizes.length !== 2 || sizes[0] === sizes[1] ||
    sizes.some(size => !Number.isInteger(size) || size < 2 || size > 9) || (direction !== "add" && direction !== "remove")) {
    throw new RangeError("Unknown group plans or permitted operation");
  }
  const step = Math.max(...sizes);
  const other = Math.min(...sizes);
  const residue = start % step;
  const move = direction === "add" ? step : -step;
  const first = direction === "add" && residue > 0 ? start + (step - residue) : start - residue;
  const checks: StoryCheck[] = [];
  for (let value = first; value > 0 && Number.isSafeInteger(value); value += move) {
    const pass = matchingPlans(value, sizes) === sizes.length;
    checks.push({ value, pass });
    if (pass) {
      return { change: Math.abs(value - start), total: value, groups: sizes.map(size => value / size), step, other,
        candidates: checks.map(check => check.value), checks };
    }
  }
  throw new RangeError("No positive shared total in the permitted direction");
}
