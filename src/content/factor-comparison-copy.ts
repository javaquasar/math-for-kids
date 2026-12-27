import type { Locale } from "./publication";
import type { compareFactors } from "../math/factor-comparison";

type Result = ReturnType<typeof compareFactors>;

export const factorComparisonCopy = {
  en: {
    title: "Factor and multiple",
    open: "Compare equal rows",
    close: "Close equal rows",
    total: "Tiles in all",
    width: "Tiles per row",
    fullRows: "Full rows",
    outside: "Outside the rows",
    diagram: ({ total, fullRows, width, loose }: Result) =>
      `Tiles in all: ${total}. Full rows: ${fullRows}. Tiles per row: ${width}. Outside the rows: ${loose}.`,
    fit: ({ isFactor }: Result) => isFactor
      ? "Every tile fits in a full row." : "One tile is outside the rows. It cannot fill a new row.",
    factor: ({ width, total, isFactor }: Result) => isFactor
      ? `${width} is a factor of ${total}.` : `${width} is not a factor of ${total}.`,
    multiple: ({ width, total, isMultiple }: Result) => isMultiple
      ? `${total} is a multiple of ${width}.` : `${total} is not a multiple of ${width}.`,
    pairing: ({ total, even }: Result) => even
      ? `${total} is even. Every tile has a partner.` : `${total} is odd. One tile has no partner.`,
    compare: (total: number) => `Arrange ${total} tiles in rows of 2. Do you think a tile will be left out if you make rows of 3? Check your prediction.`,
  },
  uk: {
    title: "Множник і кратне",
    open: "Порівняй однакові ряди",
    close: "Закрити порівняння рядів",
    total: "Плиток усього",
    width: "Плиток у ряду",
    fullRows: "Повних рядів",
    outside: "Поза рядами",
    diagram: ({ total, fullRows, width, loose }: Result) =>
      `Плиток усього: ${total}. Повних рядів: ${fullRows}. Плиток у ряду: ${width}. Поза рядами: ${loose}.`,
    fit: ({ isFactor }: Result) => isFactor
      ? "Усі плитки вмістилися в повні ряди." : "Одна плитка поза рядами. З неї не вийде скласти повний ряд.",
    factor: ({ width, total, isFactor }: Result) => isFactor
      ? `${width} — множник числа ${total}.` : `${width} не є множником числа ${total}.`,
    multiple: ({ width, total, isMultiple }: Result) => isMultiple
      ? `${total} кратне ${width}.` : `${total} не кратне ${width}.`,
    pairing: ({ total, even }: Result) => even
      ? `${total} — парне число. Кожна плитка має пару.`
      : `${total} — непарне число. Одна плитка не має пари.`,
    compare: (total: number) => `Розклади ${total} плиток у ряди по 2. Як гадаєш, чи буде зайва плитка, якщо розкласти їх по 3? Перевір.`,
  },
  ru: {
    title: "Множитель и кратное",
    open: "Сравни одинаковые ряды",
    close: "Закрыть сравнение рядов",
    total: "Плиток всего",
    width: "Плиток в ряду",
    fullRows: "Полных рядов",
    outside: "Вне рядов",
    diagram: ({ total, fullRows, width, loose }: Result) =>
      `Плиток всего: ${total}. Полных рядов: ${fullRows}. Плиток в ряду: ${width}. Вне рядов: ${loose}.`,
    fit: ({ isFactor }: Result) => isFactor
      ? "Все плитки поместились в полные ряды." : "Одна плитка вне рядов. Из неё не получится собрать полный ряд.",
    factor: ({ width, total, isFactor }: Result) => isFactor
      ? `${width} — множитель числа ${total}.` : `${width} не является множителем числа ${total}.`,
    multiple: ({ width, total, isMultiple }: Result) => isMultiple
      ? `${total} кратно ${width}.` : `${total} не кратно ${width}.`,
    pairing: ({ total, even }: Result) => even
      ? `${total} — чётное число. У каждой плитки есть пара.`
      : `${total} — нечётное число. Одна плитка осталась без пары.`,
    compare: (total: number) => `Разложи ${total} плиток в ряды по 2. Как думаешь, останется ли лишняя плитка, если разложить их по 3? Проверь.`,
  },
} satisfies Record<Locale, {
  title: string;
  open: string;
  close: string;
  total: string;
  width: string;
  fullRows: string;
  outside: string;
  diagram: (result: Result) => string;
  fit: (result: Result) => string;
  factor: (result: Result) => string;
  multiple: (result: Result) => string;
  pairing: (result: Result) => string;
  compare: (total: number) => string;
}>;
