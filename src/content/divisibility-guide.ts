import type { GuideDivisor } from "../math/divisibility-guide";
import { topics } from "./divisibility-topics";
import type { Locale } from "./publication";

export const guideFamilies = {
  any: [1],
  last: [2, 5, 10, 4, 25, 50, 100, 8],
  sum: [3, 9],
  transform: [7, 11],
  pair: [6, 12, 15, 20],
} as const satisfies Record<string, readonly GuideDivisor[]>;

export const guideFamilyOrder = ["any", "last", "sum", "transform", "pair"] as const;
export type GuideFamily = (typeof guideFamilyOrder)[number];

export const guideDivisors = guideFamilyOrder.flatMap<GuideDivisor>(family => guideFamilies[family]);
export const guideGroups = topics.filter(topic => topic.length > 1);

// The second example in a combined rule passes exactly one component test.
export const guideExamples: Record<GuideDivisor, readonly [number, number]> = {
  1: [23, 0],
  2: [146, 147],
  3: [312, 322],
  4: [316, 318],
  5: [235, 236],
  6: [312, 314],
  7: [217, 219],
  8: [1032, 1034],
  9: [234, 235],
  10: [240, 245],
  11: [1331, 1321],
  12: [336, 318],
  15: [135, 145],
  20: [140, 145],
  25: [375, 370],
  50: [350, 375],
  100: [400, 450],
};

export const guideGeneralExample = { divisor: 13, numbers: [52, 53] } as const;
export const guideGroupExample = { tests: [4, 6], numbers: [36, 48] } as const;

type Line = readonly [string, string, string];
const index = { en: 0, uk: 1, ru: 2 };

const families: Record<GuideFamily, Line> = {
  any: ["Every whole number", "Будь-яке ціле число", "Любое целое число"],
  last: ["Look at the ending", "Подивись на кінець числа", "Посмотри на конец числа"],
  sum: ["Add the digits", "Додай цифри", "Сложи цифры"],
  transform: ["Make the number smaller", "Спрости число", "Упрости число"],
  pair: ["Check both rules", "Перевір дві умови", "Проверь два условия"],
};

