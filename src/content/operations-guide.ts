import type { Locale } from "./publication";
import type { BaseRoleSlot, DivisionMode, Operation, RoleSlot, RoleValues } from "../math/operations-guide";

type DivisionValues = RoleValues & { remainder: number; rebuilt: number };
type RoleText<T> = { label: string; detail: (example: T) => string };
type OperationText = {
  story: (example: RoleValues) => string;
  terms: Record<BaseRoleSlot, RoleText<RoleValues>>;
};

type GuideCopy = {
  title: string;
  intro: string;
  chooseOperation: string;
  operations: Record<Operation, string>;
  chooseDivision: string;
  divisionModes: Record<DivisionMode, string>;
  highlightPrompt: string;
  picture: string;
  addition: OperationText & { firstGroup: string; secondGroup: string; joined: string };
  subtraction: OperationText & { start: string; taken: string; left: string };
  multiplication: OperationText & { rows: string; perRow: string; all: string };
  division: {
    story: Record<DivisionMode, (example: DivisionValues) => string>;
    terms: Record<RoleSlot, RoleText<DivisionValues>>;
    inexactQuotient: string;
    total: string;
    plates: string;
    perPlate: string;
    outside: string;
    checkTotal: string;
    checkTotalDetail: string;
    remainderRule: string;
    remainderDetail: (example: DivisionValues) => string;
    noZero: string;
  };
};

