export type LibraryVariantGivens =
  | { kind: "digit-product"; by: number }
  | { kind: "shape-guarantee"; shapes: 4 | 5; target: 2 | 3; available: 3 }
  | { kind: "equal-groups"; above: number; sizes: [number, number, number]; outside: number }
  | { kind: "successive-divisions"; through: number; by: 3 | 5 };

function digitProductAnswers(by: number): number[] {
  const answers: number[] = [];
  for (let a = 1; a <= 9; a++) {
    for (let b = 1; b <= 9; b++) {
      if (a === b) continue;
      const product = (10 * a + b) * by;
      const units = product - 100 * b - 10 * a;
      if (units >= 0 && units < 10 && units !== a && units !== b) answers.push(a);
    }
  }
  return answers;
}

function firstGroupTotal({ above, sizes, outside }: Extract<LibraryVariantGivens, { kind: "equal-groups" }>) {
  if (new Set(sizes).size !== sizes.length || sizes.some(size => outside >= size)) return undefined;
  const period = sizes.reduce((product, size) => product * size, 1);
  for (let total = above + 1; total <= above + period; total++) {
    if (sizes.every(size => total % size === outside)) return total;
  }
  return undefined;
}

function successiveDivisions({ through, by }: Extract<LibraryVariantGivens, { kind: "successive-divisions" }>) {
  let total = 0;
  // Each number divisible by another power of the prime contributes one more division.
  for (let power: number = by; power <= through; power *= by) total += Math.floor(through / power);
  return total;
}

export function libraryShapeGuarantee({ shapes, target }: Extract<LibraryVariantGivens, { kind: "shape-guarantee" }>) {
  const perShape = target - 1;
  const avoiding = shapes * perShape;
  return { perShape, avoiding, minimum: avoiding + 1 };
}

export function libraryVariantAnswer(givens: LibraryVariantGivens) {
  switch (givens.kind) {
    case "digit-product": {
      const answers = digitProductAnswers(givens.by);
      return answers.length === 1 ? answers[0] : undefined;
    }
    case "equal-groups": return firstGroupTotal(givens);
    case "shape-guarantee": return libraryShapeGuarantee(givens).minimum;
    case "successive-divisions": return successiveDivisions(givens);
  }
}
