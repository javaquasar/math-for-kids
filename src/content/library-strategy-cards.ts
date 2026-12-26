// The examples have their own givens. Follow the existing paths to connect them to library practice.
import { libraryPaths } from "./library-paths";
import type { Locale } from "./publication";

const strategyCardIds = ["reverse", "pairs", "always"] as const;
type StrategyCardId = typeof strategyCardIds[number];
export type StrategyShape = "circle" | "triangle" | "square";

type GroupingRow = Readonly<{ total: number; pairs: readonly number[]; threes: readonly number[]; loose: number }>;
export type StrategyFigure = Readonly<{ description: string }> & (
  | Readonly<{ kind: "reverse"; numbers: readonly number[]; operations: readonly string[] }>
  | Readonly<{ kind: "pairs"; pairs: readonly (readonly [StrategyShape, StrategyShape])[] }>
  | Readonly<{ kind: "always"; rows: readonly GroupingRow[]; labels: Readonly<{ pairs: string; threes: string; loose: string }> }>
);

type CardCopy = Readonly<{
  title: string;
  guide: string;
  example: Readonly<{ prompt: string; explanation: string; figure: StrategyFigure }>;
  transfer: Readonly<{ prompt: string; explanation: string }>;
}>;
export type LibraryStrategyCard = Readonly<{ id: StrategyCardId }> & CardCopy;

const { start, doubled, end, times, add } = { start: 9, doubled: 18, end: 23, times: 2, add: 5 };
const reverseFigure = { kind: "reverse", numbers: [end, doubled, start], operations: [`− ${add}`, `÷ ${times}`] } as const;
const pairsFigure = {
  kind: "pairs",
  pairs: [["circle", "triangle"], ["circle", "square"], ["triangle", "square"]],
} as const;
const fits = { total: 6, pairs: [2, 2, 2], threes: [3, 3], loose: 0 };
const counterexample = { total: 8, pairs: [2, 2, 2, 2], threes: [3, 3], loose: 2 };
const groupingRows = [fits, counterexample] as const;

function listPairs(names: Record<StrategyShape, string>, and: string) {
  return pairsFigure.pairs.map(([first, second]) => `${names[first]} ${and} ${names[second]}`).join(", ");
}

function describeGroups(describe: (total: number, pairs: string, threes: string, loose: number) => string) {
  return groupingRows.map(row => describe(row.total, row.pairs.join(" + "), row.threes.join(" + "), row.loose)).join(" ");
}

