import { groupFacts } from "./divisibility-groups";

const units = (count: number) => Array.from({ length: count }, (_, index) => index);

export function divisionTotal(size: number, groups: number, loose: number) {
  return size * groups + loose;
}

export function reachesMoreDistantTrays(total: number, size: number, change: number, closest: number,
  direction: "remove" | "add") {
  return change > closest && (direction === "add" || change <= total) && (change - closest) % size === 0;
}

export function trayModel(total: number, size: number) {
  const facts = groupFacts(total, size);
  return {
    ...facts,
    total,
    size,
    trays: units(facts.full).map(index => ({ index, dots: units(size) })),
    outside: units(facts.loose),
    equation: `${size} × ${facts.full} + ${facts.loose} = ${total}`,
    removeEquation: `${total} − ${facts.remove} = ${facts.lower}`,
    addEquation: `${total} + ${facts.add} = ${facts.upper}`,
  };
}

export type TrayModel = ReturnType<typeof trayModel>;
