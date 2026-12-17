import { compareThrees, type Decision } from "../math/transfer.ts";
import type { Example } from "./inventory-schema.ts";
import type { Locale } from "./publication.ts";

// One decision with its reason. The four response positions vary independently of the quantities.
const tickets = [
  ["G", 342, 372, ["left", "both", "right", "neither"]],
  ["H", 352, 362, ["both", "right", "left", "neither"]],
  ["I", 432, 442, ["left", "neither", "both", "right"]],
  ["J", 542, 552, ["neither", "left", "right", "both"]],
] as const;

const copy = {
  en: {
    question: "One class has {a} tickets. Another has {b}. For each class, decide if all its tickets can go into packs of three. Choose the answer with its reason.",
    clue: "Add the digits of each number. Can you group each result in threes?",
    both: "Both. Adding the digits gives a multiple of 3 each time.",
    neither: "Neither. Adding the digits gives no multiple of 3 in either case.",
    left: "Only {a}. Its digits add to a multiple of 3, but the digits of {b} do not.",
    right: "Only {b}. Its digits add to a multiple of 3, but the digits of {a} do not.",
  },
  uk: {
    question: "У першому класі квитків — {a}, у другому — {b}. Для кожного класу виріши, чи можна розкласти всі його квитки в пачки по три. Вибери відповідь із поясненням.",
    clue: "Додай цифри кожного числа. Чи можна кожен результат поділити на трійки?",
    both: "В обох. Якщо додати цифри, обидва результати кратні 3.",
    neither: "У жодному. Якщо додати цифри, жоден результат не кратний 3.",
    left: "Лише там, де квитків {a}. Тільки для цього числа додавання цифр дає число, кратне 3.",
    right: "Лише там, де квитків {b}. Тільки для цього числа додавання цифр дає число, кратне 3.",
  },
  ru: {
    question: "В первом классе билетов — {a}, во втором — {b}. Для каждого класса реши, можно ли разложить все его билеты в пачки по три. Выбери ответ с объяснением.",
    clue: "Сложи цифры каждого числа. Можно ли каждый результат разбить на тройки?",
    both: "В обоих. Если сложить цифры, оба результата кратны 3.",
    neither: "Ни в одном. Если сложить цифры, ни один результат не кратен 3.",
    left: "Только там, где билетов {a}. Лишь у этого числа при сложении цифр получается число, кратное 3.",
    right: "Только там, где билетов {b}. Лишь у этого числа при сложении цифр получается число, кратное 3.",
  },
} satisfies Record<Locale, Record<Decision | "question" | "clue", string>>;

export function transferCases(locale: Locale): Example[] {
  const text = copy[locale];
  return tickets.map(([id, a, b, order]) => {
    const { left, right, decision } = compareThrees(a, b);
    const fill = (line: string) => line.replaceAll("{a}", String(a)).replaceAll("{b}", String(b));
    return {
      id, equivalenceId: "C13-" + id, question: fill(text.question), clue: text.clue,
      scenes: [a, b].map(value => ({ kind: "digits", numeral: String(value) })),
      choices: order.map(id => ({ id, label: fill(text[id]) })), answer: decision,
      reason: `${left.digits.join(" + ")} = ${left.sum}. ${right.digits.join(" + ")} = ${right.sum}. ${fill(text[decision])}`,
    };
  });
}
