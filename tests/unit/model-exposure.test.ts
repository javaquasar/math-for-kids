import { expect, test } from "vitest";
import { publication } from "../../src/content/publication";
import { disclosed, numeralKey, rectangleKey } from "../../src/learning/model-exposure";

const { cards } = publication().workbook.inventory;
function keys(id: string) {
  return cards.find(card => card.id === id)!.cases.map(item => item.modelKeys);
}

test("lesson exposure identifies C10 and C12 by their givens alone", () => {
  expect(keys("C05")).toEqual([undefined, undefined]);
  expect(keys("C10")).toEqual([["rectangle/19/3/6"], ["rectangle/20/4/5"]]);
  expect(keys("C12")).toEqual([["digits/203"], ["digits/407"]]);
  const seen = new Set([rectangleKey(19, 6, 3), numeralKey(407)]);
  expect(disclosed(keys("C10")[0], seen)).toBe(true);
  expect(disclosed(keys("C10")[1], seen)).toBe(false);
  expect(disclosed(keys("C12")[0], seen)).toBe(false);
  expect(disclosed(keys("C12")[1], seen)).toBe(true);
  expect(disclosed(undefined, seen)).toBe(false);
});

test("comparison cases require both numerals", () => {
  const seen = new Set([numeralKey(132)]);
  expect(disclosed(keys("C13")[0], seen)).toBe(false);
  seen.add(numeralKey(142));
  expect(disclosed(keys("C13")[0], seen)).toBe(true);
  expect(disclosed(keys("C13")[1], seen)).toBe(false);
});
