import type { z } from "zod";
import { digits } from "../math/digits.ts";
import { frame } from "../math/arrays.ts";
import { completeSharing } from "../math/sharing.ts";
import { modelKeys } from "../learning/model-exposure.ts";
import { fitContrast, solveExample } from "../math/static.ts";
import { inventorySchema, reviewInventorySchema, type Example, type Scene } from "./inventory-schema.ts";
import type { Locale } from "./publication.ts";
import { replaceNumbers, reviewCopy } from "./review-copy.ts";
import { transferCases } from "./transfer.ts";

type Inventory = z.infer<typeof inventorySchema>;
type Card = Inventory["cards"][number];

export const reviewCaseIds = ["C", "D", "E", "F"] as const;

const sharing = (plates: number, each: number, outside: number) =>
  ({ kind: "sharing", plates, each, outside }) as const;
const array = (rows: number, columns: number, spare = 0) => ({ kind: "array", rows, columns, spare }) as const;
const numberPicture = (numeral: number) => ({ kind: "digits", numeral: String(numeral) }) as const;
const sumPicture = (value: number) => ({ ...numberPicture(value), sum: digits(value).sum });
const fact = (left: number, right: number) => ({ kind: "fact", left, right, product: left * right }) as const;
const framePicture = (rows: number, columns: number, supply: number) => ({ kind: "frame", rows, columns, supply }) as const;
const swapPlates = (plates: number, each: number) => [sharing(plates, each, 0), sharing(each, plates, 0)];
const pair = (left: number, right: number) => [numberPicture(left), numberPicture(right)];
const side = (rows: number, columns: number) => ({ ...array(rows, columns), side: true }) as const;

// Vary the givens in the same assessed decision. The order and identities are permanent.
const examples = {
  C01: [sharing(5, 3, 2), sharing(4, 2, 1), sharing(5, 2, 4), sharing(3, 5, 2)],
  C02: [swapPlates(2, 5), swapPlates(3, 5), swapPlates(5, 4), swapPlates(2, 3)],
  C03: [sharing(2, 5, 1), sharing(5, 4, 0), sharing(4, 2, 3), sharing(5, 3, 2)],
  C05: [sharing(4, 0, 14), sharing(3, 0, 13), sharing(3, 0, 16), sharing(5, 0, 16)],
  C06: [sharing(4, 4, 2), sharing(5, 3, 2), sharing(3, 3, 2), sharing(5, 2, 3)],
  C07: [array(3, 5), array(4, 4, 3), array(2, 6), array(4, 3, 1)],
  C08: [array(2, 6), array(3, 3), array(5, 4), array(5, 5)],
  C09: [fact(2, 8), fact(6, 4), fact(5, 7), fact(8, 3)],
  C10: [framePicture(2, 6, 13), framePicture(5, 5, 25), framePicture(3, 4, 13), framePicture(4, 6, 24)],
  C11: [side(3, 5), side(4, 4), side(5, 5), side(2, 6)],
  C12: [numberPicture(320), numberPicture(608), numberPicture(507), numberPicture(802)],
  C13: [pair(241, 231), pair(443, 423), pair(426, 436), pair(713, 723)],
  C14: [pair(213, 223), pair(343, 333), pair(453, 463), pair(523, 543)],
  C15: [sumPicture(603), sumPicture(521), sumPicture(817), sumPicture(402)],
} satisfies Record<string, Array<Scene | Scene[]>>;

