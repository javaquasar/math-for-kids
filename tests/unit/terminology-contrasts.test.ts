import { describe, expect, it } from "vitest";
import { editions as publishedEditions, type Edition } from "../../src/content/editions";
import type { Prompt } from "../../src/content/inventory-schema";
import type { Solution } from "../../src/content/publication";
import { createTerminologyRound, type TerminologyRound, type TerminologyQuestion, type TerminologyScope } from "../../src/learning/terminology";
import type { RoleSlot } from "../../src/math/operations-guide";
import { terminologySlots, type TerminologyFamily } from "../../src/math/terminology";

type Comparison = readonly [RoleSlot, RoleSlot];
const comparisons = {
  addition: [["first", "second"]],
  subtraction: [["second", "result"]],
  multiplication: [["first", "second"]],
  "exact-division": [["second", "result"]],
  "division-with-remainder": [["second", "result"], ["remainder", "result"]],
} as const satisfies Record<TerminologyFamily, readonly Comparison[]>;

function rounds(scope: TerminologyScope, count: number) {
  const result: TerminologyRound[] = [];
  for (let index = 0; index < count; index++) result.push(createTerminologyRound(scope, result.at(-1)));
  return result.flatMap(round => round.questions);
}

function values(question: TerminologyQuestion) {
  return question.equation.flatMap(token => token.kind === "number" ? [token.value] : []);
}

function numberAt(question: TerminologyQuestion, slot: RoleSlot) {
  const number = question.equation.find(token => token.kind === "number" && token.slot === slot);
  if (number?.kind !== "number") throw new Error("Missing " + slot + " in " + question.id);
  return number.value;
}

function checkBothSides(questions: TerminologyQuestion[], family: TerminologyFamily, minimum: number, label: string) {
  for (const [left, right] of comparisons[family]) {
    const lower = new Set(questions.filter(question => numberAt(question, left) < numberAt(question, right)).map(question => values(question).join("/")));
    const higher = new Set(questions.filter(question => numberAt(question, left) > numberAt(question, right)).map(question => values(question).join("/")));
    expect(lower.size, label + ": " + left + " < " + right).toBeGreaterThanOrEqual(minimum);
    expect(higher.size, label + ": " + left + " > " + right).toBeGreaterThanOrEqual(minimum);
  }
}

function checkPair(first: TerminologyQuestion, second: TerminologyQuestion, [left, right]: Comparison) {
  const firstValues = values(first).sort((a, b) => a - b);
  expect(values(second).sort((a, b) => a - b)).toEqual(firstValues);
  expect(numberAt(first, left)).toBe(numberAt(second, right));
  expect(numberAt(first, right)).toBe(numberAt(second, left));
}

describe("W39 terminology contrasts", () => {
  it.each([
    ["addition", "addition", 0, 4], ["subtraction", "subtraction", 1, 4],
    ["multiplication", "multiplication", 1, 5], ["division", "exact-division", 0, 4],
    ["division", "division-with-remainder", 1, 5],
  ] as const)("swaps the same visible values in the first %s round (%s)", (scope, family, first, second) => {
    const questions = rounds(scope, 1);
    expect(questions[first].family).toBe(family);
    expect(questions[second].family).toBe(family);
    checkPair(questions[first], questions[second], comparisons[family][0]);
    checkBothSides(questions.filter(question => question.family === family), family, 1, scope);
  });

  it.each(["addition", "multiplication"] as const)("asks for both smaller and larger operands early in %s", scope => {
    const questions = rounds(scope, 2);
    function ranks(examples: TerminologyQuestion[]) {
      return examples.map(question => numberAt(question, question.slot) >
        numberAt(question, question.slot === "first" ? "second" : "first")).sort();
    }
    const firstChoices = questions.slice(0, 6).filter(question => question.mode === "number" && question.slot !== "result");
    expect(ranks(firstChoices)).toEqual([false, true]);
    for (const slot of ["first", "second"] as const) {
      for (const mode of ["name", "number"] as const) {
        expect(ranks(questions.filter(question => question.mode === mode && question.slot === slot)), slot + "/" + mode)
          .toEqual([false, true]);
      }
    }
  });

  it.each([
    ["addition", "addition"], ["subtraction", "subtraction"], ["multiplication", "multiplication"],
    ["division", "exact-division"], ["division", "division-with-remainder"],
  ] as const)("shows each rank comparison in both modes within two %s rounds (%s)", (scope, family) => {
    const questions = rounds(scope, 2).filter(question => question.family === family);
    for (const mode of ["name", "number"] as const) {
      checkBothSides(questions.filter(question => question.mode === mode), family, 1, [scope, family, mode].join("/"));
    }
  });

  it("shows both sides of each comparison within the first three mixed rounds", () => {
    const questions = rounds("mixed", 3);
    for (const family of Object.keys(terminologySlots) as TerminologyFamily[]) {
      checkBothSides(questions.filter(question => question.family === family), family, 1, family);
    }
  });

  it.each([
    ["addition", ["addition"], 11], ["subtraction", ["subtraction"], 11], ["multiplication", ["multiplication"], 11],
    ["division", ["exact-division", "division-with-remainder"], 22],
    ["mixed", ["addition", "subtraction", "multiplication", "exact-division", "division-with-remainder"], 176],
  ] as const)("varies rank for each role and action across the full %s cycle", (scope, families, count) => {
    const questions = rounds(scope, count);
    expect(new Set(questions.map(question => question.id)).size).toBe(questions.length);
    for (const family of families) {
      for (const slot of terminologySlots[family]) {
        for (const mode of ["name", "number"] as const) {
          const examples = questions.filter(question => question.family === family && question.slot === slot && question.mode === mode);
          const label = [scope, family, slot, mode].join("/");
          expect(new Set(examples.map(question => values(question).join("/"))).size, label).toBe(11);
          checkBothSides(examples, family, 2, label);
          if (family === "division-with-remainder") {
            const quotientRanks = new Set(examples.map(question => {
              const [, divisor, quotient, remainder] = values(question);
              expect(remainder, label).toBeGreaterThan(0);
              expect(remainder, label).toBeLessThan(divisor);
              return Number(quotient > divisor) + Number(quotient > remainder);
            }));
            expect(quotientRanks, label).toEqual(new Set([0, 1, 2]));
          }
        }
      }
    }
  });

  it("gives new questions a versioned identity and keeps sequence when replaying an older round", () => {
    const previous: TerminologyRound = {
      scope: "addition", sequence: 0,
      questions: [{
        id: "addition-0", family: "addition", slot: "first", mode: "name",
        equation: [
          { kind: "number", slot: "first", value: 4 }, { kind: "symbol", text: "+" },
          { kind: "number", slot: "second", value: 13 }, { kind: "symbol", text: "=" },
          { kind: "number", slot: "result", value: 17 },
        ],
      }],
    };
    const previousSnapshot = structuredClone(previous);
    expect(createTerminologyRound("addition", previous).questions[0].id).toBe("terminology-v2/addition-6");
    expect(createTerminologyRound("mixed", previous).questions[0].id).toBe("terminology-v2/mixed-0");
    expect(previous).toEqual(previousSnapshot);
  });
});

