import type { Locale } from "./publication";

export const coverTopics = {
  en: ["Sharing into equal groups", "Rectangles and multiplication", "Divisibility rules"],
  uk: ["Розподіл на рівні групи", "Прямокутники й множення", "Ознаки подільності"],
  ru: ["Распределение по равным группам", "Прямоугольники и умножение", "Признаки делимости"],
} as const satisfies Record<Locale, readonly string[]>;
