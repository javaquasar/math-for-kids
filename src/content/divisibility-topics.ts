import { divisors, type Divisor } from "../math/divisibility-divisors";

export const topics: readonly (readonly Divisor[])[] = [
  ...divisors.map(d => [d]), [2, 3], [3, 5], [3, 4], [4, 6], [2, 9], [5, 9], [4, 9], [2, 3, 5],
];
export const modes = ["decide", "pick", "one", "all", "add"] as const;
export type Mode = typeof modes[number];
export type Level = 1 | 2 | 3;
export const roundSize = 6;