function variation(locale: Locale, card: Card, caseId: Example["id"], scenes: Scene[]): Example {
  const alternate = caseId === "D" || caseId === "F";
  const { question, choices, clue, answer } = card.cases[alternate ? 1 : 0];
  const item: Example = { id: caseId, equivalenceId: card.id + "-" + caseId, question, choices, clue, answer, scenes, reason: "" };
  const id = card.id;
  const [a, b] = scenes;
  if (a.kind === "sharing") {
    const { plates, each, outside } = a;
    const total = plates * each + outside;
    const complete = completeSharing({ total, plates, each, outside });
    const text = { plates, each, outside, total };
    if (id === "C02" && b?.kind === "sharing") {
      const role = alternate ? "each" : "plates";
      item.answer = a[role] > b[role] ? "left" : "right";
      item.reason = reviewCopy(locale, id, { ...text, left: plates });
    } else if (id === "C01") {
      item.reason = reviewCopy(locale, id, text);
    } else if (id === "C03") {
      item.answer = total;
      item.reason = reviewCopy(locale, id, text);
    } else if (id === "C05") {
      item.question = reviewCopy(locale, "shareEquallyQuestion", { total, plates });
      item.clue = card.cases[0].clue;
      item.answer = complete.outside;
      item.reason = reviewCopy(locale, id, { plates, outside: complete.outside, shared: total - complete.outside });
    } else if (id === "C06") {
      item.clue = card.cases[0].clue;
      item.reason = reviewCopy(locale, id, { ...text, term: termForm(answer) });
    }
  } else if (a.kind === "array") {
    const { rows, columns, spare } = a;
    const total = rows * columns + spare;
    if (id === "C07") {
      item.question = replaceNumbers(card.cases[0].question, { 5: columns });
      // Keep the claims independent of the diagram and stable across retries.
      const claims = card.cases[0].choices;
      item.choices = caseId === "D" || caseId === "E" ? [...claims].reverse() : claims;
      if (caseId === "F") item.clue = card.cases[0].clue;
      item.answer = frame(total, rows, columns).exact ? "yes" : "no";
      item.reason = reviewCopy(locale, id, { rows, columns, spare });
    } else if (id === "C08") {
      item.answer = [rows, columns];
      item.reason = reviewCopy(locale, id, { rows, columns, total });
    } else if (id === "C11") {
      item.reason = reviewCopy(locale, id, { rows, columns, total, term: termForm(answer) });
    }
  } else if (a.kind === "fact" && id === "C09") {
    const { left, right, product: total } = a;
    // A starts both claims with a factor. B starts both claims with the product.
    // Reuse the reviewed phrasing and preserve the meaning of each answer ID within its case.
    const values: Record<number, number> = alternate ? { 5: left, 20: total } : { 3: left, 21: total };
    item.choices = choices.map(option => ({ ...option, label: replaceNumbers(option.label, values) }));
    item.reason = reviewCopy(locale, id, { left, right, total });
  } else if (a.kind === "frame" && id === "C10") {
    const { rows, columns, supply } = a;
    const { exact, product, spare, missing } = frame(supply, rows, columns);
    item.question = reviewCopy(locale, "exactFitQuestion", { rows, columns, supply });
    item.answer = { product, optionId: exact ? "yes" : "no" };
    const values = { rows, columns, supply, product, spare };
    const result = missing ? "frameShortage" : spare ? "frameSpare" : "frameExact";
    item.reason = reviewCopy(locale, "frameCapacity", values) + " " + reviewCopy(locale, result, values);
  } else if (a.kind === "digits") {
    const left = digits(Number(a.numeral));
    if (id === "C12" || id === "C15") {
      if (id === "C12") {
        item.question = replaceNumbers(card.cases[0].question, { 203: Number(a.numeral) });
        item.answer = left.sum;
      }
      item.reason = reviewCopy(locale, id, {
        addition: left.digits.join(" + "), total: left.sum, term: id === "C15" ? termForm(answer) : "",
      });
    } else if ((id === "C13" || id === "C14") && b?.kind === "digits") {
      const right = digits(Number(b.numeral));
      // Both new numbers end in the same digit. C14 always uses 3 to preserve the stated misconception.
      const source = card.cases[0];
      const values: Record<number, number> = id === "C13" ? { 132: Number(a.numeral), 142: Number(b.numeral) }
        : { 123: Number(a.numeral), 133: Number(b.numeral) };
      item.question = source.question;
      item.clue = source.clue;
      item.choices = source.choices.map(option => ({
        ...option, label: replaceNumbers(option.label, values),
      }));
      item.answer = left.divisible ? "left" : "right";
      item.reason = reviewCopy(locale, "three", {
        left: a.numeral, right: b.numeral, leftSum: left.sum, rightSum: right.sum,
        answer: left.divisible ? a.numeral : b.numeral,
      });
    }
  }
  if (!item.reason) throw new Error("Missing localized review explanation for " + item.equivalenceId);
  return item;
}

function termForm(answer: Example["answer"]) {
  if (Array.isArray(answer) && typeof answer[0] === "string") return answer[0];
  throw new Error("Expected a localized recall form");
}

// A rotated or reordered picture remains the same practice group.
function fingerprint(scenes: Scene[]) {
  return scenes.map(scene => {
    if (scene.kind === "digits") return "digits/" + scene.numeral;
    return modelKeys([scene])[0] ?? JSON.stringify(scene);
  }).sort().join("|");
}

const firstFactorClaim: Partial<Record<Example["id"], "p" | "q">> = {
  A: "p", B: "p", C: "p", D: "q", E: "q", F: "p",
};

function orderFactorClaims(item: Example): Example {
  const fact = item.scenes[0];
  const start = fact.kind === "fact" && String(["A", "C", "E"].includes(item.id) ? fact.left : fact.product);
  const first = firstFactorClaim[item.id];
  const p = item.choices.find(option => option.id === "p");
  const q = item.choices.find(option => option.id === "q");
  if (!start || !first || item.choices.length !== 2 || !p || !q ||
    item.choices.some(({ label }) => label.match(/^\d+/)?.[0] !== start)) {
    throw new Error("Expected both factor claims with the same reviewed leading value in " + item.equivalenceId);
  }
  // Change only display order. The answer and stored responses still refer to the original IDs.
  return { ...item, choices: first === "p" ? [p, q] : [q, p] };
}

export function withReviewCases(data: Inventory) {
  const cards = data.cards.map(card => {
    if (card.id === "C04") return card;
    if (card.id === "C07" && JSON.stringify(card.cases[0].choices) !== JSON.stringify(card.cases[1].choices)) {
      throw new Error("C07 requires the same two claims for both starting pictures");
    }
    const groups = examples[card.id as keyof typeof examples];
    if (!groups) throw new Error("Missing review supply for " + card.id);
    const cases = [...card.cases, ...reviewCaseIds.map((id, i) => {
      const group = groups[i];
      return variation(data.locale, card, id, Array.isArray(group) ? group : [group]);
    })];
    if (card.id === "C10") {
      cases.push(...fitContrast.map(({ id, supply }) => variation(data.locale, card, id, [framePicture(3, 5, supply)])));
    }
    if (card.id === "C13") cases.push(...transferCases(data.locale));
    if (new Set(cases.map(item => fingerprint(item.scenes))).size !== cases.length) {
      throw new Error("Equivalent picture reused for " + card.id);
    }
    const taught = data.lessons.find(lesson => lesson.id === card.lesson)?.scenes ?? [];
    for (const [index, item] of cases.entries()) {
      if (fingerprint(taught) === fingerprint(item.scenes)) {
        throw new Error("Teaching picture reused for " + item.equivalenceId);
      }
      try {
        solveExample(card.id, item);
        if (card.id === "C09") cases[index] = orderFactorClaims(item);
      } catch (error) {
        throw new Error("Invalid review case " + item.equivalenceId, { cause: error });
      }
    }
    return { ...card, cases };
  });
  return reviewInventorySchema.parse({ ...data, cards });
}
