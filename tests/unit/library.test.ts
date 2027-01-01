import { createHash } from "node:crypto";
import { copyFileSync, cpSync, existsSync, mkdtempDisposableSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { publicationInventory } from "../../scripts/artifact.mjs";
import { editions } from "../../src/content/editions";
import { blankLibraryFilters, findLibraryProblems } from "../../src/content/find-library";
import { libraryWords } from "../../src/content/library-copy";
import { libraryEdition, readLibrary } from "../../src/content/library-publication";
import { libraryHintLevels, type LibraryEdition } from "../../src/content/library";
import {
  blankLibraryDraft, editLibraryDraft, libraryMistakeFeedback, libraryResult, openLibraryHint,
} from "../../src/learning/library";

const locales = ["en", "uk", "ru"] as const;
const ids = Array.from({ length: 123 }, (_, index) => "M" + String(index + 1).padStart(3, "0"));
const required = [
  "M005", "M013", "M024", "M033", "M042", "M045", "M049", "M056",
  "M057", "M058", "M064", "M065", "M066", "M067", "M071", "M079",
  "M089", "M091", "M093", "M100", "M101", "M102", "M104", "M105",
  "M108", "M109", "M111", "M113", "M114", "M115", "M117", "M118",
  "M119", "M120", "M121", "M122", "M123",
];

type Candidate = NonNullable<ReturnType<typeof readLibrary>>;

const workedKeys = new Map<string, [string, string, string]>([
  ["M022", ["count-ends", "pair-odd-counts", "finish-network"]],
  ["M045", ["bounds", "carry", "choose-digit"]],
  ["M075", ["group-stops", "subtract-stops", "finish-ticket"]],
  ["M081", ["set-aside", "common-step", "cross-boundary"]],
  ["M090", ["first-fives", "repeat-fives", "combine-fives"]],
  ["M118", ["compare-draws", "list-once", "finish-chance"]],
]);
const stagedProblems = ["M045", "M081", "M090"];

function workedFixture(id: string): Candidate[number]["workedReasoning"] {
  const keys = workedKeys.get(id);
  if (!keys) return undefined;
  const [first, second, final] = keys;
  return {
    en: {
      steps: [{ key: first, prompt: "What comes first?", explanation: "Look at the first number." },
        { key: second, prompt: "What changes next?", explanation: "Compare the second number." }],
      final: { key: final, prompt: "What is the result?", ...(id === "M045" ? { bridge: "Compare both numbers." } : {}) },
    },
    uk: {
      steps: [{ key: first, prompt: "Що йде спочатку?", explanation: "Поглянь на перше число." },
        { key: second, prompt: "Що змінюється далі?", explanation: "Порівняй друге число." }],
      final: { key: final, prompt: "Який результат?", ...(id === "M045" ? { bridge: "Порівняй обидва числа." } : {}) },
    },
    ru: {
      steps: [{ key: first, prompt: "Что идёт сначала?", explanation: "Посмотри на первое число." },
        { key: second, prompt: "Что меняется дальше?", explanation: "Сравни второе число." }],
      final: { key: final, prompt: "Каков результат?", ...(id === "M045" ? { bridge: "Сравни оба числа." } : {}) },
    },
  };
}

function firstStepsFixture(id: string): Candidate[number]["firstSteps"] {
  const keys = new Map([
    ["M045", ["bounds", "carry"]],
    ["M081", ["group-together", "by-seven"]],
    ["M090", ["list-fives", "count-rounds"]],
  ]).get(id);
  if (!keys) return undefined;
  const [first, second] = keys;
  return {
    en: {
      methods: [
        { key: first, title: "First check", start: "Read the number.", why: "Why look at the number?", benefit: "Find the size." },
        { key: second, title: "Second check", start: "Read the rule.", why: "Why look at the rule?", benefit: "Find the limit." },
      ],
      ownWhy: "Why start with your own idea?",
    },
    uk: {
      methods: [
        { key: first, title: "Перша перевірка", start: "Прочитай число.", why: "Чому читаєш число?", benefit: "Дізнайся розмір." },
        { key: second, title: "Друга перевірка", start: "Прочитай правило.", why: "Чому читаєш правило?", benefit: "Знайди межу." },
      ],
      ownWhy: "Чому починаєш зі своєї ідеї?",
    },
    ru: {
      methods: [
        { key: first, title: "Первая проверка", start: "Прочитай число.", why: "Почему читаешь число?", benefit: "Узнай размер." },
        { key: second, title: "Вторая проверка", start: "Прочитай правило.", why: "Почему читаешь правило?", benefit: "Найди предел." },
      ],
      ownWhy: "Почему начинаешь со своей идеи?",
    },
  };
}

function variantFixture(id: string): Candidate[number]["variants"] {
  type Example = NonNullable<Candidate[number]["variants"]>[number];
  const explanations: Example["explanations"] = {
    en: ["Start with the givens.", "Apply the method.", "Check the number."],
    uk: ["Почни з умови.", "Застосуй спосіб.", "Перевір число."],
    ru: ["Начни с условия.", "Примени способ.", "Проверь число."],
  };
  const make = (number: 1 | 2, givens: Example["givens"], answer: number): Example =>
    ({ key: id + "-v" + number, givens, answer, explanations: structuredClone(explanations) });
  switch (id) {
    case "M045": return [make(1, { kind: "digit-product", by: 3 }, 5), make(2, { kind: "digit-product", by: 9 }, 8)];
    case "M068": return [
      { ...make(1, { kind: "shape-guarantee", shapes: 4, target: 3, available: 3 }, 9), explanations: {
        en: [
          "Take 2 of each for 4 × 2 = 8, and no shape appears three times.",
          "To avoid 3 you can have at most 2 of each. At 8 + 1 = 9, one of the shapes must appear at least three times.",
          "Only 9 or more guarantees three of the same shape.",
        ],
        uk: [
          "Візьми по 2. Маємо 4 × 2 = 8, і жодна форма не трапиться тричі.",
          "Без 3 кожна форма може трапитися щонайбільше 2 рази. Якщо взяти 8 + 1 = 9, якась форма обов’язково трапиться щонайменше тричі.",
          "Щонайменше 9 гарантує три плитки однакової форми.",
        ],
        ru: [
          "Возьми по 2. Итого 4 × 2 = 8, и ни одна форма не встретится трижды.",
          "Чтобы избежать 3, каждой формы можно взять не больше 2. Из 8 + 1 = 9 хотя бы одна форма встретится не меньше трёх раз.",
          "Чтобы точно получить три плитки одной формы, нужно взять не меньше 9 плиток.",
        ],
      } },
      { ...make(2, { kind: "shape-guarantee", shapes: 5, target: 2, available: 3 }, 6), explanations: {
        en: [
          "Take 1 of each for 5 × 1 = 5, all of different shapes.",
          "To avoid 2 you can have at most 1 of each. At 5 + 1 = 6, one of the shapes must appear at least twice.",
          "Only 6 or more guarantees two of the same shape.",
        ],
        uk: [
          "Візьми по 1. Маємо 5 × 1 = 5, і всі вони різної форми.",
          "Без 2 кожна форма може трапитися щонайбільше 1 раз. Якщо взяти 5 + 1 = 6, якась форма обов’язково трапиться щонайменше двічі.",
          "Щонайменше 6 гарантує дві плитки однакової форми.",
        ],
        ru: [
          "Возьми по 1. Итого 5 × 1 = 5, и у каждой будет своя форма.",
          "Чтобы избежать 2, каждой формы можно взять не больше 1. Из 5 + 1 = 6 хотя бы одна форма встретится не меньше двух раз.",
          "Чтобы точно получить две плитки одной формы, нужно взять не меньше 6 плиток.",
        ],
      } },
    ];
    case "M081": return [
      make(1, { kind: "equal-groups", above: 80, sizes: [2, 3, 5], outside: 1 }, 91),
      make(2, { kind: "equal-groups", above: 150, sizes: [3, 5, 8], outside: 2 }, 242),
    ];
    case "M090": return [
      make(1, { kind: "successive-divisions", through: 29, by: 5 }, 6),
      make(2, { kind: "successive-divisions", through: 28, by: 3 }, 13),
    ];
    default: return undefined;
  }
}

function fixture(): Candidate {
  return ids.map(id => {
    const illustrated = required.includes(id);
    const starterRows = new Map([
      ["M121", ["□ □ □", "1 2 3"]],
      ["M122", ["A B │ ○ △ □"]],
      ["M123", ["1 ● ●", "2 ● ●"]],
    ]);
    return {
      id,
      topic: "logic",
      level: 2,
      answer: id === "M068" ? 11 : id === "M075" ? true : id === "M001" || id === "M080" || workedKeys.has(id) ? 0 : false,
      workedReasoning: workedFixture(id),
      variants: variantFixture(id),
      firstSteps: firstStepsFixture(id),
      ...(stagedProblems.includes(id) ? {
        extraHints: {
          en: ["An English reminder", "An English clue"],
          uk: ["Приклад нагадування", "Приклад підказки"],
          ru: ["Пример напоминания", "Пример подсказки"],
        },
      } : {}),
      ...(id === "M080" ? {
        mistakeFeedback: {
          value: 17,
          en: "Check the last group",
          uk: "Перевір останню групу",
          ru: "Проверь последнюю группу",
        },
      } : {}),
      en: ["An original test case", "Try a test clue", "A test explanation", ...illustrated ? ["Two cells"] : []],
      uk: ["Навчальний приклад", "Перевір підказку", "Тестове пояснення", ...illustrated ? ["Дві клітинки"] : []],
      ru: ["Учебный пример", "Проверь подсказку", "Проверочное объяснение", ...illustrated ? ["Две клетки"] : []],
      ...(illustrated ? { figure: { kind: "grid", rows: starterRows.get(id) ?? ["A B"] } } : {}),
    };
  });
}

test("publishes 123 ordered stable IDs per locale and leaves the pilot usable without the optional source", () => {
  using directory = mkdtempDisposableSync(join(tmpdir(), "optional-library-"));
  const root = directory.path;
  cpSync("content", root, { recursive: true, filter: source => !source.endsWith("library.json") });
  const absent = editions(root);
  expect(readLibrary(root)).toBeUndefined();
  expect(publicationInventory(absent).routeEntries.has("practice/library/index.html")).toBe(false);
  expect(absent.routes).toContain("/practice");
  expect(Object.keys(absent.steps).filter(file => file.includes("library"))).toEqual([]);
  for (const locale of locales) {
    expect(JSON.parse(absent.steps[absent.resources[locale].path])).not.toHaveProperty("library");
  }

  const source = join(root, "library.json");
  const actual = existsSync("content/library.json");
  if (actual) copyFileSync("content/library.json", source);
  else writeFileSync(source, JSON.stringify(fixture()));
  const release = editions(root);
  const routes = publicationInventory(release).routeEntries;
  expect(routes.has("practice/library/index.html")).toBe(true);
  expect(Object.keys(release.steps).filter(file => /^steps\/library-/.test(file)).sort()).toEqual(
    locales.map(locale => "steps/library-" + locale + ".json").sort(),
  );
  const baseline = readLibrary(root)!;
  expect(baseline.filter(item => item.figure).map(item => item.id)).toEqual(required);
  for (const locale of locales) {
    const edition = JSON.parse(release.steps[release.resources[locale].path]);
    const body = release.steps["steps/library-" + locale + ".json"];
    expect(edition.library).toEqual({
      path: "steps/library-" + locale + ".json",
      sha256: createHash("sha256").update(body).digest("hex"),
    });
    const data = JSON.parse(body) as LibraryEdition;
    expect(data.locale).toBe(locale);
    expect(data.problems.map(item => item.id)).toEqual(ids);
    for (const [index, item] of data.problems.entries()) {
      const expected = baseline[index];
      expect(item.answer).toBe(expected.answer);
      expect([item.question, item.hint, item.solution]).toEqual(expected[locale].slice(0, 3));
      expect(item.figure).toEqual(expected.figure ? { ...expected.figure, alt: expected[locale][3] } : undefined);
      const extra = expected.extraHints?.[locale];
      expect(item.hints).toEqual(extra ? [extra[0], expected[locale][1], extra[1]] : undefined);
      const feedback = expected.mistakeFeedback;
      expect(item.mistakeFeedback).toEqual(feedback ? { value: feedback.value, text: feedback[locale] } : undefined);
      expect(item.workedReasoning).toEqual(expected.workedReasoning?.[locale]);
      expect(item.firstSteps).toEqual(expected.firstSteps?.[locale]);
      expect(item.variants?.map(variant => [variant.key, variant.answer, variant.solution]))
        .toEqual(expected.variants?.map(variant => [variant.key, variant.answer, variant.explanations[locale]]));
    }
  }

  const unsorted = JSON.parse(readFileSync(source, "utf8")) as unknown[];
  writeFileSync(source, JSON.stringify(unsorted.reverse()));
  expect(editions(root).steps).toEqual(release.steps);
});

const corruptions: [string, (cases: Candidate) => void, RegExp][] = [
  ["missing ID", cases => { cases.pop(); }, /123 problem records, got 122. missing approved IDs M123/],
  ["missing case inside the source", cases => { cases.splice(19, 1); }, /123 problem records, got 122. missing approved IDs M020/],
  ["appended duplicate ID", cases => { cases.push(cases[12]); }, /123 problem records, got 124. duplicate IDs M013/],
  ["W22 inventory without additions", cases => { cases.splice(118); }, /123/],
  ["W23 inventory without the starters", cases => { cases.splice(120); }, /123/],
  ["unknown ID", cases => { cases[0].id = "M124"; }, /unknown problem ID/],
  ["duplicate ID", cases => { cases[0].id = cases[1].id; }, /duplicate or unknown problem ID/],
  ["negative answer", cases => { cases[0].answer = -1; }, /answer/],
  ["fractional answer", cases => { cases[0].answer = 0.5; }, /answer/],
  ["unsafe integer", cases => { cases[0].answer = 2 ** 53; }, /answer/],
  ["missing required figure", cases => { delete cases[92].figure; }, /M093: required figure is missing/],
  ["missing adapted sight-line figure", cases => { delete cases[113].figure; }, /M114: required figure is missing/],
  ["missing first related figure", cases => { delete cases[118].figure; }, /M119: required figure is missing/],
  ["missing second related figure", cases => { delete cases[119].figure; }, /M120: required figure is missing/],
  ["missing robot figure", cases => { delete cases[120].figure; }, /M121: required figure is missing/],
  ["missing badge figure", cases => { delete cases[121].figure; }, /M122: required figure is missing/],
  ["missing apple tree figure", cases => { delete cases[122].figure; }, /M123: required figure is missing/],
  ["missing starter alternative", cases => { cases[122].uk.pop(); }, /M123\/uk/],
  ["missing robot labels", cases => { cases[120].figure!.rows.pop(); }, /M121: expected the starter figure grid/],
  ["missing badge group divider", cases => { cases[121].figure!.rows = ["A B ○ △ □"]; }, /M122: expected the starter figure grid/],
  ["unequal apple groups", cases => { cases[122].figure!.rows = ["1 ● ●", "2 ● ·"]; }, /M123: expected the starter figure grid/],
  ["unexpected extra figure", cases => {
    cases[0].figure = { kind: "grid", rows: ["A B"] };
    cases[0].en.push("Two cells");
    cases[0].uk.push("Дві клітинки");
    cases[0].ru.push("Две клетки");
  }, /M001: unexpected figure/],
  ["missing local alternative", cases => { cases[92].uk.pop(); }, /M093\/uk/],
  ["mismatched grid", cases => { cases[92].figure!.rows = ["A B", "C"]; }, /rectangular grid/],
  ["wrong script in teaching text", cases => { cases[92].en[0] = cases[92].ru[0]; }, /M093\/en: expected localized teaching text in question/],
  ["wrong script in figure alternative", cases => { cases[92].en[3] = cases[92].ru[3]; }, /M093\/en: expected localized teaching text in figure\.alt/],
  ["complete Russian edition copied to Ukrainian", cases => { cases[44].uk = [...cases[44].ru]; }, /M045\/uk,ru: copied edition/],
  ["missing staged hints", cases => { delete cases[80].extraHints; }, /M081: extraHints.*en, uk and ru/],
  ["missing hint locale", cases => { Reflect.deleteProperty(cases[44].extraHints!, "ru"); }, /M045: extraHints\.ru/],
  ["missing specific clue", cases => { cases[44].extraHints!.en.pop(); }, /M045: extraHints\.en:.*>=2 items/],
  ["repeated hint step", cases => { cases[44].extraHints!.en[0] = cases[44].en[1]; }, /three distinct hints/],
  ["wrong script in extra clue", cases => { cases[44].extraHints!.en[1] = cases[44].ru[1]; }, /M045\/en: expected localized teaching text in extraHints\.1/],
  ["missing related examples", cases => { delete cases[44].variants; }, /M045: expected two related examples/],
  ["unexpected related examples", cases => { cases[0].variants = cases[44].variants; }, /M001: unexpected related examples/],
  ["misordered related examples", cases => { cases[44].variants!.reverse(); }, /M045: related examples must have the expected owner, order and kind/],
  ["misordered shape examples", cases => { cases[67].variants!.reverse(); }, /M068: related examples must have the expected owner, order and kind/],
  ["a valid result for the wrong shape givens", cases => {
    const example = cases[67].variants![0];
    example.givens = { kind: "shape-guarantee", shapes: 4, target: 2, available: 3 };
    example.answer = 5;
  }, /M068-v1: expected the approved change to shapes or target/],
  ["changed minimum stock", cases => {
    Object.assign(cases[67].variants![1].givens, { available: 2 });
  }, /variants/],
  ["stale shape answer", cases => { cases[67].variants![0].answer = 11; }, /M068-v1: expected a unique answer/],
  ["stale reasoning in all three shape example editions", cases => {
    const [first, second] = cases[67].variants!;
    second.explanations = structuredClone(first.explanations);
  }, /M068-v2\/en: shape explanation/],
  ["stale reasoning in just the second Ukrainian shape example", cases => {
    cases[67].variants![1].explanations.uk[1] = cases[67].variants![0].explanations.uk[1];
  }, /M068-v2\/uk: shape explanation/],
  ["stale arithmetic sign in a Russian shape example with matching digits", cases => {
    const example = cases[67].variants![0];
    example.explanations.ru[0] = example.explanations.ru[0].replace("×", "+");
  }, /M068-v1\/ru: shape explanation/],
  ["wrong multiplicity word in the English forcing claim with matching digits", cases => {
    const example = cases[67].variants![1];
    example.explanations.en[1] = example.explanations.en[1].replace("twice", "three times");
  }, /M068-v2\/en: shape explanation/],
  ["wrong target word in the English minimum claim with matching digits", cases => {
    const example = cases[67].variants![1];
    example.explanations.en[2] = example.explanations.en[2].replace("two", "three");
  }, /M068-v2\/en: shape explanation/],
  ["wrong multiplicity word in the Ukrainian forcing claim with matching digits", cases => {
    const example = cases[67].variants![1];
    example.explanations.uk[1] = example.explanations.uk[1].replace("двічі", "тричі");
  }, /M068-v2\/uk: shape explanation/],
  ["wrong multiplicity word in the Russian forcing claim with matching digits", cases => {
    const example = cases[67].variants![1];
    example.explanations.ru[1] = example.explanations.ru[1].replace("двух", "трёх");
  }, /M068-v2\/ru: shape explanation/],
  ["reversed upper-bound claim in a Russian shape example with matching digits", cases => {
    const example = cases[67].variants![1];
    example.explanations.ru[1] = example.explanations.ru[1].replace("не больше 1", "не меньше 1");
  }, /M068-v2\/ru: shape explanation/],
  ["missing localized shape example", cases => {
    Reflect.deleteProperty(cases[67].variants![1].explanations, "ru");
  }, /variants/],
  ["mismatched method", cases => { cases[44].variants![0].givens = cases[80].variants![0].givens; }, /M045: related examples must have the expected owner, order and kind/],
  ["out-of-range related multiplier", cases => { cases[44].variants![0].givens = { kind: "digit-product", by: 10 }; }, /variants/],
  ["out-of-range left-out count", cases => {
    cases[80].variants![0].givens = { kind: "equal-groups", sizes: [2, 3, 5], above: 80, outside: 2 };
  }, /M081-v1: expected a unique answer/],
  ["incorrect related answer", cases => { cases[44].variants![0].answer = 7; }, /M045-v1: expected a unique answer/],
  ["related answer matching original", cases => { cases[44].answer = 5; }, /M045-v1: expected a unique answer/],
  ["related answer matching sibling", cases => {
    cases[44].variants![1].givens = cases[44].variants![0].givens;
    cases[44].variants![1].answer = cases[44].variants![0].answer;
  }, /M045-v2: expected a unique answer/],
  ["mismatched localized calculation", cases => {
    cases[44].variants![0].explanations.uk[0] += " Зміни на 7.";
  }, /M045-v1\/uk: expected the same numbers/],
  ["missing first steps", cases => { delete cases[44].firstSteps; }, /M045: expected two first steps/],
  ["unexpected first steps", cases => { cases[0].firstSteps = cases[44].firstSteps; }, /M001: unexpected first-step choices/],
  ["missing first-step locale", cases => { Reflect.deleteProperty(cases[44].firstSteps!, "uk"); }, /firstSteps/],
  ["misordered first steps", cases => { cases[44].firstSteps!.ru.methods.reverse(); }, /M045\/ru: first-step choices/],
  ["wrong first-step owner", cases => { cases[44].firstSteps!.en = cases[80].firstSteps!.en; }, /M045\/en: first-step choices/],
  ["duplicate first-step question", cases => {
    const [first, second] = cases[89].firstSteps!.uk.methods;
    second.why = first.why;
  }, /M090\/uk: expected two distinct first steps/],
  ["reused learner question", cases => {
    const plan = cases[89].firstSteps!.ru;
    plan.ownWhy = plan.methods[1].why;
  }, /M090\/ru: expected two distinct first steps/],
  ["wrong script in the first-step comparison", cases => {
    cases[89].firstSteps!.uk.methods[0].benefit = "Try your own way.";
  }, /M090\/uk: expected localized teaching text/],
  ["missing worked reasoning", cases => { delete cases[44].workedReasoning; }, /M045: expected worked reasoning/],
  ["unexpected worked reasoning", cases => { cases[0].workedReasoning = cases[44].workedReasoning; }, /M001: unexpected worked reasoning/],
  ["worked reasoning on a yes/no case", cases => { cases[44].answer = false; }, /M045: expected worked reasoning on a numeric problem/],
  ["numeric answer in ticket walkthrough", cases => { cases[74].answer = 1; }, /M075: expected worked reasoning on a yes\/no problem/],
  ["Boolean answer in another new walkthrough", cases => { cases[21].answer = true; }, /M022: expected worked reasoning on a numeric problem/],
  ["missing ticket walkthrough", cases => { delete cases[74].workedReasoning; }, /M075: expected worked reasoning/],
  ["reordered ticket steps", cases => { cases[74].workedReasoning!.ru.steps.reverse(); }, /M075\/ru: worked reasoning steps/],
  ["premature bridge on a probability walkthrough", cases => {
    cases[117].workedReasoning!.uk.final.bridge = "Міркування для заключного кроку.";
  }, /M118\/uk: only the carry walkthrough/],
  ["missing worked locale", cases => { Reflect.deleteProperty(cases[44].workedReasoning!, "ru"); }, /workedReasoning/],
  ["reordered worked steps", cases => { cases[44].workedReasoning!.en.steps.reverse(); }, /M045\/en: worked reasoning steps/],
  ["wrong worked case steps", cases => { cases[44].workedReasoning!.en = cases[80].workedReasoning!.en; }, /M045\/en: worked reasoning steps/],
  ["wrong script in worked explanation", cases => { cases[44].workedReasoning!.uk.steps[0].explanation = "Try again"; }, /M045\/uk/],
  ["missing carry bridge", cases => { delete cases[44].workedReasoning!.ru.final.bridge; }, /M045\/ru: only the carry walkthrough/],
  ["unexpected solution before reveal", cases => {
    Object.assign(cases[89].workedReasoning!.en.final, { explanation: "The result is seven." });
  }, /workedReasoning/],
  ["missing feedback locale", cases => { Reflect.deleteProperty(cases[79].mistakeFeedback!, "uk"); }, /mistakeFeedback/],
  ["wrong script in mistake feedback", cases => { cases[79].mistakeFeedback!.ru = "Try again"; }, /M080\/ru/],
  ["mistake feedback for the answer", cases => { cases[79].answer = 17; }, /different from the answer/],
  ["mistake feedback for a yes/no case", cases => { cases[79].answer = true; }, /needs a numeric value/],
];
test.each(corruptions)("rejects %s using an isolated package", (_, change, error) => {
  using directory = mkdtempDisposableSync(join(tmpdir(), "invalid-library-"));
  const cases = fixture();
  change(cases);
  writeFileSync(join(directory.path, "library.json"), JSON.stringify(cases));
  expect(() => readLibrary(directory.path)).toThrow(error);
});

test.each([
  [0, "", "blank"], [0, "0", "correct"], [0, "000", "correct"],
  [0, "1", "incorrect"], [0, "-1", "invalid"], [0, "0.5", "invalid"], [0, "1e2", "invalid"],
  [0, "9007199254740992", "invalid"], [false, "", "blank"], [false, true, "incorrect"],
  [false, false, "correct"], [true, true, "correct"], [true, false, "incorrect"],
] as const)("checks %s against %j as %s", (expected, value, result) => {
  const draft = editLibraryDraft(expected, blankLibraryDraft, { kind: "enter", value });
  expect(libraryResult(expected, editLibraryDraft(expected, draft, { kind: "check" }))).toBe(result);
});

test("disclosure persists through editing and retry restores a fresh attempt", () => {
  const entered = editLibraryDraft(0, blankLibraryDraft, { kind: "enter", value: "1" });
  const hint = editLibraryDraft(0, entered, { kind: "hint" });
  const revealed = editLibraryDraft(0, hint, { kind: "reveal" });
  expect(revealed).toMatchObject({ hint: true, value: "1" });
  expect(libraryResult(0, revealed)).toBe("revealed");
  expect(editLibraryDraft(0, revealed, { kind: "enter", value: "0" })).toEqual(revealed);
  expect(editLibraryDraft(0, revealed, { kind: "retry" })).toEqual(blankLibraryDraft);
});

const auditedValues = { M020: 7, M080: 17, M081: 86, M088: 8, M090: 6, M103: 6, M104: 7 };

test.runIf(existsSync("content/library.json"))("publishes only the staged IDs and audited numeric values", () => {
  const cases = readLibrary("content")!;
  for (const locale of locales) {
    const { problems } = libraryEdition(cases, locale);
    expect(problems.filter(item => item.hints).map(item => item.id)).toEqual(stagedProblems);
    expect(Object.fromEntries(problems.flatMap(item => item.mistakeFeedback
      ? [[item.id, item.mistakeFeedback.value]] : []))).toEqual(auditedValues);
  }
});

test("opens one selected hint, retains it on edit and restores it using the active edition", () => {
  const en = libraryEdition(fixture(), "en").problems[44];
  const uk = libraryEdition(fixture(), "uk").problems[44];
  const visible = (item: typeof en, draft: typeof blankLibraryDraft) =>
    libraryHintLevels.map(level => openLibraryHint(item, draft, level));

  expect(visible(en, blankLibraryDraft)).toEqual([undefined, undefined, undefined]);
  const clue = editLibraryDraft(false, blankLibraryDraft, { kind: "toggleHint", level: 3 });
  expect(visible(en, clue)).toEqual([undefined, undefined, en.hints![2]]);
  const edited = editLibraryDraft(false, clue, { kind: "enter", value: true });
  const restored = JSON.parse(JSON.stringify(edited)) as typeof edited;
  expect(restored.value).toBe(true);
  expect(visible(uk, restored)).toEqual([undefined, undefined, uk.hints![2]]);

  const first = editLibraryDraft(false, restored, { kind: "toggleHint", level: 1 });
  expect(visible(uk, first)).toEqual([uk.hints![0], undefined, undefined]);
  const closed = editLibraryDraft(false, first, { kind: "toggleHint", level: 1 });
  expect(visible(en, closed)).toEqual([undefined, undefined, undefined]);

  const revealed = editLibraryDraft(false, closed, { kind: "reveal" });
  expect(libraryResult(false, revealed)).toBe("revealed");
  expect(editLibraryDraft(false, clue, { kind: "retry" })).toEqual(blankLibraryDraft);
});

test("restores only the original hint in a legacy staged draft", () => {
  const edition = libraryEdition(fixture(), "en");
  const staged = edition.problems[44];
  const legacy = { ...blankLibraryDraft, hint: true };
  const visible = (draft: typeof legacy) => libraryHintLevels.map(level => openLibraryHint(staged, draft, level));

  expect(visible(legacy)).toEqual([undefined, staged.hint, undefined]);
  expect(openLibraryHint(edition.problems[0], legacy, 2)).toBeUndefined();
  expect(visible(editLibraryDraft(false, legacy, { kind: "toggleHint", level: 2 })))
    .toEqual([undefined, undefined, undefined]);
  expect(visible(editLibraryDraft(false, legacy, { kind: "toggleHint", level: 3 })))
    .toEqual([undefined, undefined, staged.hints![2]]);
});

test.each([
  ["17", "incorrect", true], [" 017 ", "incorrect", true],
  ["16", "incorrect", false], ["", "blank", false], ["-17", "invalid", false],
  ["17.0", "invalid", false], ["17e0", "invalid", false], ["0", "correct", false],
] as const)("uses the exact checked numeric value %j for targeted feedback", (value, result, targeted) => {
  const items = locales.map(locale => libraryEdition(fixture(), locale).problems[79]);
  const entered = editLibraryDraft(0, blankLibraryDraft, { kind: "enter", value });
  const checked = editLibraryDraft(0, entered, { kind: "check" });
  expect(libraryResult(0, checked)).toBe(result);

  for (const item of items) {
    expect(libraryMistakeFeedback(item, entered)).toBeUndefined();
    expect(libraryMistakeFeedback(item, checked)).toBe(targeted ? item.mistakeFeedback!.text : undefined);
    expect(libraryMistakeFeedback(item, editLibraryDraft(0, checked, { kind: "enter", value }))).toBeUndefined();
    expect(libraryMistakeFeedback(item, editLibraryDraft(0, checked, { kind: "retry" }))).toBeUndefined();
    expect(libraryMistakeFeedback(item, editLibraryDraft(0, checked, { kind: "reveal" }))).toBeUndefined();
  }
});

test("keeps ordinary numeric and yes/no feedback for cases without a matching value", () => {
  const { problems } = libraryEdition(fixture(), "en");
  const checkedNumber = { ...blankLibraryDraft, phase: "checked", value: "17" } as const;
  const checkedBoolean = { ...blankLibraryDraft, phase: "checked", value: true } as const;

  expect(libraryResult(problems[0].answer, checkedNumber)).toBe("incorrect");
  expect(libraryMistakeFeedback(problems[0], checkedNumber)).toBeUndefined();
  expect(libraryResult(problems[1].answer, checkedBoolean)).toBe("incorrect");
  expect(libraryMistakeFeedback(problems[1], checkedBoolean)).toBeUndefined();
});

test("intersects public catalogue fields and keeps typed searches separate by language", () => {
  const items = [
    { id: "M001", topic: "logic", level: 2, answer: false,
      question: "Can a ribbon join the pegs?", hint: "A private clue", solution: "A private explanation",
      figure: { kind: "grid", rows: ["A B"], alt: "Two cells" } },
    { id: "M002", topic: "geometry", level: 1, answer: 0,
      question: "Count the pegs.", hint: "Another clue", solution: "Another explanation" },
  ] satisfies LibraryEdition["problems"];
  const search = (queries: typeof blankLibraryFilters.queries) => ({
    ...blankLibraryFilters, topic: "logic", level: 2, pictures: "with", queries,
  } as const);
  const find = (queries: typeof blankLibraryFilters.queries, locale: typeof locales[number]) =>
    findLibraryProblems(items, search(queries), libraryWords(locale).topics, locale).map(item => item.id);
  expect(find({ en: "m0001" }, "en")).toEqual(["M001"]);
  expect(find({ en: "PEGS ribbon" }, "en")).toEqual(["M001"]);
  expect(find({ en: "private" }, "en")).toEqual([]);
  expect(find({ en: "m002" }, "en")).toEqual([]);
  expect(find({ en: "m002" }, "uk")).toEqual(["M001"]);
});
