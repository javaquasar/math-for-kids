export type Place = "hundreds" | "tens" | "ones";

export type DigitView = {
  value: number;
  digits: number[];
  hundreds: number;
  tens: number;
  ones: number;
  sum: number;
  groups: number;
  sumGroups: number;
  remainder: number;
  divisible: boolean;
};

const weights = { hundreds: 100, tens: 10, ones: 1 };

export function digits(value: number): DigitView {
  if (!Number.isInteger(value) || value < 0 || value > 999) {
    throw new Error("The number must be a whole number from 0 to 999");
  }
  const numeral = value === 0 ? 0 : value;
  const visible = Array.from(numeral.toString(), Number);
  const [ones, tens = 0, hundreds = 0] = visible.toReversed();
  const sum = visible.reduce((total, digit) => total + digit, 0);
  const remainder = sum % 3;
  return {
    value: numeral,
    digits: visible, hundreds, tens, ones, sum,
    groups: Math.floor(numeral / 3),
    sumGroups: Math.floor(sum / 3),
    remainder,
    divisible: remainder === 0,
  };
}

export function replaceDigit(value: number, place: Place, digit: number): DigitView {
  const before = digits(value);
  if (!Object.hasOwn(weights, place)) throw new Error("Choose hundreds, tens or ones");
  if (!Number.isInteger(digit) || digit < 0 || digit > 9) {
    throw new Error("Use a whole digit from 0 to 9");
  }
  return digit === before[place] ? before : digits(before.value + (digit - before[place]) * weights[place]);
}
