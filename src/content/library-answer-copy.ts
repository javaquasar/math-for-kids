import type { Locale } from "./publication";

const copy = {
  en: {
    rejected: "Your last change couldn’t be saved.",
    saved: "Saved answer",
    unsaved: "Your unsaved answer",
    empty: "Empty",
    invalid: "Not a whole number",
    changed: "The saved work on this answer changed in another tab.",
    keep: "Keep the saved answer",
    reapply: "Use my unsaved answer",
    enter: "Type a new answer",
  },
  uk: {
    rejected: "Останню зміну не вдалося зберегти.",
    saved: "Збережена відповідь",
    unsaved: "Твоя незбережена відповідь",
    empty: "Порожньо",
    invalid: "Не ціле число",
    changed: "Робота над цією відповіддю змінилася в іншій вкладці.",
    keep: "Залишити збережену відповідь",
    reapply: "Використати мою незбережену відповідь",
    enter: "Ввести нову відповідь",
  },
  ru: {
    rejected: "Последнее изменение не удалось сохранить.",
    saved: "Сохранённый ответ",
    unsaved: "Твой несохранённый ответ",
    empty: "Пусто",
    invalid: "Не целое число",
    changed: "Работа над этим ответом изменилась в другой вкладке.",
    keep: "Оставить сохранённый ответ",
    reapply: "Использовать мой несохранённый ответ",
    enter: "Ввести новый ответ",
  },
} satisfies Record<Locale, Record<string, string>>;

export const libraryAnswerWords = (locale: Locale) => copy[locale];
