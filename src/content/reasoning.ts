import { classified } from "../math/reasoning";
import type { Locale } from "./publication";
import type { Divisor } from "../math/divisibility";
import { argument } from "./reasoning-arguments";
import { reasonWords, languageIndex, type Line } from "./reasoning-copy";

export const modes = ["mistake", "counter", "complete", "classify", "method"] as const;
export type ReasonMode = typeof modes[number];
export const caseCount = 6;
export type Counter = { id: string; given: readonly Divisor[]; claim: Divisor; example: number };
export const counters: readonly Counter[] = [
  { id: "even-four", given: [2, 4], claim: 8, example: 1004 },
  { id: "three-nine", given: [3], claim: 9, example: 1002 },
  { id: "six-twelve", given: [2, 6], claim: 12, example: 1038 },
  { id: "quarter-half", given: [25], claim: 50, example: 1025 },
  { id: "six-nine", given: [9], claim: 6, example: 1035 },
  { id: "double-ten", given: [5, 10], claim: 20, example: 1070 },
];

type Completion = { pattern: string; divisor: Divisor; reason: number; options: [Line, Line, Line] };
export const completions: readonly Completion[] = [
  { pattern: "31?2", divisor: 4, reason: 1, options: [
    ["The final 2 is even. That is enough.", "Остання цифра 2 парна. Цього досить.", "Последняя цифра 2 чётная. Этого достаточно."],
    ["Try each possible ending from 02 to 92 in steps of 10. Keep the ones divisible by 4.", "Перевіряю закінчення від 02 до 92 з кроком 10. Залишаю ті, що діляться на 4.", "Проверяю окончания от 02 до 92 с шагом 10. Оставляю те, что делятся на 4."],
    ["Try the first and last possible endings. The rest will behave the same.", "Перевіряю перше й останнє закінчення. Решта поводитиметься так само.", "Проверяю первое и последнее окончания. Остальные дадут такой же результат."],
  ] },
  { pattern: "46?1", divisor: 3, reason: 2, options: [
    ["Keep only digits divisible by 3.", "Залишаю лише цифри, що діляться на 3.", "Оставляю только цифры, которые делятся на 3."],
    ["Check only the last two places for divisibility by 3.", "Перевіряю подільність на 3 лише за двома останніми цифрами.", "Проверяю делимость на 3 только по последним двум цифрам."],
    ["The fixed digits add to 11. Check every possible total from 11 to 20.", "Відомі цифри разом дають 11. Перевіряю всі результати від 11 до 20.", "Известные цифры в сумме дают 11. Проверяю все результаты от 11 до 20."],
  ] },
  { pattern: "?725", divisor: 9, reason: 0, options: [
    ["Add each digit from 1 to 9 to 14. Keep totals divisible by 9.", "Додаю до 14 по черзі цифри від 1 до 9. Залишаю результати, що діляться на 9.", "Прибавляю к 14 по очереди цифры от 1 до 9. Оставляю результаты, которые делятся на 9."],
    ["The first digit must itself be divisible by 9.", "Перша цифра сама має ділитися на 9.", "Первая цифра сама должна делиться на 9."],
    ["Add the digits and keep every total divisible by 3.", "Додаю цифри й залишаю всі результати, що діляться на 3.", "Складываю цифры и оставляю все результаты, которые делятся на 3."],
  ] },
  { pattern: "35?0", divisor: 25, reason: 2, options: [
    ["A zero at the end always works for 25.", "Нуль у кінці завжди підходить для 25.", "Ноль в конце всегда подходит для 25."],
    ["Only 50 works because 00 is too small.", "Підходить лише 50, бо 00 замале.", "Подходит только 50, ведь 00 слишком мало."],
    ["Compare the four possible endings 00, 25, 50 and 75 with the required final zero.", "Зіставляю всі чотири закінчення 00, 25, 50 і 75 з умовою, що в кінці нуль.", "Сравниваю все четыре окончания 00, 25, 50 и 75 с условием, что в конце ноль."],
  ] },
  { pattern: "2?3?", divisor: 6, reason: 0, options: [
    ["Try every even digit twice. Check whether 5 plus twice that digit is divisible by 3.", "Кожну парну цифру ставлю двічі. Перевіряю, чи ділиться на 3 число 5 плюс подвоєна цифра.", "Каждую чётную цифру ставлю дважды. Проверяю, делится ли на 3 число 5 плюс удвоенная цифра."],
    ["Use any even digit. The last place settles divisibility by 6.", "Ставлю будь-яку парну цифру. Для 6 досить останньої цифри.", "Ставлю любую чётную цифру. Для 6 достаточно последней цифры."],
    ["Add the missing digit to 5 just once, since both gaps are the same.", "Додаю пропущену цифру до 5 один раз, бо обидві цифри однакові.", "Прибавляю пропущенную цифру к 5 один раз, ведь обе цифры одинаковые."],
  ] },
  { pattern: "4?0?", divisor: 11, reason: 1, options: [
    ["The two equal digits cancel. Only 4 and 0 matter.", "Однакові цифри взаємно знищуються. Важливі лише 4 і 0.", "Одинаковые цифры взаимно уничтожаются. Важны только 4 и 0."],
    ["Compare 4 with twice each possible digit. Keep a difference of 0 or a multiple of 11.", "Порівнюю 4 з кожною подвоєною цифрою. Підходить різниця 0 або число, кратне 11.", "Сравниваю 4 с каждой удвоенной цифрой. Подходит разность 0 или число, кратное 11."],
    ["Add all four digits and check for a multiple of 11.", "Додаю всі чотири цифри й перевіряю, чи ділиться результат на 11.", "Складываю все четыре цифры и проверяю, делится ли результат на 11."],
  ] },
];

