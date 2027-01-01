import type { Locale } from "./publication.ts";
import type { LibraryVariant, LibraryVariantNumber } from "./library.ts";
import type { LibraryVariantGivens } from "../math/library-variants.ts";

type Digits = Extract<LibraryVariantGivens, { kind: "digit-product" }>;
type Groups = Extract<LibraryVariantGivens, { kind: "equal-groups" }>;
type Divisions = Extract<LibraryVariantGivens, { kind: "successive-divisions" }>;
type Shapes = Extract<LibraryVariantGivens, { kind: "shape-guarantee" }>;

const shapeClaims = {
  en: {
    cap: "you can have at most ",
    2: ["all of different shapes.", "one of the shapes must appear at least twice.", "guarantees two of the same shape"],
    3: ["and no shape appears three times.", "one of the shapes must appear at least three times.", "guarantees three of the same shape"],
  },
  uk: {
    cap: "кожна форма може трапитися щонайбільше ",
    2: ["і всі вони різної форми.", "якась форма обов’язково трапиться щонайменше двічі.", "гарантує дві плитки однакової форми"],
    3: ["і жодна форма не трапиться тричі.", "якась форма обов’язково трапиться щонайменше тричі.", "гарантує три плитки однакової форми"],
  },
  ru: {
    cap: "каждой формы можно взять не больше ",
    2: ["и у каждой будет своя форма.", "хотя бы одна форма встретится не меньше двух раз.", "Чтобы точно получить две плитки одной формы"],
    3: ["и ни одна форма не встретится трижды.", "хотя бы одна форма встретится не меньше трёх раз.", "Чтобы точно получить три плитки одной формы"],
  },
} as const;

export function hasLibraryShapeExplanationClaims(steps: LibraryVariant["solution"], locale: Locale, target: Shapes["target"], perShape: number) {
  const { cap, [target]: [avoiding, forcing, minimum] } = shapeClaims[locale];
  return steps[0].endsWith(avoiding) && steps[1].includes(cap + perShape) &&
    steps[1].endsWith(forcing) && steps[2].includes(minimum);
}

