import type { Operation } from "../math/workshop-operations";
import type { Locale } from "./publication";

type Common = { id: string; operation: Operation; left: number; size: number };
export type PredictionCase = Common & { kind: "predict"; right: number };
export type MissingOperationCase = Common & { kind: "missing"; target: number };
type OperationsCase = PredictionCase | MissingOperationCase;

export const operationsCases: readonly [OperationsCase, ...OperationsCase[]] = [
  { id: "operations-1", kind: "predict", operation: "sum", left: 10, right: 14, size: 6 },
  { id: "operations-2", kind: "predict", operation: "product", left: 10, right: 14, size: 6 },
  { id: "operations-3", kind: "missing", operation: "product", left: 2, size: 6, target: 2 },
  { id: "operations-4", kind: "missing", operation: "product", left: 2, size: 6, target: 3 },
  { id: "operations-5", kind: "missing", operation: "sum", left: 4, size: 6, target: 4 },
];

const words = {
  en: {
    question: (a: number, b: number, size: number, symbol: string) =>
      `How many stay outside when ${a} ${symbol} ${b} is split into groups of ${size}?`,
    start: {
      sum: "Add the two counts outside the trays first. Then pack those counters into trays of the same size.",
      product: "Multiply the two counts outside the trays first. Then pack those counters into trays of the same size.",
    },
    pile: (total: number) => `Counters in this pile: ${total}`,
    intermediateLabel: "Count before packing again",
    outsideLabel: "Count outside after packing again",
    missingQuestion: (left: number, size: number, target: number, symbol: string) =>
      `What can replace □ so that ${left} ${symbol} □ leaves ${target} outside in groups of ${size}?`,
    range: (first: number, last: number) => `Choose every whole number from ${first} through ${last} that works.`,
    choices: "Numbers for the box",
    none: "No numbers work",
    blank: "Fill in this box. Use 0 if there are none.",
    choose: "Choose at least one number or choose “No numbers work”.",
    format: "Enter a whole number using digits.",
    intermediate: "Use only the two counts outside the trays for the first calculation.",
    canGroup: "You can still fill another tray. How many counters will stay outside then?",
    outside: "Check what stays outside when you pack the count in the first box.",
    conflicting: "Choose numbers or mark that none work.",
    duplicate: "Choose each number once.",
    extra: "Check the numbers below. They leave the wrong count outside.",
    missing: "Keep looking. You have missed at least one number that works.",
    noneWrong: "At least one number works. Try the choices in order.",
    right: "Your answer works.",
    complete: "You found every number that works.",
    completeNone: "Correct. No choice gives that count outside.",
    hint: "Whole trays stay whole. Start by counting only the counters outside each set of trays.",
    missingHint: "Try each choice in order, starting at 0. For each result, count what stays outside.",
    worked: "How the counts fit",
    reasoning: {
      sum: "Adding full trays gives only full trays. Put the counters from outside together and pack them again.",
      product: "Each part of the multiplication that uses a full tray makes full trays. Only the product of the two loose counts needs packing again.",
    },
    wholeWork: "Check with the original counts.",
    tryAll: "Try each number in order. Keep the ones that leave the requested count outside.",
    solution: "Numbers that work",
    fits: "Works",
    fails: "Does not work",
  },
  uk: {
    question: (a: number, b: number, size: number, symbol: string) =>
      `Скільки фішок лишиться поза лотками, якщо розкласти ${a} ${symbol} ${b} фішок по ${size} у кожен?`,
    start: {
      sum: "Спочатку додай кількості фішок поза лотками. Потім розклади ці фішки в лотки того самого розміру.",
      product: "Спочатку перемнож кількості фішок поза лотками. Потім розклади отриману кількість фішок у лотки того самого розміру.",
    },
    pile: (total: number) => `Фішок у цій купці: ${total}`,
    intermediateLabel: "Кількість фішок перед новою розкладкою",
    outsideLabel: "Кількість фішок поза лотками після розкладки",
    missingQuestion: (left: number, size: number, target: number, symbol: string) =>
      `Чим замінити □, щоб після розкладання ${left} ${symbol} □ фішок по ${size} поза лотками лишилося ${target}?`,
    range: (first: number, last: number) => `Обери всі цілі числа від ${first} до ${last} включно, які підходять.`,
    choices: "Числа для клітинки",
    none: "Жодне число не підходить",
    blank: "Заповни це поле. Якщо нічого немає, введи 0.",
    choose: "Обери хоча б одне число або обери «Жодне число не підходить».",
    format: "Введи ціле число цифрами.",
    intermediate: "Для першого обчислення бери лише кількості фішок поза лотками.",
    canGroup: "Можна заповнити ще один лоток. Скільки фішок тоді лишиться поза ним?",
    outside: "Перевір, скільки фішок лишиться, коли розкладеш по лотках кількість із першого поля.",
    conflicting: "Обери числа або познач, що жодне не підходить.",
    duplicate: "Обирай кожне число лише раз.",
    extra: "Перевір числа нижче. Для них поза лотками лишається інша кількість фішок.",
    missing: "Продовжуй пошук. Є ще хоча б одне число, яке підходить.",
    noneWrong: "Хоча б одне число підходить. Перевір числа по черзі.",
    right: "Твоя відповідь правильна.",
    complete: "Ти знайшов усі числа, які підходять.",
    completeNone: "Правильно. Жоден варіант не дає потрібної кількості поза лотками.",
    hint: "Повні лотки залишаються повними. Почни з підрахунку фішок поза лотками в кожній купці.",
    missingHint: "Перевір усі числа по черзі, починаючи з 0. Для кожного результату полічи фішки поза лотками.",
    worked: "Як перевірити кількості",
    reasoning: {
      sum: "Якщо зібрати повні лотки разом, усі вони лишаться повними. Об’єднай фішки поза лотками й розклади їх знову.",
      product: "Кожна частина множення, у якій є повний лоток, дає лише повні лотки. Заново розклади тільки фішки, отримані множенням двох кількостей поза лотками.",
    },
    wholeWork: "Перевір обчислення з початковими кількостями.",
    tryAll: "Перевір числа по черзі. Збережи ті, для яких поза лотками лишається потрібна кількість.",
    solution: "Числа, які підходять",
    fits: "Підходить",
    fails: "Не підходить",
  },
  ru: {
    question: (a: number, b: number, size: number, symbol: string) =>
      `Сколько фишек останется вне лотков, если разложить ${a} ${symbol} ${b} фишек по ${size} в каждый?`,
    start: {
      sum: "Сначала сложи количества фишек вне лотков. Затем разложи эти фишки в лотки того же размера.",
      product: "Сначала перемножь количества фишек вне лотков. Затем разложи полученное количество фишек в лотки того же размера.",
    },
    pile: (total: number) => `Фишек в этой кучке: ${total}`,
    intermediateLabel: "Число фишек перед новой раскладкой",
    outsideLabel: "Число фишек вне лотков после раскладки",
    missingQuestion: (left: number, size: number, target: number, symbol: string) =>
      `Чем заменить □, чтобы после раскладки ${left} ${symbol} □ фишек по ${size} вне лотков осталось ${target}?`,
    range: (first: number, last: number) => `Выбери все целые числа от ${first} до ${last} включительно, которые подходят.`,
    choices: "Числа для клетки",
    none: "Ни одно число не подходит",
    blank: "Заполни это поле. Если ничего нет, введи 0.",
    choose: "Выбери хотя бы одно число или выбери «Ни одно число не подходит».",
    format: "Введи целое число цифрами.",
    intermediate: "Для первого вычисления бери только количества фишек вне лотков.",
    canGroup: "Можно заполнить ещё один лоток. Сколько фишек тогда останется вне лотков?",
    outside: "Проверь, сколько фишек останется, когда разложишь по лоткам количество из первого поля.",
    conflicting: "Выбери числа или отметь, что ни одно не подходит.",
    duplicate: "Выбирай каждое число один раз.",
    extra: "Проверь числа ниже. Для них вне лотков остаётся другое количество фишек.",
    missing: "Продолжай поиск. Есть ещё хотя бы одно число, которое подходит.",
    noneWrong: "Хотя бы одно число подходит. Проверь числа по очереди.",
    right: "Твой ответ верен.",
    complete: "Ты нашёл все числа, которые подходят.",
    completeNone: "Верно. Ни один вариант не даёт нужного количества вне лотков.",
    hint: "Полные лотки остаются полными. Начни с подсчёта фишек вне лотков в каждой кучке.",
    missingHint: "Проверь все числа по очереди, начиная с 0. Для каждого результата посчитай фишки вне лотков.",
    worked: "Как проверить количества",
    reasoning: {
      sum: "Если собрать полные лотки вместе, все они останутся полными. Соедини фишки вне лотков и разложи их заново.",
      product: "Каждая часть умножения, в которой есть полный лоток, даёт только полные лотки. Заново разложи только фишки, полученные умножением двух количеств вне лотков.",
    },
    wholeWork: "Проверь вычисления с исходными количествами.",
    tryAll: "Проверь числа по очереди. Сохрани те, для которых вне лотков остаётся нужное количество.",
    solution: "Числа, которые подходят",
    fits: "Подходит",
    fails: "Не подходит",
  },
} satisfies Record<Locale, object>;

export const operationsWords = (locale: Locale) => words[locale];
