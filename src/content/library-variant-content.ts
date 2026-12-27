import type { Locale } from "./publication.ts";
import type { LibraryVariant, LibraryVariantNumber } from "./library.ts";
import type { LibraryVariantGivens } from "../math/library-variants.ts";

type Digits = Extract<LibraryVariantGivens, { kind: "digit-product" }>;
type Groups = Extract<LibraryVariantGivens, { kind: "equal-groups" }>;
type Divisions = Extract<LibraryVariantGivens, { kind: "successive-divisions" }>;

const words = {
  en: {
    digits: ({ by }: Digits) =>
      `The board shows AB × ${by} = BAC. The same letter always stands for the same digit. Different letters stand for different digits, and neither number starts with zero. What digit is A?`,
    figure: ({ by }: Digits) =>
      `A vertical multiplication has A B on top. The ${by} is directly below B. Below the line is B A C, with C in the ones column.`,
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
    case "successive-divisions": return { ...base, question: copy.divisions(givens) };
  }
}
