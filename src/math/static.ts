import type { Example, FrameResult, Scene, Solution } from "../content/inventory-schema.ts";
import { frame, type Rectangle } from "./arrays.ts";
import { digits } from "./digits.ts";
import { addedCaseIds, recognizesShared, sharingAnswer, sharingTask, usesSecondWording } from "./case-tasks.ts";
import { completeSharing } from "./sharing.ts";
import { validateTransfer } from "./transfer.ts";

export const fitContrast = [{ id: "G", supply: 14 }, { id: "H", supply: 15 }, { id: "I", supply: 16 }] as const;

export function exactFit(rows: number, columns: number, supply: number) {
  const { product, spare, missing, exact } = frame(supply, rows, columns);
  return { product, difference: spare - missing, optionId: exact ? "yes" : "no" };
}

export function frameResult({ rows, columns, product, missing, spare }: Rectangle): FrameResult {
  return { kind: "frame-result", rows, columns, filled: product - missing, missing, spare };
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
export function solveExample(id: string, example: Example): Pick<Solution, "scenes" | "equation"> {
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
    if (id === "C01") requireMatch(outside > 0 && answer === (recognizesShared(example.id) ? "plates" : "loose"));
    if (id === "C02") {
      if (b?.kind !== "sharing") throw new Error("missing second distribution");
      // The original pairs swap the two counts. The added pairs only need both counts to differ.
      const swapped = b.plates === each && b.each === plates;
      requireMatch(b.each > 0 && b.outside === 0 && outside === 0 && a.plates !== b.plates && each !== b.each &&
        (swapped || addedCaseIds.some(caseId => caseId === example.id)));
      const role = usesSecondWording(example.id) ? "each" : "plates";
      requireMatch(answer === (a[role] > b[role] ? "left" : "right"));
      return { scenes };
    }
    if (id === "C03") requireMatch(answer === total);
    if (id === "C05") {
      const task = sharingTask(example.id);
      requireMatch(answer === sharingAnswer(task, final) && (task === "left" || final.outside > 0));
    };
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
    requireMatch(answer === (usesSecondWording(example.id) ? "q" : "p"));
    return { scenes };
  }
  if (id === "C10" && a.kind === "frame") {
    const { rows, columns, supply } = a;
    const rectangle = frame(supply, rows, columns);
    const { product, missing, spare, exact } = rectangle;
    requireMatch(typeof answer === "object" && "product" in answer && answer.product === product &&
      answer.optionId === (exact ? "yes" : "no"));
    const equation = `${rows} × ${columns} = ${product}`;
    const contrast = fitContrast.find(item => item.id === example.id);
    if (contrast) {
      requireMatch(rows === 3 && columns === 5 && supply === contrast.supply &&
        example.choices.length === 2 && example.choices[0].id === "yes" && example.choices[1].id === "no");
      return { scenes: [frameResult(rectangle)], equation };
    }
    if (addedCaseIds.some(caseId => caseId === example.id)) {
      requireMatch(missing <= 1 && spare <= 1);
      return { scenes: [frameResult(rectangle)], equation };
    }
    requireMatch(example.id <= "F" && missing === 0 && spare <= 5);
    return { scenes: [{ kind: "array", rows, columns, spare }], equation };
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
    if (id === "C13" && ["G", "H", "I", "J"].includes(example.id)) {
      validateTransfer(example);
    } else if (additions.length === 2) {
      const [{ view: left }, { view: right }] = additions;
      requireMatch(left.ones === right.ones && left.divisible !== right.divisible);
      requireMatch(answer === (left.divisible ? "left" : "right"));
    }
    return { scenes: additions.map(({ scene, view }) => ({ ...scene, sum: view.sum })) };
  }
  throw new Error("wrong diagram for this check");
}
