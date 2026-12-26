export const referenceGuidePaths = {
  divisibility: "/reference/divisibility",
  operations: "/reference/operations",
} as const;

export const termIds = [
  ["dividend", "divisor", "quotient", "remainder"],
  ["divisible", "factor", "factor-pair", "multiple"],
  ["digit", "digit-sum"],
];
export const ruleTitles = ["Rebuild the total", "The remainder rule", "Exact division", "Factor pairs", "Divisibility by 3"];
export const recallTerms: Record<string, string> = { C06: "remainder", C11: "factor", C15: "digit-sum" };
export type ReferenceItem = {
  path: string; kind: "term" | "rule"; name: string; meaning: string; aliases: string[]; topic: string;
};