export const operationsGuideCopy: Record<Locale, GuideCopy> = {
  en: {
    title: "Names of numbers in arithmetic",
    intro: "The numbers you start with and the answer each have a name. Choose an operation to see what the numbers count.",
    chooseOperation: "Choose an operation",
    operations: { addition: "Addition", subtraction: "Subtraction", multiplication: "Multiplication", division: "Division" },
    chooseDivision: "Choose a division example",
    divisionModes: { exact: "Exact division", "with-remainder": "With a remainder" },
    highlightPrompt: "Choose a number or its name to highlight its part of the picture.",
    picture: "Count the counters",
    addition: {
      firstGroup: "First group", secondGroup: "Second group", joined: "Together",
      story: ({ first, second, result }) => `Put ${first} round counters and ${second} square counters together. Now there are ${result} counters in all.`,
      terms: {
        first: { label: "First addend", detail: ({ first }) => `The first addend is ${first}. It counts the round counters we start with.` },
        second: { label: "Second addend", detail: ({ second }) => `The second addend is ${second}. It counts the square counters we add.` },
        result: { label: "Sum", detail: ({ result }) => `The sum is ${result}. It counts all the counters in the two groups together.` },
      },
    },
    subtraction: {
      start: "To start", taken: "Taken away", left: "Still here",
      story: ({ first, second, result }) => `Start with ${first} counters. Take away the ${second} crossed-out counters. There are ${result} counters left.`,
      terms: {
        first: { label: "Minuend", detail: ({ first }) => `The minuend is ${first}. It counts all the counters we had at the start.` },
        second: { label: "Subtrahend", detail: ({ second }) => `The subtrahend is ${second}. It counts the counters we take away.` },
        result: { label: "Difference", detail: ({ result }) => `The difference is ${result}. It counts the counters still here.` },
      },
    },
    multiplication: {
      rows: "Rows", perRow: "In each row", all: "In all",
      story: ({ first, second, result }) => `Make ${first} rows with ${second} counters in each row. The rectangle holds ${result} counters in all.`,
      terms: {
        first: { label: "First factor", detail: ({ first }) => `The first factor is ${first}. It counts the rows in this picture.` },
        second: { label: "Second factor", detail: ({ second }) => `The second factor is ${second}. It counts the counters in each row.` },
        result: { label: "Product", detail: ({ result }) => `The product is ${result}. It counts all the counters in the rectangle.` },
      },
    },
    division: {
      story: {
        exact: ({ first, second, result, remainder }) => `Share ${first} counters equally among ${second} plates. Each plate gets ${result}. The remainder is ${remainder}.`,
        "with-remainder": ({ first, second, result, remainder }) => `Share ${first} counters equally among ${second} plates. Each plate gets ${result}, and ${remainder} counters stay outside.`,
      },
      terms: {
        first: { label: "Dividend", detail: ({ first }) => `The dividend is ${first}. It counts all the counters we share.` },
        second: { label: "Divisor", detail: ({ second }) => `The divisor is ${second}. Here it counts the plates we share among.` },
        result: { label: "Quotient", detail: ({ result }) => `The quotient tells how many whole counters each plate gets. Each plate gets ${result}.` },
        remainder: { label: "Remainder", detail: ({ remainder }) => `The remainder is ${remainder}. It counts the counters left outside the plates.` },
      },
      inexactQuotient: "Whole-number quotient",
      total: "To share", plates: "Plates", perPlate: "Per plate", outside: "Outside the plates",
      checkTotal: "Put the total back together",
      checkTotalDetail: "Multiply the number of plates by the number on each plate. Add what stayed outside.",
      remainderRule: "The remainder rule",
      remainderDetail: ({ second }) => `The remainder is at least 0 and smaller than the divisor. Another round would take ${second} counters, one for each plate.`,
      noZero: "We need at least one plate. Division by zero is undefined.",
    },
  },
  uk: {
    title: "Назви чисел в арифметичних діях",
    intro: "Числа, з яких починаємо, і результат мають свої назви. Вибери дію й подивись, що показує кожне число.",
    chooseOperation: "Вибери дію",
    operations: { addition: "Додавання", subtraction: "Віднімання", multiplication: "Множення", division: "Ділення" },
    chooseDivision: "Вибери приклад",
    divisionModes: { exact: "Націло", "with-remainder": "З остачею" },
    highlightPrompt: "Натисни на число або його назву, щоб виділити відповідну частину малюнка.",
    picture: "Полічи фішки",
    addition: {
      firstGroup: "Перша група", secondGroup: "Друга група", joined: "Разом",
      story: ({ first, second, result }) => `Об’єднай ${first} круглі й ${second} квадратні фішки. Разом буде ${result} фішок.`,
      terms: {
        first: { label: "Перший доданок", detail: ({ first }) => `Перший доданок — ${first}. Стільки круглих фішок було спочатку.` },
        second: { label: "Другий доданок", detail: ({ second }) => `Другий доданок — ${second}. Стільки квадратних фішок додаємо.` },
        result: { label: "Сума", detail: ({ result }) => `Сума — ${result}. Стільки фішок в обох групах разом.` },
      },
    },
    subtraction: {
      start: "Було", taken: "Забрали", left: "Залишилося",
      story: ({ first, second, result }) => `Спочатку було ${first} фішок. Забери ${second} перекреслені фішки. Залишиться ${result} фішки.`,
      terms: {
        first: { label: "Зменшуване", detail: ({ first }) => `Зменшуване — ${first}. Стільки фішок було спочатку.` },
        second: { label: "Від’ємник", detail: ({ second }) => `Від’ємник — ${second}. Стільки фішок забираємо.` },
        result: { label: "Різниця", detail: ({ result }) => `Різниця — ${result}. Стільки фішок залишилося.` },
      },
    },
    multiplication: {
      rows: "Рядів", perRow: "У кожному ряду", all: "Усього",
      story: ({ first, second, result }) => `Виклади ${first} ряди по ${second} фішки в кожному. У прямокутнику буде ${result} фішок.`,
      terms: {
        first: { label: "Перший множник", detail: ({ first }) => `Перший множник — ${first}. На цьому малюнку він указує на кількість рядів.` },
        second: { label: "Другий множник", detail: ({ second }) => `Другий множник — ${second}. Він показує, скільки фішок у кожному ряду.` },
        result: { label: "Добуток", detail: ({ result }) => `Добуток — ${result}. Стільки фішок у всьому прямокутнику.` },
      },
    },
    division: {
      story: {
        exact: ({ first, second, result, remainder }) => `Розклади ${first} фішок порівну на ${second} тарілки. На кожній тарілці буде по ${result} фішки. Остача дорівнює ${remainder}.`,
        "with-remainder": ({ first, second, result, remainder }) => `Розклади ${first} фішок порівну на ${second} тарілки. На кожній буде по ${result} фішки, а ${remainder} фішки залишаться поза тарілками.`,
      },
      terms: {
        first: { label: "Ділене", detail: ({ first }) => `Ділене — ${first}. Стільки фішок розкладаємо.` },
        second: { label: "Дільник", detail: ({ second }) => `Дільник — ${second}. Тут він показує кількість тарілок.` },
        result: { label: "Частка", detail: ({ result }) => `На кожній тарілці по ${result} фішки. Стільки цілих фішок дістається кожній тарілці.` },
        remainder: { label: "Остача", detail: ({ remainder }) => `Остача — ${remainder}. Стільки фішок залишилося поза тарілками.` },
      },
      inexactQuotient: "Неповна частка",
      total: "Усього фішок", plates: "Тарілок", perPlate: "На кожній", outside: "Поза тарілками",
      checkTotal: "Збери всі фішки",
      checkTotalDetail: "Помнож кількість тарілок на число фішок на одній тарілці. Додай фішки поза тарілками.",
      remainderRule: "Правило остачі",
      remainderDetail: ({ second }) => `Остача не менша за нуль і менша за дільник. Для ще одного кола потрібно ${second} фішки, по одній на кожну тарілку.`,
      noZero: "Потрібна хоча б одна тарілка. На нуль ділити не можна.",
    },
  },
  ru: {
    title: "Названия чисел в арифметических действиях",
    intro: "Числа, с которых начинаем, и результат имеют свои названия. Выбери действие и посмотри, что показывает каждое число.",
    chooseOperation: "Выбери действие",
    operations: { addition: "Сложение", subtraction: "Вычитание", multiplication: "Умножение", division: "Деление" },
    chooseDivision: "Выбери пример",
    divisionModes: { exact: "Нацело", "with-remainder": "С остатком" },
    highlightPrompt: "Нажми на число или его название, чтобы выделить соответствующую часть рисунка.",
    picture: "Посчитай фишки",
    addition: {
      firstGroup: "Первая группа", secondGroup: "Вторая группа", joined: "Вместе",
      story: ({ first, second, result }) => `Соедини ${first} круглые и ${second} квадратные фишки. Всего получится ${result} фишек.`,
      terms: {
        first: { label: "Первое слагаемое", detail: ({ first }) => `Первое слагаемое — ${first}. Столько круглых фишек было сначала.` },
        second: { label: "Второе слагаемое", detail: ({ second }) => `Второе слагаемое — ${second}. Столько квадратных фишек прибавляем.` },
        result: { label: "Сумма", detail: ({ result }) => `Сумма — ${result}. Столько фишек в двух группах вместе.` },
      },
    },
    subtraction: {
      start: "Было", taken: "Убрали", left: "Осталось",
      story: ({ first, second, result }) => `Сначала было ${first} фишек. Убери ${second} зачёркнутые фишки. Останется ${result} фишки.`,
      terms: {
        first: { label: "Уменьшаемое", detail: ({ first }) => `Уменьшаемое — ${first}. Столько фишек было сначала.` },
        second: { label: "Вычитаемое", detail: ({ second }) => `Вычитаемое — ${second}. Столько фишек убираем.` },
        result: { label: "Разность", detail: ({ result }) => `Разность — ${result}. Столько фишек осталось.` },
      },
    },
    multiplication: {
      rows: "Рядов", perRow: "В каждом ряду", all: "Всего",
      story: ({ first, second, result }) => `Выложи ${first} ряда по ${second} фишки в каждом. В прямоугольнике будет ${result} фишек.`,
      terms: {
        first: { label: "Первый множитель", detail: ({ first }) => `Первый множитель — ${first}. На этом рисунке он показывает число рядов.` },
        second: { label: "Второй множитель", detail: ({ second }) => `Второй множитель — ${second}. Он показывает, сколько фишек в каждом ряду.` },
        result: { label: "Произведение", detail: ({ result }) => `Произведение — ${result}. Столько фишек во всём прямоугольнике.` },
      },
    },
    division: {
      story: {
        exact: ({ first, second, result, remainder }) => `Разложи ${first} фишек поровну на ${second} тарелки. На каждой тарелке будет по ${result} фишки. Остаток равен ${remainder}.`,
        "with-remainder": ({ first, second, result, remainder }) => `Разложи ${first} фишек поровну на ${second} тарелки. На каждой будет по ${result} фишки, а ${remainder} фишки останутся вне тарелок.`,
      },
      terms: {
        first: { label: "Делимое", detail: ({ first }) => `Делимое — ${first}. Столько фишек раскладываем.` },
        second: { label: "Делитель", detail: ({ second }) => `Делитель — ${second}. Здесь он показывает число тарелок.` },
        result: { label: "Частное", detail: ({ result }) => `На каждой тарелке по ${result} фишки. Столько целых фишек достаётся каждой тарелке.` },
        remainder: { label: "Остаток", detail: ({ remainder }) => `Остаток — ${remainder}. Столько фишек осталось вне тарелок.` },
      },
      inexactQuotient: "Неполное частное",
      total: "Всего фишек", plates: "Тарелок", perPlate: "На каждой", outside: "Вне тарелок",
      checkTotal: "Собери все фишки",
      checkTotalDetail: "Умножь число тарелок на число фишек на одной тарелке. Прибавь фишки вне тарелок.",
      remainderRule: "Правило остатка",
      remainderDetail: ({ second }) => `Остаток не меньше нуля и меньше делителя. Для ещё одного круга нужно ${second} фишки, по одной на каждую тарелку.`,
      noZero: "Нужна хотя бы одна тарелка. На ноль делить нельзя.",
    },
  },
};
