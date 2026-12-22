export const divisors = [2, 5, 10, 3, 9, 4, 25, 50, 100, 8, 6, 12, 15, 20, 7, 11] as const;
export type Divisor = typeof divisors[number];