const words = {
  title: ["Divisibility rules", "Ознаки подільності", "Признаки делимости"],
  intro: [
    "Can you split a number into equal groups with nothing left over? Look at the digits to find out.",
    "Чи можна розкласти число на рівні групи без остачі? Поглянь на його цифри й дізнайся.",
    "Можно ли разложить число на равные группы без остатка? Посмотри на его цифры и узнай.",
  ],
  overview: ["Find a rule", "Знайди ознаку", "Найди признак"],
  toRules: ["Back to rules", "До ознак", "К признакам"],
  tryDivisor: ["Try {value}", "Спробуй {value}", "Попробуй {value}"],
  divisibleBy: ["Divisible by {value}", "Подільність на {value}", "Делимость на {value}"],
  test: ["Test for {value}", "Перевірка на {value}", "Проверка на {value}"],
  allPass: ["Every test must pass.", "Мають виконуватися всі умови.", "Должны выполняться все условия."],
  pass: ["Divides evenly", "Ділиться націло", "Делится нацело"],
  fail: ["Leaves a remainder", "Є остача", "Есть остаток"],
  groupPass: ["All tests pass", "Усі умови виконано", "Все условия выполнены"],
  groupFail: ["Some tests fail", "Є невиконана умова", "Есть невыполненное условие"],
  one: [
    "Every whole number is divisible by 1. Put one in each group and nothing is left over.",
    "Будь-яке ціле число ділиться на 1. Якщо в кожній групі по одному, нічого не залишиться.",
    "Любое целое число делится на 1. Если в каждой группе по одному, ничего не останется.",
  ],
  zero: ["What about 0?", "А що з нулем?", "А что с нулём?"],
  zeroBody: [
    "Zero is divisible by every positive whole number. For example, 0 ÷ 7 = 0 with no remainder. You cannot divide by 0.",
    "Нуль ділиться на кожне додатне ціле число. Наприклад, 0 ÷ 7 = 0 без остачі. На нуль ділити не можна.",
    "Ноль делится на любое положительное целое число. Например, 0 ÷ 7 = 0 без остатка. На ноль делить нельзя.",
  ],
  general: ["A test for any positive divisor", "Перевірка для будь-якого додатного дільника", "Проверка для любого положительного делителя"],
  generalBody: [
    "Make as many full groups of that size as you can. The number divides evenly exactly when the remainder is 0.",
    "Утвори якомога більше повних груп такого розміру. Число ділиться націло, якщо остача дорівнює нулю.",
    "Собери как можно больше полных групп такого размера. Число делится нацело, если остаток равен нулю.",
  ],
  lastTip: [
    "If the number is too short, imagine zeros in front of it. For example, read 5 as 05 for a two-digit ending.",
    "Якщо цифр замало, подумки допиши нулі зліва. Наприклад, для двоцифрового закінчення прочитай 5 як 05.",
    "Если цифр мало, мысленно допиши нули слева. Например, для проверки двух последних цифр читай 5 как 05.",
  ],
  sumTip: [
    "The digit sum is what you get by adding every digit once.",
    "Сума цифр — це результат додавання всіх цифр числа.",
    "Сумма цифр — это результат сложения всех цифр числа.",
  ],
  pairTip: [
    "In each pair below, the two tests are for factors of the divisor that share only 1. Both tests must pass.",
    "У кожній парі нижче перевіряємо два множники дільника, які мають лише один спільний дільник — 1. Мають виконуватися обидві умови.",
    "В каждой паре ниже проверяем два множителя делителя, у которых только один общий делитель — 1. Должны выполняться оба условия.",
  ],
  groupTitle: ["Combine divisors", "Поєднай дільники", "Объедини делители"],
  groupSummary: [
    "Each set asks for a number that passes every listed test.",
    "Для кожного набору шукай число, яке проходить усі зазначені перевірки.",
    "Для каждого набора ищи число, которое проходит все указанные проверки.",
  ],
  groupExample: [
    "36 and 48 both pass the tests for 4 and 6. The factors 4 and 6 share a divisor, 2. Checking only their product, 24, would miss 36.",
    "Числа 36 і 48 діляться і на 4, і на 6. Числа 4 і 6 мають спільний дільник 2. Перевірка лише на їхній добуток 24 пропустила б число 36.",
    "Числа 36 и 48 делятся и на 4, и на 6. У чисел 4 и 6 есть общий делитель 2. Проверка только на их произведение 24 пропустила бы число 36.",
  ],
  singles: ["One divisor", "Один дільник", "Один делитель"],
  groups: ["Several divisors", "Кілька дільників", "Несколько делителей"],
  join: [" and ", " і ", " и "],
  try: ["Try your number", "Спробуй своє число", "Попробуй своё число"],
  tryIntro: [
    "Change the number or the divisor to see which digits matter and how the test works.",
    "Зміни число або дільник і подивись, які цифри важливі та як працює перевірка.",
    "Измени число или делитель и посмотри, какие цифры важны и как работает проверка.",
  ],
  input: ["Whole number", "Ціле число", "Целое число"],
  choose: ["Divisor or set", "Дільник або набір", "Делитель или набор"],
  inputHint: [
    "Use up to 12 digits. Zero works too.",
    "Введи до 12 цифр. Можна ввести нуль.",
    "Введи до 12 цифр. Можно ввести ноль.",
  ],
  inputError: [
    "Enter 0 or a positive whole number with at most 12 digits.",
    "Введи 0 або додатне ціле число, щонайбільше 12 цифр.",
    "Введи 0 или положительное целое число, не больше 12 цифр.",
  ],
  show: ["Show the steps", "Показати кроки", "Показать шаги"],
  ending: [
    "{number}, highlighted ending {first}",
    "{number}, виділено кінець числа {first}",
    "{number}, выделен конец числа {first}",
  ],
  sum: ["{number}, add all the digits", "{number}, додай усі цифри", "{number}, сложи все цифры"],
  seven: [
    "{number}, double the last digit {first}",
    "{number}, подвой останню цифру {first}",
    "{number}, удвой последнюю цифру {first}",
  ],
  eleven: [
    "{number}, first group {first}, second group {second}",
    "{number}, перша група {first}, друга група {second}",
    "{number}, первая группа {first}, вторая группа {second}",
  ],
  empty: ["empty", "порожня", "пустая"],
  result: [
    "{number} · {value} · {verdict}",
    "{number} · {value} · {verdict}",
    "{number} · {value} · {verdict}",
  ],
} as const satisfies Record<string, Line>;

export function guideWording(locale: Locale) {
  return {
    text(key: keyof typeof words, values: Record<string, string | number> = {}) {
      return words[key][index[locale]].replace(/{([a-z]+)}/g, (_, field: string) => String(values[field]));
    },
    family: (key: GuideFamily) => families[key][index[locale]],
    divisors: (ds: readonly GuideDivisor[]) => ds.join(words.join[index[locale]]),
  };
}
