import type { Locale } from "./publication";

export type RecallWord = "C06" | "C11" | "C15";
type Phase = "question" | "figure" | "hint" | "solution";
type EditionWords = Readonly<Partial<Record<Phase, readonly RecallWord[]>>>;
type CaseWords = Readonly<Partial<Record<"all" | Locale, EditionWords>>>;

const remainder = ["C06"] as const;
const factor = ["C11"] as const;
const digitSum = ["C15"] as const;
const remainderAndDigitSum = ["C06", "C15"] as const;
const questionRemainder = { question: remainder };
const hintAndSolutionRemainder = { hint: remainder, solution: remainder };
const solutionFactor = { solution: factor };

// Reviewed learner-facing phases in the public library editions. Question copy can be
// reused as a preview only if that edition has no question cue. Figure words are in alt text.
const words: Readonly<Partial<Record<string, CaseWords>>> = {
  M004: { all: { solution: digitSum } },
  M020: { all: { hint: digitSum } },
  M021: { all: hintAndSolutionRemainder, en: { hint: remainderAndDigitSum } },
  M025: { all: { solution: digitSum } },
  M026: { all: { solution: digitSum } },
  M029: { en: { solution: digitSum } },
  M030: { all: hintAndSolutionRemainder },
  M036: { all: { hint: factor, solution: factor }, uk: questionRemainder, ru: questionRemainder },
  M039: { all: solutionFactor },
  M053: { all: { hint: digitSum, solution: remainderAndDigitSum } },
  M055: { ru: questionRemainder },
  M059: { all: { hint: digitSum, solution: digitSum }, uk: { solution: remainderAndDigitSum }, ru: { solution: remainderAndDigitSum } },
  M060: { all: { hint: digitSum } },
  M062: { all: { solution: remainder } },
  M064: { all: { figure: factor, hint: factor, solution: factor }, uk: questionRemainder, ru: questionRemainder },
  M067: { ru: questionRemainder },
  M072: { all: solutionFactor, uk: { hint: factor }, ru: { hint: factor } },
  M074: { all: hintAndSolutionRemainder },
  M075: { all: hintAndSolutionRemainder },
  M076: { all: { hint: remainder }, uk: { solution: remainder }, ru: { solution: remainder } },
  M077: { uk: { question: remainder, hint: remainder }, ru: { question: remainder, hint: remainder } },
  M078: { all: { question: remainder, solution: remainder } },
  M081: { all: solutionFactor },
  M088: { uk: questionRemainder, ru: questionRemainder },
  M090: { all: solutionFactor, uk: questionRemainder, ru: questionRemainder },
  M095: { all: hintAndSolutionRemainder, uk: questionRemainder, ru: questionRemainder },
  M099: { en: { solution: remainder }, ru: { hint: remainder } },
  M110: { all: { solution: digitSum } },
  M112: { all: { hint: digitSum, solution: digitSum } },
};

export function libraryRecallWords(id: string, locale: Locale, phase: Phase): readonly RecallWord[] {
  return words[id]?.[locale]?.[phase] ?? words[id]?.all?.[phase] ?? [];
}

const previews: Readonly<Partial<Record<string, Readonly<Partial<Record<Locale, string>>>>>> = {
  M036: {
    uk: "Знайди найбільший розмір групи, що підходить для будь-якої партії плиток.",
    ru: "Найди наибольший размер группы, который подойдёт для любой партии плиток.",
  },
  M055: { ru: "Найди число пакетиков, если семена разложили поровну." },
  M064: {
    uk: "Розклади 90 булочок порівну хоча б у два пакети. Скільки булочок може бути в одному пакеті? Порахуй усі числа, що підходять.",
    ru: "Разложи 90 булочек поровну хотя бы в два пакета. Сколько булочек может быть в одном пакете? Посчитай все подходящие числа.",
  },
  M067: { ru: "Проверь, можно ли тот же набор бусин разложить в лотки по 24." },
  M077: {
    uk: "Скільки плиток могло бути в машині? Полічи можливі варіанти.",
    ru: "Сколько плиток могло быть в машине? Посчитай, сколько есть вариантов.",
  },
  M078: {
    en: "A sorter puts numbered tickets into eight slots. When are three tickets sure to land in the same slot?",
    uk: "Сортувальник розкладає квитки з номерами у вісім комірок. Коли три квитки точно опиняться в одній комірці?",
    ru: "Сортировщик раскладывает билеты с номерами в восемь ячеек. Когда три билета точно окажутся в одной ячейке?",
  },
  M088: {
    uk: "З’ясуй, скільки ґудзиків треба додати, щоб заповнити лотки по 24.",
    ru: "Узнай, сколько пуговиц нужно добавить, чтобы заполнить лотки по 24.",
  },
  M090: {
    uk: "Перевір, скільки разів можна поділити добуток на 5 й отримати ціле число.",
    ru: "Проверь, сколько раз можно поделить произведение на 5 и получить целое число.",
  },
  M095: {
    uk: "Знайди найбільше число від 0 до 9, яке можна додати до суми трьох чисел, щоб результат ділився на 7.",
    ru: "Подбери наибольшую цифру, которую надо прибавить к сумме трёх чисел, чтобы она делилась на 7.",
  },
};

export function libraryQuestionPreview(id: string, locale: Locale, question: string) {
  if (!libraryRecallWords(id, locale, "question").length) return question;
  return previews[id]?.[locale];
}