const cards = {
  en: {
    reverse: {
      title: "Work backwards",
      guide: "To find a starting number, begin at the result. Undo the last change first.",
      example: {
        prompt: `A machine doubles a number, then adds ${add}. The result is ${end}. What number went in?`,
        explanation: `Subtract ${add} from ${end} to get ${doubled}. Then divide by ${times} to get ${start}. Check it forwards. Double ${start} to get ${doubled}, then add ${add} to get ${end}.`,
        figure: { ...reverseFigure, description: `Start at ${end}. Subtract ${add} to reach ${doubled}. Divide by ${times} to reach ${start}.` },
      },
      transfer: {
        prompt: "Another machine adds 3, then doubles the result. It ends at 28. What number went in? Which change do you undo first?",
        explanation: "Undo the doubling first. Divide 28 by 2 to get 14, then subtract 3 to get 11. The machine started with 11.",
      },
    },
    pairs: {
      title: "When does order matter?",
      guide: "When you choose two things, ask whether swapping them changes the result.",
      example: {
        prompt: "Choose two different shapes from a circle, a triangle and a square. How many different pairs can you make?",
        explanation: `There are ${pairsFigure.pairs.length} pairs. Circle and triangle make the same pair in either order. If one shape goes on a flag and the other on a badge, swapping the shapes changes which goes where.`,
        figure: { ...pairsFigure, description: `The pairs are ${listPairs({ circle: "circle", triangle: "triangle", square: "square" }, "and")}.` },
      },
      transfer: {
        prompt: "Add a star to the three shapes. How many different pairs can you make now if order does not matter? Explain how you counted them.",
        explanation: "There are 6 pairs. Keep the 3 old pairs and add 3 new ones by pairing the star with each of the other shapes.",
      },
    },
    always: {
      title: "Test a claim",
      guide: "To test an ‘always’ claim, look for a case that meets the starting condition and breaks the rule.",
      example: {
        prompt: "Some counters can all be put into pairs. Can you always group them in threes and use every counter?",
        explanation: `No. ${fits.total} counters fit both ways. You can put all ${counterexample.total} counters into pairs. Groups of three leave ${counterexample.loose} out. That one case breaks the rule.`,
        figure: {
          kind: "always", rows: groupingRows, labels: { pairs: "Pairs", threes: "Threes", loose: "Left out" },
          description: describeGroups((total, pairs, threes, loose) =>
            `${total} counters. Groups of two are ${pairs}. Groups of three are ${threes}, with ${loose} left out.`),
        },
      },
      transfer: {
        prompt: "All the counters are already in groups of six. Can you always regroup them in threes and use every counter? Explain.",
        explanation: "Yes. Split each group of six into two groups of three. This works for every group, so all the counters are used.",
      },
    },
  },
  uk: {
    reverse: {
      title: "Міркуй від кінця",
      guide: "Щоб знайти початкове число, почни з результату. Спочатку скасуй останню дію.",
      example: {
        prompt: `Машина подвоює число, а потім додає ${add}. Виходить ${end}. Яке число ввели?`,
        explanation: `Відніми ${add} від ${end} й отримай ${doubled}. Потім поділи на ${times} й отримай ${start}. Перевір від початку. Подвой ${start}, щоб отримати ${doubled}, і додай ${add}. Вийде ${end}.`,
        figure: { ...reverseFigure, description: `Почни з ${end}. Відніми ${add}, щоб отримати ${doubled}. Поділи на ${times}, щоб отримати ${start}.` },
      },
      transfer: {
        prompt: "Інша машина додає 3, а потім подвоює результат. Виходить 28. Яке число ввели? Яку дію скасуєш першою?",
        explanation: "Спочатку скасуй подвоєння. Поділи 28 на 2 й отримай 14. Потім відніми 3. Початкове число — 11.",
      },
    },
    pairs: {
      title: "Коли порядок важливий?",
      guide: "Вибираючи два предмети, запитай себе, чи зміниться результат, якщо поміняти їх місцями.",
      example: {
        prompt: "Є круг, трикутник і квадрат. Скільки різних пар можна скласти, якщо в кожній парі фігури мають бути різні?",
        explanation: `Маємо ${pairsFigure.pairs.length} пари. Круг і трикутник утворюють ту саму пару в обох порядках. Якщо одна фігура йде на прапорець, а друга на значок, після перестановки кожна опиниться на іншому місці.`,
        figure: { ...pairsFigure, description: `На малюнку ${listPairs({ circle: "круг", triangle: "трикутник", square: "квадрат" }, "і")}.` },
      },
      transfer: {
        prompt: "Додай до трьох фігур зірку. Скільки тепер різних пар, якщо порядок фігур у парі не важливий? Поясни свій спосіб підрахунку.",
        explanation: "Вийде 6 пар. Залиши 3 попередні пари й додай 3 нові. Зірка утворює по одній парі з кожною з інших фігур.",
      },
    },
    always: {
      title: "Перевір твердження",
      guide: "Коли чуєш «завжди», пошукай приклад, у якому початкова умова виконується, а правило не спрацьовує.",
      example: {
        prompt: "Усі фішки можна розкласти по дві. Чи завжди їх можна розкласти по три так, щоб використати всі?",
        explanation: `Ні. ${fits.total} фішок можна розкласти обома способами. Усі ${counterexample.total} фішок можна розкласти по дві, а якщо розкладати по три, ${counterexample.loose} лишаться. Один такий приклад спростовує правило.`,
        figure: {
          kind: "always", rows: groupingRows, labels: { pairs: "По дві", threes: "По три", loose: "Поза групами" },
          description: describeGroups((total, pairs, threes, loose) =>
            `${total} фішок. Групи по дві — ${pairs}. Групи по три — ${threes}. Поза трійками — ${loose}.`),
        },
      },
      transfer: {
        prompt: "Усі фішки вже розкладено по шість. Чи завжди їх можна перегрупувати по три так, щоб використати всі? Поясни.",
        explanation: "Так. Поділи кожну групу із шести фішок на дві групи по три. Так можна зробити з кожною групою, тож використаєш усі фішки.",
      },
    },
  },
  ru: {
    reverse: {
      title: "Рассуждай от конца",
      guide: "Чтобы найти начальное число, начни с результата. Сначала отмени последнее действие.",
      example: {
        prompt: `Машина удваивает число, а затем прибавляет ${add}. Получается ${end}. Какое число ввели?`,
        explanation: `Вычти ${add} из ${end} и получи ${doubled}. Затем раздели на ${times}, получится ${start}. Проверь с начала. Удвой ${start}, чтобы получить ${doubled}, и прибавь ${add}. Получится ${end}.`,
        figure: { ...reverseFigure, description: `Начни с ${end}. Вычти ${add}, чтобы получить ${doubled}. Раздели на ${times}, чтобы получить ${start}.` },
      },
      transfer: {
        prompt: "Другая машина прибавляет 3, а затем удваивает результат. Получается 28. Какое число ввели? Какое действие отменишь первым?",
        explanation: "Сначала отмени удвоение. Раздели 28 на 2 и получи 14. Затем вычти 3. Начальное число — 11.",
      },
    },
    pairs: {
      title: "Когда порядок важен?",
      guide: "Выбирая два предмета, спроси себя, изменится ли результат, если поменять их местами.",
      example: {
        prompt: "Есть круг, треугольник и квадрат. Сколько разных пар можно составить, если в каждой паре фигуры должны быть разными?",
        explanation: `Получаются ${pairsFigure.pairs.length} пары. Круг и треугольник образуют одну и ту же пару в любом порядке. Если одна фигура идёт на флажок, а другая на значок, после перестановки каждая окажется на другом месте.`,
        figure: { ...pairsFigure, description: `На рисунке ${listPairs({ circle: "круг", triangle: "треугольник", square: "квадрат" }, "и")}.` },
      },
      transfer: {
        prompt: "Добавь к трём фигурам звезду. Сколько теперь разных пар, если порядок не важен? Объясни свой способ подсчёта.",
        explanation: "Получится 6 пар. Оставь 3 прежние пары и добавь 3 новые. Звезда образует по одной паре с каждой из остальных фигур.",
      },
    },
    always: {
      title: "Проверь утверждение",
      guide: "Когда слышишь «всегда», поищи пример, в котором начальное условие выполняется, а правило нарушается.",
      example: {
        prompt: "Все фишки можно разложить по две. Всегда ли их можно разложить по три и использовать все фишки?",
        explanation: `Нет. ${fits.total} фишек можно разложить обоими способами. Все ${counterexample.total} фишек можно разложить по две, а если раскладывать по три, ${counterexample.loose} останутся. Один такой пример опровергает правило.`,
        figure: {
          kind: "always", rows: groupingRows, labels: { pairs: "По две", threes: "По три", loose: "Вне групп" },
          description: describeGroups((total, pairs, threes, loose) =>
            `${total} фишек. Группы по две — ${pairs}. Группы по три — ${threes}. Вне троек — ${loose}.`),
        },
      },
      transfer: {
        prompt: "Все фишки уже разложены по шесть. Всегда ли их можно собрать в группы по три и использовать все фишки? Объясни.",
        explanation: "Да. Раздели каждую группу из шести фишек на две группы по три. Так можно сделать с каждой группой, и все фишки будут использованы.",
      },
    },
  },
} satisfies Record<Locale, Record<StrategyCardId, CardCopy>>;

function isStrategyCardId(id: string): id is StrategyCardId {
  return strategyCardIds.some(candidate => candidate === id);
}

export function strategyCardForPath(pathId: string, locale: Locale): LibraryStrategyCard | undefined {
  return isStrategyCardId(pathId) ? { id: pathId, ...cards[locale][pathId] } : undefined;
}

export function strategyCardForProblem(problemId: string, locale: Locale): LibraryStrategyCard | undefined {
  const path = libraryPaths(locale).find(path => isStrategyCardId(path.id) && path.steps.some(step => step.id === problemId));
  return path && strategyCardForPath(path.id, locale);
}