const words = {
  en: {
    digits: ({ by }: Digits) =>
      `The board shows AB × ${by} = BAC. The same letter always stands for the same digit. Different letters stand for different digits, and neither number starts with zero. What digit is A?`,
    figure: ({ by }: Digits) =>
      `A vertical multiplication has A B on top. The ${by} is directly below B. Below the line is B A C, with C in the ones column.`,
    shapes: ({ shapes, target, available }: Shapes, number: LibraryVariantNumber) =>
      (number === 1 ? `This time the box has tiles in ${shapes} different shapes.` : `As in the original problem, the box has tiles in ${shapes} different shapes.`) +
      ` There are at least ${available} tiles of each shape. Draw without looking and leave each drawn tile out of the box.` +
      (number === 1 ? ` As in the original problem, you want ${target} tiles of the same shape.` : ` This time you want ${target} tiles of the same shape.`) +
      " What is the smallest number of tiles you must draw to be sure of getting them?",
    groups: ({ above, sizes: [first, second, third], outside }: Groups, number: LibraryVariantNumber) => number === 1
      ? `A box contains more than ${above} beads. Make as many full groups of ${first} as you can. Regroup the same beads into full groups of ${second}, then into full groups of ${third}. Each time, exactly ${outside} bead is outside the groups. What is the smallest possible total?`
      : `A bag contains more than ${above} seeds. Make as many full groups of ${first} as you can. Regroup the same seeds into full groups of ${second}, then into full groups of ${third}. Each time, exactly ${outside} seeds are outside the groups. What is the smallest possible total?`,
    divisions: ({ through, by }: Divisions) =>
      `Multiply all the whole numbers from 1 to ${through}. How many times in a row can you divide the product by ${by} and still get a whole number?`,
  },
  uk: {
    digits: ({ by }: Digits) =>
      `На дошці записано AB × ${by} = BAC. Однакові літери позначають однакові цифри, а різні літери — різні. Жодне з двох чисел не починається з нуля. Яка цифра стоїть замість A?`,
    figure: ({ by }: Digits) =>
      `Множення стовпчиком. Угорі A B. Цифра ${by} стоїть під B. Під рискою B A C, де C стоїть у розряді одиниць.`,
    shapes: ({ shapes, target, available }: Shapes, number: LibraryVariantNumber) =>
      (number === 1 ? `Цього разу в коробці плитки ${shapes} різних форм.` : `Як у початковій задачі, в коробці плитки ${shapes} різних форм.`) +
      ` Кожної форми є щонайменше по ${available} плитки. Діставай плитки навмання й не повертай їх у коробку.` +
      (number === 1 ? ` Як у початковій задачі, тобі потрібно ${target} плитки однакової форми.` : ` Цього разу тобі потрібно ${target} плитки однакової форми.`) +
      " Скільки плиток треба дістати щонайменше, щоб це точно вдалося?",
    groups: ({ above, sizes: [first, second, third], outside }: Groups, number: LibraryVariantNumber) => number === 1
      ? `У коробці понад ${above} намистин. Склади якомога більше повних груп по ${first}. Потім розклади ті самі намистини по ${second}, а далі по ${third}. Щоразу поза повними групами залишається рівно ${outside} намистина. Скільки намистин у коробці щонайменше?`
      : `У пакеті понад ${above} насінин. Склади якомога більше повних груп по ${first}. Потім розклади ті самі насінини по ${second}, а далі по ${third}. Щоразу поза повними групами залишаються рівно ${outside} насінини. Скільки насінин у пакеті щонайменше?`,
    divisions: ({ through, by }: Divisions) =>
      `Перемнож усі натуральні числа від 1 до ${through}. Скільки разів поспіль можна поділити добуток на ${by} націло?`,
  },
  ru: {
    digits: ({ by }: Digits) =>
      `На доске записано AB × ${by} = BAC. Одинаковые буквы обозначают одинаковые цифры, а разные буквы — разные. Ни одно из двух чисел не начинается с нуля. Какая цифра стоит вместо A?`,
    figure: ({ by }: Digits) =>
      `Умножение столбиком. Сверху A B. Цифра ${by} стоит под B. Под чертой B A C, где C стоит в разряде единиц.`,
    shapes: ({ shapes, target, available }: Shapes, number: LibraryVariantNumber) =>
      (number === 1 ? `На этот раз в коробке плитки ${shapes} разных форм.` : `Как и в исходной задаче, в коробке плитки ${shapes} разных форм.`) +
      ` Каждой формы есть хотя бы по ${available} плитки. Доставай плитки наугад и не возвращай их в коробку.` +
      (number === 1 ? ` Как и в исходной задаче, нужны ${target} плитки одинаковой формы.` : ` На этот раз тебе нужны ${target} плитки одинаковой формы.`) +
      " Сколько плиток нужно достать как минимум, чтобы это точно удалось?",
    groups: ({ above, sizes: [first, second, third], outside }: Groups, number: LibraryVariantNumber) => number === 1
      ? `В коробке больше ${above} бусин. Собери как можно больше полных групп по ${first}. Затем разложи те же бусины по ${second}, а потом по ${third}. Каждый раз вне полных групп остаётся ровно ${outside} бусина. Сколько бусин в коробке как минимум?`
      : `В пакете больше ${above} семян. Собери как можно больше полных групп по ${first}. Затем разложи те же семена по ${second}, а потом по ${third}. Каждый раз вне полных групп остаётся ровно ${outside} семени. Сколько семян в пакете как минимум?`,
    divisions: ({ through, by }: Divisions) =>
      `Перемножь все натуральные числа от 1 до ${through}. Сколько раз подряд можно разделить произведение на ${by} нацело?`,
  },
};

export function localLibraryVariant(
  key: string, number: LibraryVariantNumber, answer: number, givens: LibraryVariantGivens,
  solution: LibraryVariant["solution"], locale: Locale,
): LibraryVariant {
  const copy = words[locale];
  const base = { key, answer, solution };
  switch (givens.kind) {
    case "digit-product": return {
      ...base, question: copy.digits(givens),
      figure: { kind: "diagram", alt: copy.figure(givens), rows: ["    A B", "×     " + givens.by, "───────", "  B A C"] },
    };
    case "equal-groups": return { ...base, question: copy.groups(givens, number) };
    case "shape-guarantee": return { ...base, question: copy.shapes(givens, number) };
    case "successive-divisions": return { ...base, question: copy.divisions(givens) };
  }
}
