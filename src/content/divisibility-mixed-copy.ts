import type { Locale } from "./publication";

const editions = { en: 0, uk: 1, ru: 2 };
const words = {
  ending: ["Check the ending #", "Перевір закінчення #", "Проверь окончание #"],
  review: ["How each test works", "Як працює кожна ознака", "Как работает каждый признак"],
  pick: ["Choose all the numbers in the list that divide the number on the cards exactly.", "Вибери зі списку всі числа, на які ділиться число з карток.", "Выбери из списка все числа, на которые делится число на карточках."],
  explain: ["Choose a rule", "Вибрати правило", "Выбрать правило"],
  question: ["Which rule always tells you whether a number is divisible by #?", "Яке правило завжди допоможе визначити, чи ділиться число на #?", "Какое правило всегда позволяет определить, делится ли число на #?"],
  edit: ["Change my choices", "Змінити вибір", "Изменить выбор"],
  missingDivisor: ["Some divisors are missing. Select “#” to find the rest.", "Вибрано не всі дільники. Натисни «#» і знайди решту.", "Выбраны не все делители. Нажми «#» и найди остальные."],
  extraDivisor: ["At least one choice is not a divisor. Select “#” to check the list.", "Є зайві числа. Натисни «#» і перевір кожен дільник.", "Есть лишние числа. Нажми «#» и проверь каждый делитель."],
  selected: ["Your choices", "Твій вибір", "Твой выбор"],
  chooseRule: ["Choose a rule before checking.", "Спочатку вибери правило.", "Сначала выбери правило."],
  rule: ["Your numbers fit. Try the rule on #. It is divisible by @ but not by %.", "Числа вибрано правильно. Перевір правило на числі #. Воно ділиться на @, але не на %.", "Числа выбраны верно. Проверь правило на числе #. Оно делится на @, но не на %."],
  right: ["You found every match and the right rule!", "Усі числа й правило вибрано правильно!", "Все числа и правило выбраны верно!"],
  ruleFor: ["Test for #", "Ознака подільності на #", "Признак делимости на #"],
  missed: ["Missed", "Пропущено", "Пропущено"],
  extra: ["Extra choice", "Зайвий вибір", "Лишний выбор"],
  kept: ["We keep this round and one other. A new round replaces the other one.", "Зберігаємо цей раунд і ще один. Новий раунд замінить той, який зараз закрито.", "Сохраняем этот раунд и ещё один. Новый раунд заменит тот, который сейчас закрыт."],
} as const satisfies Record<string, readonly [string, string, string]>;

export const mixedWording = (locale: Locale) => (key: keyof typeof words, value?: number | string, pass?: number, fail?: number) =>
  words[key][editions[locale]].replace("#", String(value)).replace("@", String(pass)).replace("%", String(fail));
