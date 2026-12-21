import type { Locale } from "./publication";

import { generateExercise } from "./divisibility";

export const pathDivisors = [3] as const;
export const pathExercise = () => generateExercise(pathDivisors, "all", 0, 1, 1, 3);
export const tileLayouts = [
  { columns: 4, total: 12, equation: "3 × 4 = 12" },
  { columns: 6, total: 12, equation: "2 × 6 = 12" },
] as const;
export const beadTrays = { count: 4, each: 5 } as const;

const editions = { en: 0, uk: 1, ru: 2 };
const words = {
  digits: ["The test for 3", "Ознака подільності на 3", "Признак делимости на 3"],
  arrays: ["Two conditions", "Дві умови", "Два условия"],
  sharing: ["Making full groups", "Складаємо повні групи", "Собираем полные группы"],
  resume: ["Continue", "Продовжити", "Продолжить"],
  open: ["Open workbook", "Відкрити тренажер", "Открыть тренажёр"],
  routes: ["Try a short path", "Спробуй короткий маршрут", "Попробуй короткий маршрут"],
  intro: ["Explore", "Досліди", "Исследуй"],
  practice: ["Find the digits", "Знайди цифри", "Найди цифры"],
  mixed: ["Pick the tests", "Вибери ознаки", "Выбери признаки"],
  combine: ["Compare", "Порівняй", "Сравни"],
  build: ["Build a number", "Склади число", "Составь число"],
  groups: ["Make groups", "Склади групи", "Составь группы"],
  stories: ["Compare stories", "Порівняй задачі", "Сравни задачи"],
  transfer: ["New situation", "Нова ситуація", "Новая ситуация"],
  next: ["Next step", "Далі", "Дальше"],
  why: ["See why", "Чому так?", "Почему так?"],
  tiles: ["Can 12 tiles fit both ways?", "Чи можна розкласти 12 плиток обома способами?", "Можно ли разложить 12 плиток обоими способами?"],
  tilesAsk: [
    "12 divides evenly by 3 and 4. What about 4 and 6? Do we need 4 × 6 = 24 tiles?",
    "12 ділиться на 3 і на 4. А на 4 і на 6? Чи потрібно для цього 4 × 6 = 24 плитки?",
    "12 делится на 3 и на 4. А на 4 и на 6? Для этого нужно 4 × 6 = 24 плитки?",
  ],
  tilesWhy: [
    "Only 1 divides both 3 and 4. Their first common total is 3 × 4 = 12. But 4 = 2 × 2 and 6 = 2 × 3 share a 2. Use it once: 2 × 2 × 3 = 12. All 12 tiles fit in rows of 4 or 6.",
    "Лише 1 ділить і 3, і 4. Найменша спільна кількість — 3 × 4 = 12. А в записах 4 = 2 × 2 і 6 = 2 × 3 є спільна двійка. Візьми її один раз: 2 × 2 × 3 = 12. Усі 12 плиток можна викласти рядами по 4 або по 6.",
    "Только 1 делит и 3, и 4. Первое общее количество — 3 × 4 = 12. А в записях 4 = 2 × 2 и 6 = 2 × 3 есть общая двойка. Возьми её один раз: 2 × 2 × 3 = 12. Все 12 плиток можно разложить рядами по 4 или по 6.",
  ],
  beads: ["Four trays with five beads each", "Чотири таці, по п’ять намистин на кожній", "Четыре подноса, на каждом по пять бусин"],
  trays: ["What does the answer count?", "Що показує відповідь?", "Что показывает ответ?"],
  traysAsk: [
    "Share 20 beads equally among 4 trays. How many beads go on each? Now put 5 beads on each tray. How many trays do you need?",
    "Розклади 20 намистин порівну на 4 таці. Скільки намистин на кожній? А якщо класти по 5 намистин, скільки потрібно таць?",
    "Разложи 20 бусин поровну на 4 подноса. Сколько бусин на каждом? А если класть по 5 бусин, сколько понадобится подносов?",
  ],
  traysWhy: [
    "20 ÷ 4 = 5 beads on each tray. 20 ÷ 5 = 4 trays. The picture stays the same. The question tells you what to count.",
    "20 ÷ 4 = 5 намистин на кожній таці. 20 ÷ 5 = 4 таці. Малюнок той самий. Запитання підкаже, що рахувати.",
    "20 ÷ 4 = 5 бусин на каждом подносе. 20 ÷ 5 = 4 подноса. Рисунок тот же. Вопрос подскажет, что считать.",
  ],
};
export const pathWording = (locale: Locale) => (key: keyof typeof words) => words[key][editions[locale]];
