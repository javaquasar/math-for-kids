import type { Locale } from "./publication";

type LibraryJumpsCopy = {
  open: string;
  close: string;
  guide: string;
  table: string;
  stops: string;
  length: string;
  count: string;
  add: (length: number) => string;
  remove: (length: number) => string;
  chosen: (count: number, limit: number) => string;
  distance: (distance: number) => string;
  target: (target: number) => string;
  relation: Record<"below" | "at" | "above", string>;
  undo: string;
  reset: string;
};

const copy: Record<Locale, LibraryJumpsCopy> = {
  en: {
    open: "Try jumps",
    close: "Hide jump model",
    guide: "Try different jump counts. The longer jumps come first on the line.",
    table: "Length and count",
    stops: "Stops",
    length: "Length",
    count: "Count",
    add: length => "Add a jump of length " + length,
    remove: length => "Remove a jump of length " + length,
    chosen: (count, limit) => count + " out of " + limit,
    distance: distance => "Distance " + distance,
    target: target => "Target " + target,
    relation: { below: "Short of the target.", at: "At the target.", above: "Past the target." },
    undo: "Undo",
    reset: "Reset jumps",
  },
  uk: {
    open: "Спробувати стрибки",
    close: "Сховати модель стрибків",
    guide: "Змінюй кількість стрибків. На шкалі довші стрибки показані першими.",
    table: "Довжина й кількість",
    stops: "Зупинки",
    length: "Довжина",
    count: "Кількість",
    add: length => "Додати стрибок довжиною " + length,
    remove: length => "Прибрати стрибок довжиною " + length,
    chosen: (count, limit) => count + " з " + limit,
    distance: distance => "Відстань " + distance,
    target: target => "Ціль " + target,
    relation: { below: "До цілі ще є відстань.", at: "Точно в цілі.", above: "Далі за ціль." },
    undo: "Скасувати дію",
    reset: "Скинути стрибки",
  },
  ru: {
    open: "Попробовать прыжки",
    close: "Скрыть модель прыжков",
    guide: "Меняй число прыжков. На шкале длинные прыжки показаны первыми.",
    table: "Длина и число прыжков",
    stops: "Остановки",
    length: "Длина",
    count: "Число прыжков",
    add: length => "Добавить прыжок длиной " + length,
    remove: length => "Убрать прыжок длиной " + length,
    chosen: (count, limit) => count + " из " + limit,
    distance: distance => "Пройдено " + distance,
    target: target => "Цель " + target,
    relation: { below: "До цели ещё есть расстояние.", at: "Точно в цели.", above: "Дальше цели." },
    undo: "Отменить действие",
    reset: "Сбросить прыжки",
  },
};

export function libraryJumpsWords(locale: Locale) {
  return copy[locale];
}
