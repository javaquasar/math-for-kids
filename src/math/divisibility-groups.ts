export function groupFacts(total: number, size: number) {
  if (!Number.isSafeInteger(total) || total < 0 || !Number.isSafeInteger(size) || size < 1) {
    throw new RangeError("Use a nonnegative whole total and a positive group size");
  }
  const full = Math.floor(total / size);
  const lower = full * size;
  const loose = total - lower;
  const remove = loose;
  const add = loose === 0 ? 0 : size - loose;
  const upper = total + add;
  if (!Number.isSafeInteger(upper)) throw new RangeError("The next full total is out of range");
  const upperGroups = loose === 0 ? full : full + 1;
  return { full, loose, remove, add, lower, upper, upperGroups };
}
