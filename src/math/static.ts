import type { Example, Scene } from "../content/inventory-schema.ts";
import { completeSharing } from "./sharing.ts";

export function exactFit(rows: number, columns: number, supply: number) {
  const product = rows * columns;
  return { product, difference: supply - product, optionId: supply === product ? "yes" : "no" };
}

function digitSum(numeral: string) {
  return [...numeral].reduce((sum, digit) => sum + Number(digit), 0);
}

export function validateScene(scene: Scene) {
  if (scene.kind === "fact" && scene.left * scene.right !== scene.product) throw new Error("incorrect product");
  if (scene.kind === "digits" && scene.sum !== undefined && scene.sum !== digitSum(scene.numeral)) {
    throw new Error("incorrect sum");
  }
  if (scene.kind === "sharing") {
    const { plates, each, outside } = scene;
    completeSharing({ total: plates * each + outside, plates, each, outside });
  }
}

// Verify the authored answer before deriving the static explanation from the same quantities.
export function solveExample(id: string, example: Example): { scenes: Scene[]; equation?: string } {
  const { scenes, answer } = example;
  const [a, b] = scenes;
  const requireMatch = (ok: boolean) => { if (!ok) throw new Error("inconsistent picture or answer"); };
  requireMatch(scenes.length === (["C02", "C13", "C14"].includes(id) ? 2 : 1));
  scenes.forEach(validateScene);
  if (a.kind === "sharing" && ["C01", "C02", "C03", "C05", "C06"].includes(id)) {
    const { plates, each, outside } = a;
    const total = plates * each + outside;
    const final = completeSharing({ total, plates, each, outside });
    requireMatch(final.each <= 5);
    requireMatch(id === "C05" ? each === 0 && outside > 0 : each > 0 && outside < plates);
    if (id === "C01") requireMatch(outside > 0 && answer === "loose");
    if (id === "C02") {
      if (b?.kind !== "sharing") throw new Error("missing second distribution");
      requireMatch(b.plates * b.each === total && b.outside === 0 && outside === 0 && a.plates !== b.plates);
      const role = example.id === "A" ? "plates" : "each";
      requireMatch(answer === (a[role] > b[role] ? "left" : "right"));
      return { scenes };
    }
    if (id === "C03") requireMatch(answer === total);
    if (id === "C05") requireMatch(answer === final.outside);
    if (id === "C06") requireMatch(outside > 0);
    return {
      scenes: [{ kind: "sharing", plates, each: final.each, outside: final.outside }],
      equation: `${total} = ${plates} × ${final.each} + ${final.outside}`,
    };
  }
  if (a.kind === "array" && ["C07", "C08", "C11"].includes(id)) {
    requireMatch(!!a.side === (id === "C11") && a.spare < a.columns);
    if (id === "C07") requireMatch(answer === (a.spare ? "no" : "yes"));
    else requireMatch(a.spare === 0);
    if (id === "C08") requireMatch(Array.isArray(answer) && answer[0] === a.rows && answer[1] === a.columns);
    const total = a.rows * a.columns + a.spare;
    return { scenes, equation: `${a.rows} × ${a.columns}${a.spare ? " + " + a.spare : ""} = ${total}` };
  }
  if (id === "C09" && a.kind === "fact") {
    requireMatch(answer === (example.id === "A" ? "p" : "q"));
    return { scenes };
  }
  if (id === "C10" && a.kind === "frame") {
    const { product, difference, optionId } = exactFit(a.rows, a.columns, a.supply);
    requireMatch(typeof answer === "object" && "product" in answer && answer.product === product &&
      answer.optionId === optionId && difference >= 0 && difference <= 5);
    return { scenes: [{ kind: "array", rows: a.rows, columns: a.columns, spare: difference }],
      equation: `${a.rows} × ${a.columns} = ${product}` };
  }
  if (a.kind === "digits" && ["C12", "C13", "C14", "C15"].includes(id)) {
    const finished = scenes.map(scene => {
      if (scene.kind !== "digits" || (scene.sum !== undefined) !== (id === "C15")) {
        throw new Error("incorrect addition visibility");
      }
      return { ...scene, sum: digitSum(scene.numeral) };
    });
    if (id === "C12") requireMatch(answer === finished[0].sum && a.numeral.includes("0"));
    if (finished.length === 2) {
      const [left, right] = finished;
      requireMatch(left.numeral.at(-1) === right.numeral.at(-1) && (left.sum % 3 === 0) !== (right.sum % 3 === 0));
      requireMatch(answer === (left.sum % 3 === 0 ? "left" : "right"));
    }
    return { scenes: finished };
  }
  throw new Error("wrong diagram for this check");
}