it("keeps new terminology givens separate from published assessed scenes in each edition", () => {
  const release = publishedEditions();
  const candidates = [
    ...rounds("addition", 11), ...rounds("subtraction", 11), ...rounds("multiplication", 11), ...rounds("division", 22),
  ];
  for (const locale of ["en", "uk", "ru"] as const) {
    const { workbook } = JSON.parse(release.steps[release.resources[locale].path]) as Edition;
    const divisions = new Set<string>();
    const products = new Set<string>();
    const sums = new Set<string>();
    const differences = new Set<string>();
    const pair = (a: number, b: number) => [Math.min(a, b), Math.max(a, b)].join("/");
    function rectangle(total: number, rows: number, columns: number) {
      products.add(pair(rows, columns));
      for (const side of [rows, columns]) {
        divisions.add([total, side].join("/"));
        divisions.add([rows * columns, side].join("/"));
      }
    }

    function sharing(total: number, plates: number) {
      divisions.add([total, plates].join("/"));
      if (total % plates === 0) rectangle(total, plates, total / plates);
    }

    for (const card of workbook.inventory.cards) {
      for (const item of card.cases) {
        const { scenes } = JSON.parse(release.steps[item.prompt.path]) as Prompt;
        for (const scene of scenes) {
          if (scene.kind === "sharing") sharing(scene.plates * scene.each + scene.outside, scene.plates);
          if (scene.kind === "array") rectangle(scene.rows * scene.columns + scene.spare, scene.rows, scene.columns);
          if (scene.kind === "frame") rectangle(scene.supply, scene.rows, scene.columns);
          if (scene.kind === "fact") rectangle(scene.product, scene.left, scene.right);
        }
      }
    }
    for (const prompt of workbook.prompts) {
      const { before } = JSON.parse(release.steps[prompt.solution.path]) as Solution;
      sharing(before.values.total, before.values.plates);
    }
    for (const problem of ["P01", "P02", "P03"]) {
      for (const id of ["A", "B"]) {
        const { equation } = JSON.parse(release.steps[`steps/problem-${locale}-${problem}-${id}-solution.json`]) as { equation: string };
        if (problem === "P03") {
          const tray = equation.match(/^(\d+) × (\d+) = (\d+)$/u);
          if (!tray) throw new Error("Missing assessed Garden tray in " + equation);
          const [rows, columns, capacity] = tray.slice(1).map(Number);
          expect(products.has(pair(rows, columns)), "C10 and P03 share their assessed tray").toBe(true);
          rectangle(capacity, rows, columns);
          continue;
        }
        const division = equation.match(/(\d+) = (\d+) × \d+ \+ \d+$/u);
        if (!division) throw new Error("Missing assessed Garden division in " + equation);
        sharing(Number(division[1]), Number(division[2]));
        if (problem === "P01") {
          const packs = equation.match(/^(\d+) \+ (\d+) = /u);
          if (!packs) throw new Error("Missing assessed Garden addition in " + equation);
          const [first, second] = packs.slice(1).map(Number);
          sums.add(pair(first, second));
          for (const pack of [first, second]) differences.add([first + second, pack].join("/"));
        }
      }
    }
    const collisions = candidates.filter(question => {
      const [first, second] = values(question);
      if (question.family === "addition") return sums.has(pair(first, second));
      if (question.family === "subtraction") return differences.has([first, second].join("/"));
      if (question.family === "multiplication") return products.has(pair(first, second));
      return divisions.has([first, second].join("/"));
    });
    expect([...new Set(collisions.map(question => [question.family, ...values(question)].join("/")))], locale).toEqual([]);
  }
});
