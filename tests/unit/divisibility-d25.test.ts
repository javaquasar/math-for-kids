import { expect, it } from "vitest";
import { constructorCases } from "../../src/content/workshop-constructor";
import { constructorSolutions } from "../../src/math/workshop-constructor";
import { addConstructorNumber, checkConstructor, initialConstructor, pressConstructorDigit, undoConstructor } from "../../src/learning/workshop-constructor";

const rules = [
  { width: 3, allowed: "024", required: "2", divisors: [4] },
  { width: 4, allowed: "016", required: "06", divisors: [3, 4] },
  { width: 3, allowed: "025", required: "5", divisors: [3, 5] },
  { width: 3, allowed: "124", required: "2", divisors: [2, 7] },
];

function scan({ width, allowed, required, divisors }: typeof rules[number]) {
  const values: number[] = [];
  for (let value = 10 ** (width - 1); value < 10 ** width; value++) {
    const digits = String(value);
    if ([...digits].every(digit => allowed.includes(digit)) &&
        [...required].every(digit => digits.includes(digit)) &&
        divisors.every(divisor => value % divisor === 0)) values.push(value);
  }
  return values;
}

it.each(rules.map((rule, index) => ({ rule, index })))("D25 enumerates all matches for case $index", ({ rule, index }) => {
  expect(constructorSolutions(constructorCases[index])).toEqual(scan(rule));
});

it("D25 rejects a leading zero and supports reusable digits and undo", () => {
  const item = constructorCases[0];
  const leading = pressConstructorDigit(item, initialConstructor, 0);
  expect(leading).toMatchObject({ digits: [], notice: { kind: "leading" } });
  expect(checkConstructor(item, leading).kind).toBe("incomplete");
  const repeated = [2, 2, 4].reduce((draft, digit) => pressConstructorDigit(item, draft, digit), initialConstructor);
  expect(repeated.digits).toEqual([2, 2, 4]);
  expect(checkConstructor(item, repeated).kind).toBe("smaller");
  const replaceLast = pressConstructorDigit(item, undoConstructor(repeated), 0);
  expect(replaceLast.digits).toEqual([2, 2, 0]);
  expect(checkConstructor(item, replaceLast).kind).toBe("smaller");
  const smallest = [2, 0, 0].reduce((draft, digit) => pressConstructorDigit(item, draft, digit), initialConstructor);
  expect(checkConstructor(item, smallest).kind).toBe("right");
});

it("D25 requires each mandatory digit and checks every test independently", () => {
  const item = constructorCases[1];
  expect(checkConstructor(item, { ...initialConstructor, digits: [6, 6, 6, 6] }))
    .toEqual({ kind: "needs", values: [0] });
  expect(checkConstructor(item, { ...initialConstructor, digits: [6, 1, 0, 0] }))
    .toEqual({ kind: "failed", values: [3] });
  expect(checkConstructor(item, { ...initialConstructor, digits: [6, 6, 0, 6] }))
    .toEqual({ kind: "failed", values: [4] });
  expect(checkConstructor(item, { ...initialConstructor, digits: [6, 6, 0, 0] }).kind).toBe("larger");
  expect(checkConstructor(item, { ...initialConstructor, digits: [6, 6, 6, 0] }).kind).toBe("right");
});

it("D25 rejects omissions, extra numbers, an unsaved draft and duplicate additions", () => {
  const item = constructorCases[2];
  const saved = { ...initialConstructor, answers: [555, 525, 255] };
  expect(checkConstructor(item, saved).kind).toBe("missing");
  expect(checkConstructor(item, { ...saved, digits: [2, 2, 5] }).kind).toBe("pending");
  expect(checkConstructor(item, { ...saved, answers: [...saved.answers, 222, 250] }))
    .toEqual({ kind: "others", rejected: [
      { number: 222, needs: [5], failed: [5], complete: true, permitted: true },
      { number: 250, needs: [], failed: [3], complete: true, permitted: true },
    ] });
  const duplicate = addConstructorNumber(item, { ...saved, digits: [5, 5, 5] });
  expect(duplicate).toMatchObject({ answers: saved.answers, notice: { kind: "duplicate" } });
  const all = addConstructorNumber(item, { ...saved, digits: [2, 2, 5] });
  expect(checkConstructor(item, all).kind).toBe("right");
});

it("D25 matches the original acceptance example and its two extremes", () => {
  const item = { id: "original-check", length: 3, allowed: [0, 2, 5], required: [5], divisors: [10] } as const;
  expect(constructorSolutions(item)).toEqual([250, 500, 520, 550]);
  expect(checkConstructor({ ...item, goal: "smallest" }, { ...initialConstructor, digits: [2, 5, 0] }).kind).toBe("right");
  expect(checkConstructor({ ...item, goal: "largest" }, { ...initialConstructor, digits: [5, 5, 0] }).kind).toBe("right");
});
