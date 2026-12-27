import type { Locale } from "./publication";

const workedReasoningCopy = {
  en: {
    title: "Step-by-step reasoning",
    invite: "Think about each question or try it on paper before opening the explanation.",
    predict: (step: number) => `Try step ${step}`,
    explained: (step: number) => `Step ${step} explained`,
    next: "Explain this step",
    finish: "Finish the walkthrough and show the solution",
    back: "Back to the problem",
    restart: "Start the walkthrough over",
    close: "Close walkthrough",
  },
  uk: {
    title: "Розбір крок за кроком",
    invite: "Спочатку поміркуй над запитанням або спробуй на папері. Потім відкрий пояснення.",
    predict: (step: number) => `Спробуй крок ${step}`,
    explained: (step: number) => `Пояснення кроку ${step}`,
    next: "Пояснити цей крок",
    finish: "Завершити розбір і показати розв’язок",
    back: "Повернутися до умови",
    restart: "Почати розбір заново",
    close: "Закрити розбір",
  },
  ru: {
    title: "Пошаговый разбор",
    invite: "Обдумай вопрос или попробуй на бумаге. Затем открой объяснение.",
    predict: (step: number) => `Попробуй шаг ${step}`,
    explained: (step: number) => `Объяснение шага ${step}`,
    next: "Объяснить этот шаг",
    finish: "Завершить разбор и показать решение",
    back: "Вернуться к условию",
    restart: "Начать разбор заново",
    close: "Закрыть разбор",
  },
} satisfies Record<Locale, {
  title: string;
  invite: string;
  predict: (step: number) => string;
  explained: (step: number) => string;
  next: string;
  finish: string;
  back: string;
  restart: string;
  close: string;
}>;

export const libraryWorkedReasoningWords = (locale: Locale) => workedReasoningCopy[locale];