type Strategy = "testPair" | "testTen" | "oneTest";
type Classification = { last: number; divisor: Divisor; examples: [number, number]; order: [Strategy, Strategy, Strategy] };
export const classifications: readonly Classification[] = [
  { last: 2, divisor: 4, examples: [1012, 1022], order: ["testTen", "oneTest", "testPair"] },
  { last: 5, divisor: 5, examples: [1245, 1255], order: ["testTen", "testPair", "oneTest"] },
  { last: 8, divisor: 10, examples: [1318, 1328], order: ["oneTest", "testTen", "testPair"] },
  { last: 7, divisor: 2, examples: [1537, 1547], order: ["testPair", "oneTest", "testTen"] },
  { last: 4, divisor: 2, examples: [1734, 1744], order: ["testPair", "testTen", "oneTest"] },
  { last: 0, divisor: 3, examples: [1820, 1830], order: ["testPair", "testTen", "oneTest"] },
];

export function reasonCase(mode: ReasonMode, i: number, locale: Locale) {
  const text = reasonWords(locale);
  const empty: readonly string[] = [];
  if (mode === "counter") {
    const { given, claim, id } = counters[i];
    const list = new Intl.ListFormat(locale).format(given.map(String));
    return { id: "counter-" + id, prompt: text("claim", list, claim), lines: empty,
      reasons: empty, explanation: text("refuted") };
  }
  if (mode === "complete") {
    const { pattern, divisor, options } = completions[i];
    return { id: "complete-" + pattern + "-" + divisor, prompt: text("pattern", divisor),
      lines: empty, reasons: options.map(o => o[languageIndex[locale]]), explanation: text("allChecked") };
  }
  if (mode === "classify") {
    const { last, divisor, order, examples: [a, b] } = classifications[i];
    const reasons = { testPair: text("testPair", a, b), testTen: text("testTen", divisor), oneTest: text("oneTest", a) };
    return { id: "classify-" + last + "-" + divisor, prompt: text("condition", last, divisor),
      lines: [text("always"), text("sometimes"), text("never")], reasons: order.map(k => reasons[k]),
      explanation: classified(last, divisor) === 1 ? text("pair") : text("tens", divisor) };
  }
  return argument(mode, i, locale);
}
