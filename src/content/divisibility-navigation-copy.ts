import type { Locale } from "./publication";

const editions = { en: 0, uk: 1, ru: 2 };

export const navigationLabels = {
  title: ["Divisibility tests", "Ознаки подільності", "Признаки делимости"],
  intro: ["Pick a rule, fill the gaps or try several divisors together.", "Обери правило, заповни пропуски або спробуй кілька дільників разом.", "Выбери правило, заполни пропуски или попробуй несколько делителей сразу."],
  stories: ["Story problems", "Сюжетні задачі", "Сюжетные задачи"],
  solutions: ["All solutions", "Усі розв’язки", "Все решения"],
  groups: ["Full groups", "Повні групи", "Полные группы"],
  mixed: ["Mixed divisibility tests", "Різні ознаки подільності", "Разные признаки делимости"],
  reason: ["Reasoning", "Міркуй", "Рассуждай"],
  practice: ["Practice", "Тренування", "Тренировка"],
  combine: ["Combine tests", "Поєднай ознаки", "Объедини признаки"],
  build: ["Build a number", "Склади число", "Составь число"],
  menu: ["Menu", "Меню", "Меню"],
  jump: ["To the task", "До завдання", "К заданию"],
  digits: ["The test for 3", "Ознака подільності на 3", "Признак делимости на 3"],
  arrays: ["Two conditions", "Дві умови", "Два условия"],
  sharing: ["Making full groups", "Складаємо повні групи", "Собираем полные группы"],
  resume: ["Continue", "Продовжити", "Продолжить"],
  open: ["Open workbook", "Відкрити тренажер", "Открыть тренажёр"],
  routes: ["Try a short path", "Спробуй короткий маршрут", "Попробуй короткий маршрут"],
  label: ["Extra practice", "Ще приклад", "Ещё пример"],
  loading: ["Opening the trainer…", "Відкриваємо тренажер…", "Открываем тренажёр…"],
  loadError: ["The trainer couldn’t open. Try again or go back.", "Не вдалося відкрити тренажер. Спробуй ще раз або повернися назад.", "Не удалось открыть тренажёр. Попробуй ещё раз или вернись назад."],
  retry: ["Try again", "Спробувати ще раз", "Попробовать ещё раз"],
  checking: ["Checking the connection…", "Перевіряємо з’єднання…", "Проверяем соединение…"],
  offline: ["The site is not reachable yet. Try again when you’re connected.", "Сайт поки недоступний. Спробуй ще раз, коли відновиться з’єднання.", "Сайт пока недоступен. Попробуй ещё раз, когда соединение восстановится."],
  waitForSave: ["Wait for your work to finish saving, then try again.", "Дочекайся завершення збереження, а тоді спробуй ще раз.", "Дождись завершения сохранения и попробуй ещё раз."],
} as const satisfies Record<string, readonly [string, string, string]>;

export const trainerWords = (locale: Locale) => (key: keyof typeof navigationLabels) => navigationLabels[key][editions[locale]];
