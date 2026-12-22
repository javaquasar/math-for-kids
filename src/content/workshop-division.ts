import type { Locale } from "./publication";

type GroupCase = { id: string; kind: "group"; size: number; total: number; sizes: readonly number[] };
type RebuildCase = { id: string; kind: "rebuild"; size: number; groups: number; loose: number };
export type DivisionCase = GroupCase | RebuildCase;

export const divisionCases: readonly [DivisionCase, ...DivisionCase[]] = [
  { id: "division-1", kind: "group", total: 38, size: 7, sizes: [6, 7, 8] },
  { id: "division-2", kind: "group", total: 35, size: 7, sizes: [5, 7, 9] },
  { id: "division-3", kind: "group", total: 6, size: 8, sizes: [5, 8, 9] },
  { id: "division-4", kind: "rebuild", size: 5, groups: 4, loose: 2 },
];

const words = {
  en: {
    question: (n: number, size: number) => `Pack ${n} counters into trays that hold ${size} each.`,
    rebuild: (size: number, groups: number, loose: number) =>
      `There are ${groups} full trays of ${size} counters and ${loose} loose counters. How many counters are there altogether?`,
    direction: "Fill as many trays as you can. Start from the original total each time. Find the fewest to remove and the fewest to add so that no counters stay outside full trays. A change can be 0. There can be 0 full trays.",
    field: {
      groups: "Full trays", loose: "Loose counters", remove: "Fewest counters to remove",
      add: "Fewest counters to add", total: "Counters altogether",
    },
    explore: "Show and compare groupings",
    hideExplore: "Hide trays",
    compare: (size: number) => `Choose a tray size to compare the picture and calculations. The total stays the same. Use trays of ${size} for your answers above.`,
    traySize: (size: number) => `Tray size ${size}`,
    diagram: (size: number, full: number, loose: number) =>
      `Tray size ${size}. Full trays: ${full}. Loose counters: ${loose}.`,
    blank: "Fill in this box. Use 0 if there are none.",
    format: "Enter a whole number using digits.",
    looseBound: "Those loose counters can fill another tray. Keep going until there are too few.",
    groups: "Check how many trays you can fill before you have too few counters for another.",
    loose: "Count what stays outside after you fill the trays.",
    remove: "To reach the nearest lower full arrangement, take away just the loose counters.",
    add: "To reach the nearest higher full arrangement, fill the next tray.",
    tooFar: "The changed total fits the trays, but a smaller change works too.",
    noChange: "Every counter is already in a full tray. Enter 0 for each change.",
    total: "Count the counters in all the full trays, then include those outside.",
    right: "Your numbers fit the trays.",
    worked: "How the counters fit",
    hint: "Picture filling one tray at a time. Stop when you have too few for the next tray.",
    rebuildHint: "Multiply the number of trays by the number in one tray. Then count the loose counters too.",
    reason: (size: number) => `The loose counters are fewer than ${size}, so they cannot fill another tray.`,
    exact: "All the trays are full, so adding 0 or removing 0 keeps them full.",
    changes: "Removing the loose counters gives the full trays below. Filling the next tray gives the full trays above.",
    removeWork: (equation: string) => `Remove: ${equation}`,
    addWork: (equation: string) => `Add: ${equation}`,
    rebuildWork: "Multiply to count the counters in the full trays. Add the loose counters to get the total.",
  },
  uk: {
    question: (n: number, size: number) => `Розклади фішки (${n} шт.) у лотки по ${size} в кожен.`,
    rebuild: (size: number, groups: number, loose: number) =>
      `Є ${groups} повних лотків по ${size} фішок і ще ${loose} фішок поза лотками. Скільки фішок усього?`,
    direction: "Заповни якомога більше лотків. Щоразу починай із початкової кількості фішок. Знайди, скільки найменше треба забрати й скільки найменше додати, щоб поза повними лотками не лишилося фішок. Можна забрати або додати 0 фішок. Повних лотків може бути 0.",
    field: {
      groups: "Повних лотків", loose: "Фішок поза лотками", remove: "Найменше фішок, які треба забрати",
      add: "Найменше фішок, які треба додати", total: "Фішок усього",
    },
    explore: "Показати й порівняти розкладки",
    hideExplore: "Сховати лотки",
    compare: (size: number) => `Обери розмір лотка, щоб порівняти малюнки й обчислення. Загальна кількість фішок та сама. У відповідях вище використовуй лотки по ${size} фішок.`,
    traySize: (size: number) => `Фішок на лоток: ${size}`,
    diagram: (size: number, full: number, loose: number) =>
      `Фішок на лоток: ${size}. Повних лотків: ${full}. Фішок поза лотками: ${loose}.`,
    blank: "Заповни це поле. Якщо нічого немає, введи 0.",
    format: "Введи ціле число цифрами.",
    looseBound: "Цих фішок вистачить ще на один лоток. Продовжуй, поки для нового лотка фішок стане замало.",
    groups: "Перевір, скільки лотків можна заповнити, доки фішок вистачає.",
    loose: "Полічи фішки, що лишилися поза заповненими лотками.",
    remove: "Щоб лишилися тільки повні лотки, забери фішки поза лотками.",
    add: "Щоб додати якомога менше фішок, заповни лише наступний лоток.",
    tooFar: "Після цієї зміни лотки повні. Спробуй додати або забрати менше фішок.",
    noChange: "Усі фішки вже в повних лотках. Для кожної зміни введи 0.",
    total: "Полічи фішки в усіх повних лотках і додай ті, що поза лотками.",
    right: "Твої числа відповідають розкладці.",
    worked: "Як розкласти фішки",
    hint: "Уяви, що заповнюєш лотки один за одним. Зупинись, коли фішок не вистачає на наступний.",
    rebuildHint: "Помнож кількість лотків на кількість фішок у кожному. Додай фішки поза лотками.",
    reason: (size: number) => `Поза лотками менше ніж ${size} фішок, тож іще один лоток не заповнити.`,
    exact: "Усі лотки повні. Якщо додати або забрати 0 фішок, вони й далі будуть повні.",
    changes: "Забери фішки поза лотками, щоб отримати найближчу меншу кількість. Заповни наступний лоток, щоб отримати найближчу більшу.",
    removeWork: (equation: string) => `Забираємо: ${equation}`,
    addWork: (equation: string) => `Додаємо: ${equation}`,
    rebuildWork: "Множення дає кількість фішок у всіх повних лотках. Додай фішки поза лотками, щоб отримати загальну кількість.",
  },
  ru: {
    question: (n: number, size: number) => `Разложи фишки (${n} шт.) в лотки по ${size} в каждый.`,
    rebuild: (size: number, groups: number, loose: number) =>
      `Есть ${groups} полных лотков по ${size} фишек и ещё ${loose} фишек вне лотков. Сколько фишек всего?`,
    direction: "Заполни как можно больше лотков. Каждый раз бери исходное количество фишек. Найди, сколько фишек нужно убрать и сколько добавить, чтобы вне полных лотков не осталось ни одной. Оба изменения должны быть наименьшими. Можно убрать или добавить 0 фишек. Полных лотков может быть 0.",
    field: {
      groups: "Полных лотков", loose: "Фишек вне лотков", remove: "Минимум фишек, которые нужно убрать",
      add: "Минимум фишек, которые нужно добавить", total: "Фишек всего",
    },
    explore: "Показать и сравнить раскладки",
    hideExplore: "Скрыть лотки",
    compare: (size: number) => `Выбери размер лотка, чтобы сравнить рисунки и вычисления. Общее число фишек не меняется. В ответах выше используй лотки по ${size} фишек.`,
    traySize: (size: number) => `Фишек на лоток: ${size}`,
    diagram: (size: number, full: number, loose: number) =>
      `Фишек на лоток: ${size}. Полных лотков: ${full}. Фишек вне лотков: ${loose}.`,
    blank: "Заполни это поле. Если ничего нет, введи 0.",
    format: "Введи целое число цифрами.",
    looseBound: "Этими фишками можно заполнить ещё один лоток. Продолжай, пока фишек не хватит на новый лоток.",
    groups: "Проверь, сколько лотков можно заполнить, пока хватает фишек.",
    loose: "Посчитай фишки, которые остались вне заполненных лотков.",
    remove: "Чтобы остались только полные лотки, убери фишки вне лотков.",
    add: "Чтобы добавить как можно меньше фишек, заполни только следующий лоток.",
    tooFar: "После этого изменения лотки полные. Попробуй добавить или убрать меньше фишек.",
    noChange: "Все фишки уже в полных лотках. Для каждого изменения введи 0.",
    total: "Посчитай фишки во всех полных лотках и прибавь те, что вне лотков.",
    right: "Твои числа совпадают с раскладкой.",
    worked: "Как разложить фишки",
    hint: "Представь, что заполняешь лотки один за другим. Остановись, когда не хватит фишек на следующий.",
    rebuildHint: "Умножь число лотков на число фишек в каждом. Прибавь фишки вне лотков.",
    reason: (size: number) => `Вне лотков меньше ${size} фишек, поэтому ещё один лоток не заполнить.`,
    exact: "Все лотки полные. Если добавить или убрать 0 фишек, они останутся полными.",
    changes: "Убери фишки вне лотков, чтобы получить ближайшее меньшее количество. Заполни следующий лоток, чтобы получить ближайшее большее.",
    removeWork: (equation: string) => `Убираем: ${equation}`,
    addWork: (equation: string) => `Добавляем: ${equation}`,
    rebuildWork: "Умножение даёт число фишек во всех полных лотках. Прибавь фишки вне лотков, чтобы получить общее число.",
  },
} satisfies Record<Locale, object>;

export const divisionWords = (locale: Locale) => words[locale];
