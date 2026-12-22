import { expect, it } from "vitest";
import { operationsCases } from "../../src/content/workshop-operations";
import { gradeMissingOperation, gradePrediction } from "../../src/learning/workshop-operations";
import { missingOperationWork, predictLoose } from "../../src/math/workshop-operations";

it.each(operationsCases)("D28 matches a direct whole-count oracle for $id", item => {
  const { operation, left, size } = item;
  const calculate = operation === "sum" ? (a: number, b: number) => a + b : (a: number, b: number) => a * b;
  if (item.kind === "predict") {
    const whole = calculate(left, item.right);
    const intermediate = calculate(left % size, item.right % size);
    expect(predictLoose(operation, left, item.right, size)).toMatchObject({
      whole: { value: whole, loose: whole % size }, outside: { value: intermediate, loose: whole % size },
    });
    expect(gradePrediction(item, { intermediate: String(intermediate), outside: String(whole % size) }).kind).toBe("right");
  } else {
    const rows = missingOperationWork(operation, left, size, item.target);
    expect(rows.map(row => row.candidate)).toEqual([0, 1, 2, 3, 4, 5]);
    for (const row of rows) {
      const expected = calculate(left, row.candidate);
      expect(row).toMatchObject({ value: expected, loose: expected % size, fits: expected % size === item.target,
        regrouping: `${expected} = ${size} × ${Math.floor(expected / size)} + ${expected % size}` });
    }
  }
});

it("D28 checks intermediate work and distinguishes blank from zero", () => {
  const sum = { id: "original-sum", kind: "predict", operation: "sum", left: 10, right: 14, size: 6 } as const;
  expect(gradePrediction(sum, { intermediate: "6", outside: "" })).toEqual({ kind: "blank", field: "outside" });
  expect(gradePrediction(sum, { intermediate: "6", outside: "6" })).toEqual({ kind: "canGroup", field: "outside" });
  expect(gradePrediction(sum, { intermediate: "24", outside: "0" })).toEqual({ kind: "intermediate", field: "intermediate" });
  expect(gradePrediction(sum, { intermediate: "6", outside: "0" }).kind).toBe("right");
  expect(gradePrediction({ ...sum, operation: "product" }, { intermediate: "8", outside: "2" }).kind).toBe("right");
});

it("D28 grades exact unordered sets, an explicit empty set and a singleton zero distinctly", () => {
  const item = { id: "original-missing", kind: "missing", operation: "product", size: 6, left: 2, target: 2 } as const;
  const grade = (selected: number[], none = false) => gradeMissingOperation(item, { selected, none });
  expect(grade([]).kind).toBe("blank");
  expect(grade([], true).kind).toBe("missing");
  expect(grade([4]).kind).toBe("missing");
  expect(grade([4, 4]).kind).toBe("duplicate");
  expect(grade([4, 1, 0])).toMatchObject({ kind: "extra", wrongRows: [{ candidate: 0, fits: false }] });
  expect(grade([4, 1]).kind).toBe("right");
  expect(gradeMissingOperation({ ...item, target: 3 }, { selected: [], none: true }).kind).toBe("right");
  expect(gradeMissingOperation({ ...item, target: 4, operation: "sum", left: 4 }, { selected: [0], none: false }).kind).toBe("right");
});
