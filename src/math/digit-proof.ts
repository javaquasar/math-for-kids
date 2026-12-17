import { digits, type Place } from "./digits";

export const groupSize = 3;

export function groupThrees(value: number) {
  if (!Number.isSafeInteger(value) || value < 0 || value > 999) {
    throw new Error("Use a whole number from 0 to 999");
  }
  const groups = Math.floor(value / groupSize);
  const grouped = groups * groupSize;
  const loose = value - grouped;
  return { value, groups, grouped, loose, equation: `${value} = ${grouped} + ${loose}` };
}

export type Triples = ReturnType<typeof groupThrees>;

const places: readonly { place: Place; exchange: Triples }[] = [
  { place: "hundreds", exchange: groupThrees(100) },
  { place: "tens", exchange: groupThrees(10) },
  { place: "ones", exchange: groupThrees(1) },
];

export const digitExchanges = [places[1].exchange, places[0].exchange];

export function digitProof(value: number) {
  const view = digits(value);
  const parts = places.map(({ place, exchange }) => ({
    place,
    digit: view[place],
    groups: view[place] * exchange.groups,
    loose: view[place] * exchange.loose,
  }));
  const setAside = parts.reduce((total, part) => total + part.groups, 0);
  const ones = parts.map(part => part.loose);
  const regrouped = groupThrees(ones.reduce((total, count) => total + count, 0));
  return { value, parts, setAside, regrouped, sumEquation: `${ones.join(" + ")} = ${regrouped.value}` };
}
