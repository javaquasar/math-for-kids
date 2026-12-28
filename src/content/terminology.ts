import { operationsGuideCopy } from "./operations-guide";
import type { Locale } from "./publication";
import type { RoleSlot } from "../math/operations-guide";
import type { TerminologyFamily } from "../math/terminology";

// The first rounds include pairs that swap two roles while keeping the same numbers.
// Eleven rows let every role and mode see every row across its round cycle.
export const terminologyOperands = {
  addition: [[13, 4], [11, 7], [7, 11], [14, 8], [4, 13], [9, 20], [6, 12], [8, 14], [15, 3], [5, 16], [12, 6]],
  subtraction: [[19, 13], [24, 9], [17, 12], [19, 6], [24, 15], [17, 5], [31, 8], [30, 19], [30, 11], [31, 23], [22, 9]],
  multiplication: [[6, 11], [12, 4], [5, 12], [14, 3], [2, 13], [4, 12], [11, 6], [3, 12], [3, 11], [3, 14], [13, 2]],
  "exact-division": [[28, 4], [36, 9], [45, 9], [36, 4], [28, 7], [32, 4], [32, 8], [45, 5], [50, 5], [50, 10], [48, 8]],
  "division-with-remainder": [[58, 8], [43, 8], [29, 8], [23, 9], [38, 7], [43, 5], [58, 7], [49, 8], [49, 6], [38, 5], [23, 10]],
} as const satisfies Record<TerminologyFamily, readonly (readonly [number, number])[]>;

type OrdinaryFamily = Exclude<TerminologyFamily, "exact-division" | "division-with-remainder">;
type Description = Record<OrdinaryFamily, Record<Exclude<RoleSlot, "remainder">, string>>
  & { division: Record<RoleSlot, string> };

const descriptions = {
  en: {
    addition: {
      first: "This counts the group you start with.",
      second: "This counts the group you put together with the first group.",
      result: "This counts everything in the two groups together.",
    },
    subtraction: {
      first: "This counts what you had before taking anything away.",
      second: "This counts what you take away.",
      result: "This counts what you still have after taking some away.",
    },
    multiplication: {
      first: "Imagine making equal rows. This tells you how many rows to make.",
      second: "Imagine making equal rows. This tells you how many objects go in one row.",
      result: "Imagine making equal rows. This counts all the objects in the rows together.",
    },
    division: {
      first: "This counts everything you have to share.",
      second: "This tells you how many equal groups to make.",
      result: "Imagine putting one object in each group at a time. This counts how many full rounds you can make.",
      remainder: "This counts what stays outside the groups.",
    },
  },
  uk: {
    addition: {
      first: "Стільки предметів у групі, з якої починаємо.",
      second: "Стільки предметів у групі, яку приєднуємо до першої.",
      result: "Стільки предметів у двох групах разом.",
    },
    subtraction: {
      first: "Стільки предметів було спочатку, коли ще нічого не забрали.",
      second: "Стільки предметів забираємо.",
      result: "Стільки предметів лишається після того, як забрали частину.",
    },
    multiplication: {
      first: "Уяви однакові ряди. Це число показує, скільки рядів викласти.",
      second: "Уяви однакові ряди. Це число показує, скільки предметів покласти в один ряд.",
      result: "Уяви однакові ряди. Це число показує, скільки предметів у всіх рядах разом.",
    },
    division: {
      first: "Стільки предметів треба розкласти порівну.",
      second: "Це число показує, скільки рівних груп треба зробити.",
      result: "Уяви, що розкладаєш предмети по одному в кожну групу. Це число показує, скільки повних кіл вийде.",
      remainder: "Стільки предметів лишається поза групами.",
    },
  },
  ru: {
    addition: {
      first: "Столько предметов в группе, с которой начинаем.",
      second: "Столько предметов в группе, которую присоединяем к первой.",
      result: "Столько предметов в двух группах вместе.",
    },
    subtraction: {
      first: "Столько предметов было сначала, когда ещё ничего не убрали.",
      second: "Столько предметов убираем.",
      result: "Столько предметов остаётся после того, как убрали часть.",
    },
    multiplication: {
      first: "Представь одинаковые ряды. Это число показывает, сколько рядов выложить.",
      second: "Представь одинаковые ряды. Это число показывает, сколько предметов положить в один ряд.",
      result: "Представь одинаковые ряды. Это число показывает, сколько предметов во всех рядах вместе.",
    },
    division: {
      first: "Столько предметов надо разложить поровну.",
      second: "Это число показывает, сколько равных групп надо сделать.",
      result: "Представь, что раскладываешь предметы по одному в каждую группу. Это число показывает, сколько полных кругов получится.",
      remainder: "Столько предметов остаётся вне групп.",
    },
  },
} satisfies Record<Locale, Description>;

const mixedLabels: Record<Locale, string> = { en: "Mixed arithmetic operations", uk: "Різні арифметичні дії", ru: "Разные арифметические действия" };

export function terminologyScopeLabel(scope: "mixed" | keyof typeof operationsGuideCopy["en"]["operations"], locale: Locale) {
  return scope === "mixed" ? mixedLabels[locale] : operationsGuideCopy[locale].operations[scope];
}

export type ProtectedTerminology = "C06" | "C11";

const formedAnswers = {
  en: { addend: "addend", factor: "factor", wholeQuotient: ["whole quotient", "integer quotient"] },
  uk: { addend: "доданок", factor: "множник", wholeQuotient: [] },
  ru: { addend: "слагаемое", factor: "множитель", wholeQuotient: [] },
} satisfies Record<Locale, { addend: string; factor: string; wholeQuotient: readonly string[] }>;

export function terminologyTerm(family: TerminologyFamily, slot: RoleSlot, locale: Locale) {
  const guide = operationsGuideCopy[locale];
  const forms = formedAnswers[locale];
  const protectedWords: ProtectedTerminology[] = [];
  if (family === "exact-division" || family === "division-with-remainder") {
    const wholeQuotient = family === "division-with-remainder" && slot === "result";
    if (slot === "remainder") protectedWords.push("C06");
    return {
      term: wholeQuotient ? guide.division.inexactQuotient : guide.division.terms[slot].label,
      description: descriptions[locale].division[slot],
      aliases: wholeQuotient ? [guide.division.terms.result.label, ...forms.wholeQuotient] : [],
      protectedWords,
    };
  }
  if (slot === "remainder") throw new Error("This practice family has no remainder");
  const aliases = [];
  if (slot !== "result") {
    if (family === "addition") aliases.push(forms.addend);
    if (family === "multiplication") {
      aliases.push(forms.factor);
      protectedWords.push("C11");
    }
  }
  return {
    term: guide[family].terms[slot].label,
    description: descriptions[locale][family][slot],
    aliases,
    protectedWords,
  };
}

export const terminologyDivisionReading: Record<Locale, string> = {
  en: "After the arrow, read how many go in each group and then how many stay outside.",
  uk: "Після стрілки спочатку вказано, скільки припадає на кожну групу, а потім — скільки лишається поза групами.",
  ru: "После стрелки сначала указано, сколько достаётся каждой группе, а затем — сколько остаётся вне групп.",
};
