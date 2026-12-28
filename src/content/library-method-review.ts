import type { LibraryProblem } from "./library";
import type { Locale } from "./publication";

type Method = { headings: readonly [string, string, string]; finish: string };

const methods: Readonly<Partial<Record<string, Record<Locale, Method>>>> = {
  M045: {
    en: {
      headings: ["Find possible hundreds digits", "Follow the carry", "Check the digits"],
      finish: "With B = 1 there is no carry from the ones. The hundreds and tens of the product read 1A, which is 10 + A. This is what 6 × A makes. Taking away one A gives 5 × A = 10, so A = 2. In 21 × 6 = 126, C = 6 and all three letters have different digits.",
    },
    uk: {
      headings: ["Шукаємо можливі цифри сотень", "Стежимо за перенесенням", "Перевіряємо цифри"],
      finish: "При B = 1 з одиниць нічого не переносимо. Сотні й десятки в добутку утворюють число 1A, тобто 10 + A. Саме стільки дає 6 × A. Віднявши одне A, маємо 5 × A = 10, отже A = 2. Рівність 21 × 6 = 126 дає C = 6, і всі три цифри різні.",
    },
    ru: {
      headings: ["Ищем возможные цифры сотен", "Следим за переносом", "Проверяем цифры"],
      finish: "При B = 1 из единиц ничего не переносим. Сотни и десятки в произведении образуют число 1A, то есть 10 + A. Столько даёт 6 × A. Вычитаем одно A и получаем 5 × A = 10, значит A = 2. Равенство 21 × 6 = 126 даёт C = 6, и все три цифры разные.",
    },
  },
  M081: {
    en: {
      headings: ["Set two seedlings aside", "Count in steps of 84", "Put the two seedlings back"],
      finish: "The count in full groups must be at least 99. A count of 84 is too small, so the first that works is 2 × 84 = 168. Adding back the two seedlings gives 170. The previous possible total, 84 + 2 = 86, is below 100.",
    },
    uk: {
      headings: ["Відкладаємо два саджанці", "Рахуємо з кроком 84", "Повертаємо два саджанці"],
      finish: "У повних групах має бути щонайменше 99 саджанців. Числа 84 замало, тож перше придатне число — 2 × 84 = 168. Повертаємо два саджанці й отримуємо 170. Попередня можлива кількість, 84 + 2 = 86, менша за 100.",
    },
    ru: {
      headings: ["Откладываем два саженца", "Считаем с шагом 84", "Возвращаем два саженца"],
      finish: "В полных группах должно быть не меньше 99 саженцев. Числа 84 недостаточно, поэтому первое подходящее число — 2 × 84 = 168. Возвращаем два саженца и получаем 170. Предыдущее возможное число, 84 + 2 = 86, меньше 100.",
    },
  },
  M090: {
    en: {
      headings: ["Find the multiples of 5", "Count the extra division", "Count all the divisions"],
      finish: "The six numbers on the list each give one exact division by 5. The number 25 gives one more. That makes 6 + 1 = 7 exact divisions. After these, the result no longer divides evenly by 5.",
    },
    uk: {
      headings: ["Знаходимо числа, кратні 5", "Враховуємо додаткове ділення", "Рахуємо всі ділення"],
      finish: "Кожне із шести чисел у списку дає одне ділення на 5 націло. Число 25 дає ще одне. Разом 6 + 1 = 7 ділень націло. Після них отримане число вже не ділиться на 5 націло.",
    },
    ru: {
      headings: ["Находим числа, кратные 5", "Учитываем дополнительное деление", "Считаем все деления"],
      finish: "Каждое из шести чисел в списке даёт одно деление на 5 нацело. Число 25 даёт ещё одно. Всего 6 + 1 = 7 делений нацело. После них полученное число уже не делится на 5 нацело.",
    },
  },
};

export function libraryMethodReview(item: LibraryProblem, locale: Locale) {
  const method = methods[item.id]?.[locale];
  const plan = item.workedReasoning;
  if (!method || !plan) return;
  return [
    ...plan.steps.map(({ key, explanation }, index) => ({ key, title: method.headings[index], explanation })),
    { key: plan.final.key, title: method.headings[2], explanation: method.finish },
  ];
}

const copy = {
  en: { title: "Review the method", next: "Read the next step", close: "Close method review" },
  uk: { title: "Повторити спосіб розв’язання", next: "Прочитати наступний крок", close: "Закрити повторення" },
  ru: { title: "Повторить способ решения", next: "Прочитать следующий шаг", close: "Закрыть повторение" },
} satisfies Record<Locale, { title: string; next: string; close: string }>;

export const libraryMethodReviewWords = (locale: Locale) => copy[locale];
