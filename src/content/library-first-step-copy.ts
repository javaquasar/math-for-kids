import type { Locale } from "./publication";

const words = {
  en: {
    title: "Choose a first step",
    group: "How will you start?",
    invite: "Think about why your first step might help. Explain it out loud or on paper.",
    own: "My own way",
    compare: "Compare how the steps help",
    hideComparison: "Hide the comparison",
    comparison: "How each step helps",
    answer: "Go to my answer",
    close: "Close choices",
  },
  uk: {
    title: "Обери перший крок",
    group: "З чого почнеш?",
    invite: "Подумай, чим допоможе перший крок. Поясни вголос або на папері.",
    own: "Мій спосіб",
    compare: "Порівняти, чим допомагають кроки",
    hideComparison: "Приховати порівняння",
    comparison: "Чим допомагає кожен крок",
    answer: "Перейти до моєї відповіді",
    close: "Закрити вибір",
  },
  ru: {
    title: "Выбери первый шаг",
    group: "С чего начнёшь?",
    invite: "Подумай, чем поможет первый шаг. Объясни вслух или на бумаге.",
    own: "Мой способ",
    compare: "Сравнить, чем полезны шаги",
    hideComparison: "Скрыть сравнение",
    comparison: "Чем помогает каждый шаг",
    answer: "Перейти к моему ответу",
    close: "Закрыть выбор",
  },
} satisfies Record<Locale, Record<string, string>>;

export const libraryFirstStepWords = (locale: Locale) => words[locale];
