import type { Locale } from "./publication";

type RestartWords = {
  edit: string;
  clear: string;
  confirm: string;
  title: string;
  description: (modeName: string) => string;
};

const words = {
  en: {
    keep: "Keep my work",
    pairs: {
      edit: "Continue my list", clear: "Clear this list", confirm: "Clear list", title: "Clear this list?",
      description: mode => `Your list and choices for “${mode}” will be cleared.`,
    },
    logic: {
      edit: "Edit my marks", clear: "Clear this grid", confirm: "Clear grid", title: "Clear this grid?",
      description: () => "All your marks in this grid will be cleared.",
    },
    geometry: {
      edit: "Continue building", clear: "Start this puzzle over", confirm: "Start over", title: "Start this puzzle over?",
      description: () => "Your marks, cut and placements will be cleared.",
    },
  },
  uk: {
    keep: "Залишити як є",
    pairs: {
      edit: "Продовжити список", clear: "Очистити цей список", confirm: "Очистити список", title: "Очистити цей список?",
      description: mode => `Буде очищено список і вибір у режимі «${mode}».`,
    },
    logic: {
      edit: "Змінити мої позначки", clear: "Очистити цю таблицю", confirm: "Очистити таблицю", title: "Очистити цю таблицю?",
      description: () => "Усі позначки в цій таблиці буде стерто.",
    },
    geometry: {
      edit: "Продовжити побудову", clear: "Почати цю головоломку заново",
      confirm: "Почати заново", title: "Почати цю головоломку заново?",
      description: () => "Позначки, розріз і розміщення деталей буде скинуто.",
    },
  },
  ru: {
    keep: "Оставить как есть",
    pairs: {
      edit: "Продолжить список", clear: "Очистить этот список", confirm: "Очистить список", title: "Очистить этот список?",
      description: mode => `Список и выбор в режиме «${mode}» будут очищены.`,
    },
    logic: {
      edit: "Изменить мои отметки", clear: "Очистить эту таблицу", confirm: "Очистить таблицу", title: "Очистить эту таблицу?",
      description: () => "Все отметки в этой таблице будут стёрты.",
    },
    geometry: {
      edit: "Продолжить построение", clear: "Начать эту головоломку заново",
      confirm: "Начать заново", title: "Начать эту головоломку заново?",
      description: () => "Отметки, разрез и расположение деталей будут сброшены.",
    },
  },
} satisfies Record<Locale, { keep: string } & Record<"pairs" | "logic" | "geometry", RestartWords>>;

export const puzzleResponseWords = (locale: Locale) => words[locale];
