import type { Locale } from "./publication.ts";

type Text = readonly [en: string, uk: string, ru: string];

const strings = {
  gardenTitle: ["Garden club", "Садівничий гурток", "Садовый кружок"],
  gardenIntro: [
    "Help the garden club share seeds and plan space for seedlings.",
    "Допоможи гуртку розкласти насіння й знайти місце для розсади.",
    "Помоги кружку разложить семена и найти место для рассады.",
  ],
  contextCaption: ["One item at a time", "По одному за раз", "По одному за раз"],
  contextDescription: [
    "A seed points to a pot. A seedling points to a space in a tray.",
    "Стрілка від насінини веде до горщика, а від саджанця — до комірки в лотку.",
    "Стрелка от семечка ведёт к горшку, а от ростка — к ячейке в лотке.",
  ],
  P01Title: ["Five pots", "П’ять горщиків", "Пять горшков"],
  P01Description: [
    "Use both packs of seeds and share them equally among the pots.",
    "Поділи насіння з двох пакетів порівну між горщиками.",
    "Раздели семена из двух пакетов поровну между горшками.",
  ],
  P01Instruction: [
    "Use the seeds from both packs.",
    "Використай насіння з обох пакетів.",
    "Используй семена из обоих пакетов.",
  ],
  P01Share: [
    "Share the seeds equally among the pictured pots.",
    "Розклади насіння порівну в горщики на малюнку.",
    "Разложи семена поровну в горшки на рисунке.",
  ],
  P01Question: [
    "Plant as many as possible. How many seeds are left?",
    "Посади якомога більше насінин. Скільки залишилося?",
    "Посади как можно больше семян. Сколько осталось?",
  ],
  packsCaption: ["Two packs of seeds", "Два пакети насіння", "Два пакета семян"],
  packsDescription: [
    "One pack has {left} seeds. The other has {right}.",
    "Насінин у першому пакеті — {left}, у другому — {right}.",
    "Семян в первом пакете — {left}, во втором — {right}.",
  ],
  potsCaption: ["Five empty pots", "П’ять порожніх горщиків", "Пять пустых горшков"],
  potsDescription: ["Five empty pots in a row.", "П’ять порожніх горщиків стоять у ряд.", "Пять пустых горшков стоят в ряд."],
  P01Hint1: ["Start by adding both packs.", "Спочатку додай кількості насінин в обох пакетах.", "Сначала сложи количества семян в обоих пакетах."],
  P01Hint2: ["How many seeds does one full round use?", "Скільки насінин потрібно на одне повне коло?", "Сколько семян нужно на один полный круг?"],
  P01Reason: [
    "The two packs have {total} seeds in all. Each of the {pots} pots gets {each}. The number left is {loose}. Another full round needs {pots}.",
    "Разом у пакетах {total} насінин. Кількість горщиків — {pots}. На кожен припадає по {each}, а поза горщиками залишилося {loose}. На ще одне повне коло потрібно {pots}.",
    "Всего в пакетах {total} семян. Горшков — {pots}. В каждый попало по {each}, а вне горшков осталось {loose}. На ещё один полный круг нужно {pots}.",
  ],
  P02Title: ["One more round?", "Ще одне коло?", "Ещё один круг?"],
  P02Description: [
    "Decide when to stop sharing seeds and explain your reasoning.",
    "Виріши, коли можна закінчити розкладати насіння, і поясни чому.",
    "Реши, когда можно закончить раскладывать семена, и объясни почему.",
  ],
  P02Instruction: [
    "Mia has shared some seeds equally. She says she can stop because each pot has the same number.",
    "Мія порівну розклала частину насіння. Вона каже, що можна зупинитися, адже в кожному горщику насінин порівну.",
    "Мия поровну разложила часть семян. Она говорит, что можно остановиться, ведь в каждом горшке семян поровну.",
  ],
  P02Question: [
    "Can Mia stop? Explain when there are too few seeds for another full round.",
    "Чи може Мія зупинитися? Поясни, як дізнатися, що насіння на ще одне повне коло не вистачає.",
    "Может ли Мия остановиться? Объясни, как узнать, что семян на ещё один полный круг не хватает.",
  ],
  P02Hint1: [
    "Compare the seeds outside with the number of pots.",
    "Порівняй кількість насінин поза горщиками з кількістю горщиків.",
    "Сравни количество семян вне горшков с количеством горшков.",
  ],
  P02Hint2: [
    "Imagine putting one more seed in every pot. What stays outside?",
    "Уяви, що кладеш ще по одній насінині в кожен горщик. Що залишиться поза горщиками?",
    "Представь, что кладёшь ещё по одному семечку в каждый горшок. Что останется вне горшков?",
  ],
  arrangementDescription: [
    "Each of the {pots} pots has {each} seeds. The number of seeds outside the pots is {loose}.",
    "Горщиків — {pots}. Кількість насінин у кожному — {each}. Насінин поза горщиками — {loose}.",
    "Горшков — {pots}. Количество семян в каждом — {each}. Семян вне горшков — {loose}.",
  ],
  proposedCaption: ["Mia’s arrangement", "Як Мія розклала насіння", "Как Мия разложила семена"],
  distributionCaption: ["After all full rounds", "Після всіх повних кіл", "После всех полных кругов"],
  P02Reason: [
    "One more seed fits in each of the {pots} pots. This uses {pots} of the {before} loose seeds and leaves {loose}. Now there are too few for another full round.",
    "У кожен із {pots} горщиків можна покласти ще по одній насінині. Насінин поруч було {before}, на повне коло піде {pots}, а залишиться {loose}. На нове повне коло вже не вистачить.",
    "В каждый горшок можно положить ещё по одному семечку. Семян рядом было {before}, на полный круг уйдёт {pots}, а останется {loose}. На новый полный круг уже не хватит.",
  ],
  P02Criterion1: [
    "I showed why {before} seeds are enough for one more in each of the {pots} pots.",
    "Я пояснив або пояснила, чому {before} насінин вистачає, щоб покласти ще по одній у кожен горщик.",
    "Я объяснил или объяснила, почему {before} семян хватает, чтобы положить ещё по одному в каждый горшок.",
  ],
  P02Criterion2: [
    "I found {loose} left and explained why that is fewer than the {pots} needed for a new round.",
    "Я знайшов або знайшла, що залишилося {loose}, і пояснив або пояснила, чому цього замало на нове коло.",
    "Я нашёл или нашла, что осталось {loose}, и объяснил или объяснила, почему этого мало для нового круга.",
  ],
  P03Title: ["Room for all?", "Чи всім вистачить місця?", "Всем хватит места?"],
  P03Description: [
    "Find the capacity of a tray and decide whether the seedlings fit exactly.",
    "Знайди кількість комірок у лотку й перевір, чи саджанців рівно стільки, скільки треба.",
    "Найди количество ячеек в лотке и проверь, ровно ли столько ростков нужно.",
  ],
  P03Instruction: [
    "Put one seedling in each space of the tray.",
    "У кожній комірці лотка має бути один саджанець.",
    "В каждой ячейке лотка должен быть один росток.",
  ],
  P03Question: [
    "How many spaces are in the tray? Do the seedlings fill it exactly?",
    "Скільки комірок у лотку? Чи заповнять саджанці його вщерть, без зайвих?",
    "Сколько ячеек в лотке? Заполнят ли ростки его полностью, без лишних?",
  ],
  trayCaption: ["Tray and seedlings", "Лоток і саджанці", "Лоток и ростки"],
  trayDescription: [
    "The empty tray has {rows} rows with {columns} spaces in each row. There are {supply} seedlings beside it.",
    "У порожньому лотку рядів — {rows}, у кожному комірок — {columns}. Саджанців поруч — {supply}.",
    "В пустом лотке рядов — {rows}, в каждом ячеек — {columns}. Ростков рядом — {supply}.",
  ],
  traySolvedCaption: ["One seedling per space", "По одному саджанцю в комірці", "По одному ростку в ячейке"],
  traySolvedDescription: [
    "At the end {filled} spaces are filled. The number of empty spaces is {missing}, and the number of seedlings outside is {spare}.",
    "Зайнятих комірок — {filled}, порожніх — {missing}, саджанців поза лотком — {spare}.",
    "Занятых ячеек — {filled}, пустых — {missing}, ростков вне лотка — {spare}.",
  ],
  P03Hint1: [
    "Multiply the number of rows by the number of spaces in one row.",
    "Помнож кількість рядів на кількість комірок в одному ряду.",
    "Умнож количество рядов на количество ячеек в одном ряду.",
  ],
  P03Hint2: [
    "Compare all the available seedlings with all the empty spaces.",
    "Порівняй кількість саджанців із кількістю порожніх комірок.",
    "Сравни количество ростков с количеством пустых ячеек.",
  ],
  trayCapacity: [
    "There are {rows} rows with {columns} spaces in each. The capacity is {capacity}.",
    "Рядів — {rows}, у кожному комірок — {columns}. Усього комірок {capacity}.",
    "Рядов — {rows}, в каждом ячеек — {columns}. Всего ячеек {capacity}.",
  ],
  trayExact: [
    "There are {supply} seedlings. Each space gets one and none are left.",
    "Саджанців — {supply}. На кожну комірку припадає один, зайвих немає.",
    "Ростков — {supply}. На каждую ячейку приходится один, лишних нет.",
  ],
  trayShort: [
    "The seedlings do not fill all the spaces. The number still empty is {missing}.",
    "Саджанців не вистачає на всі комірки. Кількість порожніх — {missing}.",
    "Ростков не хватает на все ячейки. Количество пустых — {missing}.",
  ],
  traySpare: [
    "The tray fills, but the number of seedlings left outside is {spare}.",
    "Лоток заповниться, але саджанців поза ним залишиться {spare}.",
    "Лоток заполнится, но ростков вне него останется {spare}.",
  ],
  ruleTitle: [
    "The rule with another example",
    "Правило на іншому прикладі",
    "Правило на другом примере",
  ],
  ruleCaption: [
    "Ten seeds shared among three pots",
    "Десять насінин на три горщики",
    "Десять семян на три горшка",
  ],
  ruleIntro: [
    "Give each pot one seed at a time. Stop when you cannot give every pot another seed.",
    "Клади по одній насінині в кожен горщик. Зупинись, коли на всі горщики вже не вистачає по одній.",
    "Клади по одному семечку в каждый горшок. Остановись, когда положить ещё по одному во все горшки уже нельзя.",
  ],
  ruleReason: [
    "10 = 3 × 3 + 1. One seed is fewer than the three needed for another full round.",
    "10 = 3 × 3 + 1. Одна насінина — це менше, ніж три, потрібні на ще одне повне коло.",
    "10 = 3 × 3 + 1. Одно семечко — это меньше трёх, нужных на ещё один полный круг.",
  ],
} as const satisfies Record<string, Text>;

const columns = { en: 0, uk: 1, ru: 2 } as const;

export function problemCopy(locale: Locale, key: keyof typeof strings, data: Record<string, number> = {}) {
  return strings[key][columns[locale]].replace(/\{(\w+)\}/g, (_, field: string) => {
    if (!Object.hasOwn(data, field)) throw new Error("Missing problem wording value " + field);
    return String(data[field]);
  });
}
