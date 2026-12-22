import type { Locale } from "./publication";

const copy = {
  en: {
    title: "Math puzzles",
    intro: "Build, test and explain your solutions at your own pace.",
    topics: "Puzzle topics",
    combinations: "Combinations",
    "logic-grid": "Logic grids",
    back: "Back to Practice",
    loading: "Opening math puzzles…",
    loadError: "The math puzzles didn’t load.",
    retry: "Try loading again",
    checking: "Checking the connection…",
    offline: "Check your connection and try again.",
    waitForSave: "Wait for your work to finish saving, then try again.",
  },
  uk: {
    title: "Математичні головоломки",
    intro: "Складай, перевіряй і пояснюй свої розв’язки у власному темпі.",
    topics: "Теми головоломок",
    combinations: "Комбінування",
    "logic-grid": "Логічні таблиці",
    back: "Назад до практики",
    loading: "Відкриваємо математичні головоломки…",
    loadError: "Не вдалося завантажити математичні головоломки.",
    retry: "Спробувати завантажити ще раз",
    checking: "Перевіряємо з’єднання…",
    offline: "Перевір з’єднання та спробуй ще раз.",
    waitForSave: "Зачекай, доки робота збережеться, і спробуй ще раз.",
  },
  ru: {
    title: "Математические головоломки",
    intro: "Составляй, проверяй и объясняй решения в своём темпе.",
    topics: "Темы головоломок",
    combinations: "Комбинирование",
    "logic-grid": "Логические таблицы",
    back: "Назад к практике",
    loading: "Открываем математические головоломки…",
    loadError: "Не удалось загрузить математические головоломки.",
    retry: "Попробовать загрузить ещё раз",
    checking: "Проверяем соединение…",
    offline: "Проверь соединение и попробуй ещё раз.",
    waitForSave: "Подожди, пока работа сохранится, и попробуй ещё раз.",
  },
} satisfies Record<Locale, Record<string, string>>;

export const puzzlesWords = (locale: Locale) => copy[locale];
