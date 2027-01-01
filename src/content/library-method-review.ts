import type { LibraryProblem } from "./library";
import type { Locale } from "./publication";

type Method = { headings: readonly [string, string, string]; finish: string };

const methods: Readonly<Partial<Record<string, Record<Locale, Method>>>> = {
  M022: {
    en: {
      headings: ["Count all the ends", "Pair the odd counts", "Reach the minimum"],
      finish: "The count of markers with even counts must be odd and at least two, so it cannot be less than three. Make three separate chains with three markers in each. Only the middle marker in each chain touches two paths. This gives three even counts, and every marker touches a path.",
    },
    uk: {
      headings: ["Рахуємо всі кінці", "Об’єднуємо непарні числа в пари", "Досягаємо найменшої кількості"],
      finish: "Позначок із парною кількістю стежок має бути непарне число і щонайменше дві. Тому їх не може бути менше ніж три. Зробімо три окремі ланцюжки по три позначки. У кожному ланцюжку тільки середня позначка має дві стежки. Таких позначок три, і біля кожної позначки є стежка.",
    },
    ru: {
      headings: ["Считаем все концы", "Собираем нечётные числа в пары", "Достигаем наименьшего количества"],
      finish: "Число отметок с чётным числом тропинок должно быть нечётным и не меньше двух. Значит, таких отметок не может быть меньше трёх. Сделаем три отдельные цепочки по три отметки. В каждой цепочке только у средней отметки две тропинки. Таких отметок три, и у каждой отметки есть тропинка.",
    },
  },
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
  M075: {
    en: {
      headings: ["Sort the stops", "Subtract the two numbers", "Finish the argument for any ticket"],
      finish: "Subtracting leaves a difference of whole groups of 6. The numbers are different and the smaller is taken from the larger, so the difference is a positive multiple of 6. The argument works for any ticket because its seven stops always put two numbers in the same group.",
    },
    uk: {
      headings: ["Групуємо номери зупинок", "Віднімаємо два числа", "Завершуємо міркування для будь-якого квитка"],
      finish: "Після віднімання лишаються тільки повні групи по 6. Номери різні, і ми віднімаємо менший від більшого, тож різниця додатна й кратна 6. Міркування підходить до будь-якого квитка, бо серед семи зупинок дві завжди потрапляють до однієї групи.",
    },
    ru: {
      headings: ["Группируем номера остановок", "Разность чисел", "Завершаем рассуждение для любого билета"],
      finish: "После вычитания остаются только полные группы по 6. Номера разные, и мы вычитаем меньший из большего, поэтому разность положительна и кратна 6. Рассуждение подходит для любого билета, потому что среди семи остановок две всегда попадают в одну группу.",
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
  M118: {
    en: {
      headings: ["Separate trials from all possible pairs", "List each pair once", "Work out the exact percent"],
      finish: "The first tile in the list can pair with five later tiles, then there are four, three, two and one. That gives 15 pairs. A win needs a tile from each row and different columns, so each of the three tiles in the first row has two winning partners. Six of the 15 pairs win, so the exact chance is 6 ÷ 15 = 40%.",
    },
    uk: {
      headings: ["Розрізняємо спроби й усі можливі пари", "Записуємо кожну пару один раз", "Обчислюємо точний відсоток"],
      finish: "Першу плитку можна поєднати з п’ятьма наступними, далі маємо чотири, три, дві й одну пару. Разом 15 пар. Для виграшу потрібні плитки з різних рядків і різних стовпчиків, тож у кожної з трьох плиток першого рядка є дві виграшні пари. Виграшних пар 6 із 15, тому точна ймовірність дорівнює 6 ÷ 15 = 40%.",
    },
    ru: {
      headings: ["Различаем опыты и все возможные пары", "Записываем каждую пару один раз", "Вычисляем точный процент"],
      finish: "Первую плитку можно соединить с пятью следующими, затем получаются четыре, три, две и одна пара. Всего 15 пар. Для выигрыша нужны плитки из разных рядов и разных столбцов, поэтому у каждой из трёх плиток первого ряда есть две выигрышные пары. Выигрышных пар 6 из 15, поэтому точная вероятность равна 6 ÷ 15 = 40%.",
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
