import { rectangleKey } from "./model-exposure";
import { contrasts } from "../content/contrasts";
import type { Scene } from "../content/inventory-schema";
import { frame } from "../math/arrays";
import { digits } from "../math/digits";
import { giveRound, inspect, type Board } from "../math/division";
import { frameResult } from "../math/static";
import { compareThrees, finishRounds, sumPredictions } from "../math/transfer";

type Label = { key: string; value?: number } | number;
type Picture = { board: Board } | Scene | ReturnType<typeof frameResult>;
export type Prediction = {
  tab: string;
  question: string;
  before: Picture[];
  after: Picture[];
  choices: Label[];
  correct: number;
  explanation?: { key: string; values: Record<string, number> };
  equation?: string;
};

function sharing(loose: number) {
  const { plates, each } = contrasts.sharing;
  const { before, after, rounds } = finishRounds(plates, each, loose);
  const boards = [before];
  for (let i = 0; i < rounds; i++) boards.push(giveRound(boards[i]));
  const steps = boards.map((board, index) => ({
    board, canGive: inspect(board) === "round",
    equation: `${loose} = ${index} × ${plates} + ${board.loose}`,
  }));
  return {
    steps, tab: String(loose), question: "contrastRounds", before: [{ board: before }], after: [{ board: after }],
    choices: [0, 1, 2],
    correct: rounds, explanation: { key: "contrastAfter", values: { rounds, loose: after.loose, plates } },
    equation: steps[rounds].equation,
  } satisfies Prediction & { steps: typeof steps };
}

function tiles(supply: number) {
  const { rows, columns } = contrasts.arrays;
  const result = frame(supply, rows, columns);
  return {
    tab: String(supply), question: "contrastFit",
    before: [{ kind: "frame", rows, columns, supply }], after: [frameResult(result)],
    choices: [{ key: "contrastGap" }, { key: "contrastExact" }, { key: "contrastSpare" }],
    correct: result.missing ? 0 : result.exact ? 1 : 2,
    equation: `${rows} × ${columns} = ${result.product}`,
  } satisfies Prediction;
}

function numbers(values: readonly number[]): Prediction {
  const [a, b] = values;
  const before = values.map(value => ({ kind: "digits" as const, numeral: String(value) }));
  const after = before.map((scene, i) => ({ ...scene, sum: digits(values[i]).sum }));
  const pictures = { tab: values.join(" ↔ "), before, after };
  if (values.length === 1) {
    return { ...pictures, question: "contrastSum", choices: sumPredictions(a), correct: 1 };
  }
  const { decision } = compareThrees(a, b);
  const answers = {
    left: { key: "contrastOnly", value: a }, both: { key: "contrastBoth" },
    right: { key: "contrastOnly", value: b }, neither: { key: "contrastNeither" },
  };
  const choices = Object.values(answers);
  return { ...pictures, question: "contrastThree", choices, correct: choices.indexOf(answers[decision]) };
}

export const comparisons = {
  sharing: { title: "contrastSharing", choose: "contrastLoose", items: contrasts.sharing.loose.map(sharing) },
  arrays: { title: "contrastArrays", choose: "contrastTiles", items: contrasts.arrays.supplies.map(tiles) },
  digits: { title: "contrastDigits", choose: "contrastCases", items: contrasts.digits.map(numbers) },
};

export function explain(item: Prediction, choice: number, stop?: boolean) {
  const sharing = "board" in item.before[0];
  const decision = !sharing || stop === (item.correct === 0);
  const answer = sharing ? { key: ["contrastStop", "contrastOne", "contrastTwo"][item.correct] } : item.choices[item.correct];
  return { message: decision && choice === item.correct ? "contrastRight" : "contrastCompare", answer };
}

// A learner can predict both a gap and a spare. Keep both choices intact for comparison.
export function explainFit(item: ReturnType<typeof tiles>, spaces?: boolean, tilesUsed?: boolean) {
  if (spaces === undefined || tilesUsed === undefined) return;
  const { missing, spare } = item.after[0];
  const matches = spaces === (missing === 0) && tilesUsed === (spare === 0);
  return { message: matches ? "contrastRight" : "contrastCompare", answer: item.choices[item.correct] };
}

export const claims = ["ending", "reason", "neither"] as const;
export type Claim = typeof claims[number];

export function judgeClaim(claim: Claim, candidate: number) {
  const [a, b] = contrasts.lastDigit.pair;
  const { left, right, decision } = compareThrees(a, b);
  const other = contrasts.lastDigit.candidates.map(digits).find(n => n.ones === left.ones && !n.divisible);
  if (!other || decision !== "both" || left.ones !== right.ones) throw new Error("Invalid last-digit comparison");
  return { correct: claim === "reason" && candidate === other.value, counterexample: other.value,
    sums: [left.sum, right.sum, other.sum] };
}

export const trays = contrasts.trays.map(([supply, rows, columns]) => frame(supply, rows, columns));
export const fitReasons = ["spare", "exact", "gap"] as const;
export type FitReason = typeof fitReasons[number];

export function selectTray(seen: ReadonlySet<string>) {
  const index = trays.findIndex(t => !seen.has(rectangleKey(t.supply, t.rows, t.columns)));
  return index < 0 ? undefined : index;
}

export function judgeTray(index: number, count: string, reason?: FitReason) {
  const tray = trays[index];
  if (!tray || !/^\d+$/.test(count.trim()) || !reason) return null;
  const expected = tray.missing ? "gap" : tray.spare ? "spare" : "exact";
  return { ...tray, correct: Number(count) === tray.product && reason === expected };
}
