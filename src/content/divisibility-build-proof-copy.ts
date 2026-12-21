import type { Locale } from "./publication";

const editions = { en: 0, uk: 1, ru: 2 };

const words = {
  inspect: ["See why none work", "Дізнайся, чому жодне число не підходить", "Посмотри, почему ни одно число не подходит"],
  eleven: ["Add every other digit, starting with the first. Add the rest separately. Take the smaller result from the larger. Zero and multiples of 11 work.",
    "Додай цифри через одну, починаючи з першої. Окремо додай решту. Від більшого результату відніми менший. Підходить нуль або число, кратне 11.",
    "Сложи цифры через одну, начиная с первой. Отдельно сложи остальные. Из большего результата вычти меньший. Подходит ноль или число, кратное 11."],
  alternatingGroups: ["Changing the order within either group keeps its sum the same.",
    "Перестановка цифр усередині групи не змінює її суму.", "Перестановка цифр внутри группы не меняет её сумму."],
  seven: ["When divided by 7, every possible number has something left over. Group the numbers by how much is left.",
    "Після ділення кожного можливого числа на 7 щось залишається. Згрупуй числа за тим, скільки залишається.",
    "После деления каждого возможного числа на 7 что-то остаётся. Сгруппируй числа по тому, сколько остаётся."],
  rules: ["Every possible number fails at least one test. Group them by the first test they fail.",
    "Кожне можливе число не проходить принаймні одну перевірку. Згрупуй числа за першою перевіркою, яку вони не проходять.",
    "Каждое возможное число не проходит хотя бы одну проверку. Сгруппируй числа по первой проверке, которую они не проходят."],
  coverage: ["Each different number appears once. Zero cannot go first, and swapping equal tiles does not make a new number.",
    "Кожне відмінне число враховано один раз. Нуль не може стояти першим, а перестановка однакових карток не утворює нового числа.",
    "Каждое различное число учтено один раз. Ноль не может стоять первым, а перестановка одинаковых карточек не даёт нового числа."],
  difference: ["Difference · #", "Різниця · #", "Разность · #"],
  notEleven: ["# is neither zero nor a multiple of 11.", "# — не нуль і не кратне 11.", "# не равно нулю и не кратно 11."],
  left: ["Left over when dividing by 7 · #", "Скільки залишилося після ділення на 7 · #", "Сколько осталось после деления на 7 · #"],
  fails: ["First failed test · #", "Перша невдала перевірка · #", "Первая неудачная проверка · #"],
  arrangements: ["Different numbers · #", "Різних чисел · #", "Различных чисел · #"],
  members: ["Show these numbers", "Показати ці числа", "Показать эти числа"],
  calculation: ["Show calculation for #", "Показати обчислення для числа #", "Показать вычисление для числа #"],
  direct: ["Divide in full", "Поділи саме число", "Раздели само число"],
  page: ["Page # of @", "Сторінка # з @", "Страница # из @"],
} as const satisfies Record<string, readonly [string, string, string]>;

export const buildProofWording = (locale: Locale) => (key: keyof typeof words, value = 0, other = 0) =>
  words[key][editions[locale]].replace("#", String(value)).replace("@", String(other));
