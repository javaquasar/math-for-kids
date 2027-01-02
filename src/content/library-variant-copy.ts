import type { Locale } from "./publication";

const copy = {
  en: {
    open: "Try a related example",
    title: "Related examples",
    choose: "Choose an example",
    answersStay: ["Both answers stay", "if you switch examples or close this section."],
    answersClear: ["They go away", "if you leave the problem, reload the page, switch languages, or start this problem over."],
    number: (value: number) => `Example ${value}`,
    close: "Back to the original solution",
    clear: "Clear this answer",
    retry: "Try this example again",
    revealed: "Solution shown.",
  },
  uk: {
    open: "Спробуй схожий приклад",
    title: "Схожі приклади",
    choose: "Обери приклад",
    answersStay: ["Обидві відповіді залишаться,", "якщо обрати інший приклад або закрити розділ."],
    answersClear: ["Вони зітруться,", "якщо вийти із задачі, оновити сторінку, змінити мову або почати задачу заново."],
    number: (value: number) => `Приклад ${value}`,
    close: "Назад до розв’язку задачі",
    clear: "Очистити цю відповідь",
    retry: "Спробувати цей приклад ще раз",
    revealed: "Розв’язок відкрито.",
  },
  ru: {
    open: "Попробуй похожий пример",
    title: "Похожие примеры",
    choose: "Выбери пример",
    answersStay: ["Оба ответа останутся,", "если выбрать другой пример или закрыть раздел."],
    answersClear: ["Они сотрутся,", "если выйти из задачи, обновить страницу, сменить язык или начать задачу заново."],
    number: (value: number) => `Пример ${value}`,
    close: "Назад к решению задачи",
    clear: "Очистить этот ответ",
    retry: "Попробовать этот пример ещё раз",
    revealed: "Решение открыто.",
  },
} satisfies Record<Locale, {
  open: string; title: string; choose: string; number: (value: number) => string;
  answersStay: [lead: string, conditions: string]; answersClear: [lead: string, conditions: string];
  close: string; clear: string; retry: string; revealed: string;
}>;

export const libraryVariantWords = (locale: Locale) => copy[locale];
