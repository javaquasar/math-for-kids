import { expect, test } from "vitest";
import { digits, replaceDigit, type Place } from "../../src/math/digits";

test.each(Array.from({ length: 1000 }, (_, value) => value))(
  "shares one remainder between %i and its digit sum",
  (value) => {
    const view = digits(value);
    expect(view.value).toBe(value);
    expect(view.digits.join("")).toBe(value.toString());
    expect(view.hundreds * 100 + view.tens * 10 + view.ones).toBe(value);
    expect(view.sum).toBe(view.hundreds + view.tens + view.ones);
    expect(view.groups * 3 + view.remainder).toBe(value);
    expect(view.sumGroups * 3 + view.remainder).toBe(view.sum);
    expect(view.remainder).toBe(value % 3);
    expect(view.divisible).toBe(value % 3 === 0);
  },
);

test("keeps internal zeros and independent counts for the numeral and its digit sum", () => {
  expect(digits(407)).toEqual({
    value: 407, digits: [4, 0, 7], hundreds: 4, tens: 0, ones: 7,
    sum: 11, groups: 135, sumGroups: 3, remainder: 2, divisible: false,
  });
  expect(digits(999)).toMatchObject({ sum: 27, groups: 333, sumGroups: 9, remainder: 0, divisible: true });
  expect(digits(0)).toEqual({
    value: 0, digits: [0], hundreds: 0, tens: 0, ones: 0,
    sum: 0, groups: 0, sumGroups: 0, remainder: 0, divisible: true,
  });
});

test("changing only tens can change, preserve or restore divisibility", () => {
  expect(digits(132)).toMatchObject({ sum: 6, divisible: true });
  expect(replaceDigit(132, "tens", 4)).toMatchObject({ value: 142, hundreds: 1, tens: 4, ones: 2, sum: 7, divisible: false });
  expect(replaceDigit(132, "tens", 6)).toMatchObject({ value: 162, sum: 9, divisible: true });
  expect(replaceDigit(142, "tens", 3)).toEqual(digits(132));
  expect(replaceDigit(132, "tens", 3)).toEqual(digits(132));
});

test("clearing a leading place shortens the visible numeral while retaining position controls", () => {
  const adjusted = replaceDigit(102, "tens", 1);
  expect(adjusted).toMatchObject({ value: 112, digits: [1, 1, 2], sum: 4 });
  expect(replaceDigit(adjusted.value, "hundreds", 0)).toMatchObject({
    value: 12, digits: [1, 2], hundreds: 0, tens: 1, ones: 2, sum: 3,
  });
  expect(replaceDigit(12, "hundreds", 4)).toEqual(digits(412));
  expect(replaceDigit(109, "hundreds", 0)).toEqual(digits(9));
  expect(replaceDigit(9, "ones", 0)).toEqual(digits(0));
});

test.each([-1, 1000, 1.5, Number.NaN, Infinity])("rejects invalid numeral %s", (value) => {
  expect(() => digits(value)).toThrow(/0 to 999/);
  expect(() => replaceDigit(value, "ones", 1)).toThrow(/0 to 999/);
});

test.each([-1, 10, 4.5, Number.NaN, Infinity])("rejects invalid replacement digit %s", (digit) => {
  expect(() => replaceDigit(132, "tens", digit)).toThrow(/0 to 9/);
});

test("rejects an unsupported place before changing the numeral", () => {
  expect(() => replaceDigit(132, "thousands" as Place, 1)).toThrow(/hundreds, tens or ones/);
});
