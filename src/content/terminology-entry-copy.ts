import type { Locale } from "./publication";

export const terminologyEntryCopy = {
  en: {
    title: "Arithmetic words",
    intro: "Type the name of the number in the frame, or find a number by its name.",
  },
  uk: {
    title: "Слова в арифметиці",
    intro: "Впиши назву числа в рамці або знайди число за назвою.",
  },
  ru: {
    title: "Слова в арифметике",
    intro: "Впиши название числа в рамке или найди число по названию.",
  },
} satisfies Record<Locale, { title: string; intro: string }>;
