import { contrasts } from "../content/contrasts";
import type { Scene } from "../content/inventory-schema";
import { frame } from "../math/arrays";
import { digits } from "../math/digits";
import type { Board } from "../math/division";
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

function sharing(loose: number): Prediction {
  const { plates, each } = contrasts.sharing;
  const { before, after, rounds } = finishRounds(plates, each, loose);
  return {
    tab: String(loose), question: "contrastRounds", before: [{ board: before }], after: [{ board: after }],
    choices: [{ key: "contrastStop" }, { key: "contrastOne" }, { key: "contrastTwo" }],
    correct: rounds, explanation: { key: "contrastAfter", values: { rounds, loose: after.loose, plates } },
    equation: `${loose} = ${rounds} × ${plates} + ${after.loose}`,
  };
}

function tiles(supply: number): Prediction {
  const { rows, columns } = contrasts.arrays;
  const result = frame(supply, rows, columns);
  return {
    tab: String(supply), question: "contrastFit",
    before: [{ kind: "frame", rows, columns, supply }], after: [frameResult(result)],
    choices: [{ key: "contrastGap" }, { key: "contrastExact" }, { key: "contrastSpare" }],
    correct: result.missing ? 0 : result.exact ? 1 : 2,
    equation: `${rows} × ${columns} = ${result.product}`,
  };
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

export function explain(item: Prediction, choice: number) {
  return { message: choice === item.correct ? "contrastRight" : "contrastCompare", answer: item.choices[item.correct] };
}
