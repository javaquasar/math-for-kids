import { groupFacts } from "./divisibility-groups";

export type Operation = "sum" | "product";
export const operationSymbol = (operation: Operation) => operation === "sum" ? "+" : "×";

export function operationWork(operation: Operation, left: number, right: number, size: number) {
  const symbol = operationSymbol(operation);
  const value = operation === "sum" ? left + right : left * right;
  const groups = groupFacts(value, size);
  return {
    value,
    loose: groups.loose,
    calculation: `${left} ${symbol} ${right} = ${value}`,
    regrouping: `${value} = ${size} × ${groups.full} + ${groups.loose}`,
  };
}

export function predictLoose(operation: Operation, left: number, right: number, size: number) {
  return {
    whole: operationWork(operation, left, right, size),
    outside: operationWork(operation, groupFacts(left, size).loose, groupFacts(right, size).loose, size),
  };
}

export function missingOperationWork(operation: Operation, left: number, size: number, target: number) {
  return Array.from({ length: size }, (_, candidate) => {
    const work = operationWork(operation, left, candidate, size);
    return { candidate, ...work, fits: work.loose === target };
  });
}
