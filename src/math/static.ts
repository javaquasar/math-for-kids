import type { Example, Scene } from "../content/inventory-schema.ts";
import { frame } from "./arrays.ts";
import { digits } from "./digits.ts";
import { completeSharing } from "./sharing.ts";

export function exactFit(rows: number, columns: number, supply: number) {
  const { product, spare, missing, exact } = frame(supply, rows, columns);
  return { product, difference: spare - missing, optionId: exact ? "yes" : "no" };
}

export function sceneTotal(scene: Extract<Scene, { kind: "sharing" | "array" }>) {
  return scene.kind === "sharing" ? scene.plates * scene.each + scene.outside
    : scene.rows * scene.columns + scene.spare;
}

export function changedAddend(before: string, after: string) {
  const left = digits(Number(before));
  const right = digits(Number(after));
  const index = left.digits.findIndex((digit, i) => digit !== right.digits[i]);
  if (index < 0 || left.digits.length !== right.digits.length ||
    left.digits.some((digit, i) => i !== index && digit !== right.digits[i])) {
    throw new Error("Compare numbers that differ in one place");
  }
  return { index, before: left.digits[index], after: right.digits[index], from: left.sum, to: right.sum };
}

export function validateScene(scene: Scene) {
  if (scene.kind === "fact" && scene.left * scene.right !== scene.product) throw new Error("incorrect product");
  if (scene.kind === "digits" && scene.sum !== undefined && scene.sum !== digits(Number(scene.numeral)).sum) {
    throw new Error("incorrect sum");
  }
  if (scene.kind === "sharing") {
    const { plates, each, outside } = scene;
    completeSharing({ total: sceneTotal(scene), plates, each, outside });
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
    const total = sceneTotal(a);
    const final = completeSharing({ total, plates, each, outside });
    requireMatch(final.each <= 5);
    requireMatch(id === "C05" ? each === 0 && outside > 0 : each > 0 && outside < plates);
    if (id === "C01") requireMatch(outside > 0 && answer === "loose");
    if (id === "C02") {
      if (b?.kind !== "sharing") throw new Error("missing second distribution");
      requireMatch(b.plates * b.each === total && b.outside === 0 && outside === 0 && a.plates !== b.plates);
      const role = ["A", "C", "E"].includes(example.id) ? "plates" : "each";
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
    const total = sceneTotal(a);
    const { exact } = frame(total, a.rows, a.columns);
    requireMatch(!!a.side === (id === "C11") && a.spare < a.columns);
    if (id === "C07") requireMatch(answer === (exact ? "yes" : "no"));
    else requireMatch(exact);
    if (id === "C08") requireMatch(Array.isArray(answer) && answer[0] === a.rows && answer[1] === a.columns);
    return { scenes, equation: `${a.rows} × ${a.columns}${a.spare ? " + " + a.spare : ""} = ${total}` };
  }
  if (id === "C09" && a.kind === "fact") {
    requireMatch(answer === (["A", "C", "E"].includes(example.id) ? "p" : "q"));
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
    const additions = scenes.map(scene => {
      if (scene.kind !== "digits" || (scene.sum !== undefined) !== (id === "C15")) {
        throw new Error("incorrect addition visibility");
      }
      return { scene, view: digits(Number(scene.numeral)) };
    });
    if (id === "C12") {
      const { view } = additions[0];
      requireMatch(answer === view.sum && view.digits.includes(0));
    }
    if (additions.length === 2) {
      const [{ view: left }, { view: right }] = additions;
      requireMatch(left.ones === right.ones && left.divisible !== right.divisible);
      requireMatch(answer === (left.divisible ? "left" : "right"));
    }
    return { scenes: additions.map(({ scene, view }) => ({ ...scene, sum: view.sum })) };
  }
  throw new Error("wrong diagram for this check");
}
