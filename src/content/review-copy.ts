import type { Locale } from "./publication.ts";

type Text = readonly [en: string, uk: string, ru: string];

const rows = {
  C01: [
    "The remainder is the number of oranges outside the plates. Here it is {outside}. Another round would need {plates}.",
    "Апельсинів поза тарілками — {outside}. Це остача. Для ще одного кола потрібно {plates}.",
    "Апельсинов вне тарелок — {outside}. Это остаток. Для ещё одного круга нужно {plates}.",
  ],
  C02: [
    "Picture A has {left} plates with {each} on each. Picture B swaps those counts. The total is {total} in both.",
    "На малюнку A тарілок — {left}, апельсинів на кожній — {each}. На малюнку B ці числа помінялися місцями. Загальна кількість на обох — {total}.",
    "На рисунке A тарелок — {left}, апельсинов на каждой — {each}. На рисунке B эти числа поменялись местами. Общее количество на обоих — {total}.",
  ],
  C03: [
    "Multiply for the oranges on the plates, then add the ones outside. {plates} × {each} + {outside} = {total}.",
    "Множенням знайди кількість апельсинів на тарілках і додай ті, що поруч. {plates} × {each} + {outside} = {total}.",
    "Умножением найди число апельсинов на тарелках и прибавь те, что лежат рядом. {plates} × {each} + {outside} = {total}.",
  ],
  sharingProposalQuestion: [
    "Can we stop sharing these {total} oranges?",
    "Чи можна вже закінчити розподіл? Усього апельсинів — {total}.",
    "Можно ли уже закончить деление? Всего апельсинов — {total}.",
  ],
  shareEquallyQuestion: [
    "Share {total} oranges equally among {plates} plates. How many are left?",
    "Апельсинів — {total}, тарілок — {plates}. Розклади апельсини порівну на ці тарілки. Скільки залишиться?",
    "Апельсинов — {total}, тарелок — {plates}. Разложи апельсины поровну на эти тарелки. Сколько останется?",
  ],
  exactFitQuestion: [
    "Will {supply} tiles fit a {rows} × {columns} frame exactly?",
    "Плиток — {supply}. Чи заповнять вони рамку {rows} × {columns} без порожніх місць і зайвих плиток?",
    "Плиток — {supply}. Заполнят ли они рамку {rows} × {columns} без пустых клеток и лишних плиток?",
  ],
  C04: [
    "Compare the loose oranges with the number of plates. With {outside} loose and {plates} plates, there is enough for another full round.",
    "Порівняй кількість апельсинів поза тарілками з кількістю тарілок. Апельсинів поруч — {outside}, тарілок — {plates}. На ще одне повне коло вистачає.",
    "Сравни количество апельсинов вне тарелок с количеством тарелок. Апельсинов рядом — {outside}, тарелок — {plates}. На ещё один полный круг хватает.",
  ],
  proposal: [
    "Each of the {plates} plates has {each} oranges. The number of oranges outside the plates is {outside}.",
    "Тарілок — {plates}. Кількість апельсинів на кожній — {each}. Апельсинів поза тарілками — {outside}.",
    "Тарелок — {plates}. Количество апельсинов на каждой — {each}. Апельсинов вне тарелок — {outside}.",
  ],
  C05: [
    "The full rounds use {shared} oranges. The number left outside the {plates} plates is {outside}.",
    "Апельсинів на тарілках — {shared}. Тарілок — {plates}, апельсинів поза тарілками залишилося {outside}.",
    "Апельсинов на тарелках — {shared}. Тарелок — {plates}, апельсинов вне тарелок осталось {outside}.",
  ],
  C06: [
    "The word is {term}. The number left outside is {outside}. Another round would need {plates}.",
    "Це {term}. Апельсинів поза тарілками — {outside}, а на ще одне коло потрібно {plates}.",
    "Это {term}. Апельсинов вне тарелок — {outside}, а на ещё один круг нужно {plates}.",
  ],
  C07: [
    "Each full row has {columns} tiles. The number of tiles outside the full rows is {spare}.",
    "Кількість плиток у повному ряду — {columns}. Плиток поза повними рядами — {spare}.",
    "Количество плиток в полном ряду — {columns}. Плиток вне полных рядов — {spare}.",
  ],
  C08: [
    "Read the two side lengths. Either order gives the same product. {rows} × {columns} = {total}.",
    "Полічи довжини двох сторін. Порядок множення не змінює добуток. {rows} × {columns} = {total}.",
    "Посчитай длины двух сторон. Порядок умножения не меняет произведение. {rows} × {columns} = {total}.",
  ],
  C09: [
    "{left} × {right} = {total}. So {left} is a factor of {total}, and {total} is a multiple of {left}.",
    "{left} × {right} = {total}. Тому {left} — множник числа {total}, а {total} кратне {left}.",
    "{left} × {right} = {total}. Поэтому {left} — множитель числа {total}, а {total} кратно {left}.",
  ],
  C10: [
    "There are {rows} × {columns} = {product} places and {supply} tiles. Subtract the places to see how many tiles stay outside. {supply} − {product} = {spare}.",
    "Місць у рамці — {rows} × {columns} = {product}, плиток — {supply}. Плиток поза рамкою — {spare}.",
    "Мест в рамке — {rows} × {columns} = {product}, плиток — {supply}. Плиток вне рамки — {spare}.",
  ],
  frameCapacity: [
    "There are {rows} × {columns} = {product} places and {supply} tiles.",
    "Місць у рамці — {rows} × {columns} = {product}, плиток — {supply}.",
    "Мест в рамке — {rows} × {columns} = {product}, плиток — {supply}.",
  ],
  frameShortage: [
    "One place stays empty. {product} − {supply} = 1.",
    "Одне місце залишається порожнім. {product} − {supply} = 1.",
    "Одно место остаётся пустым. {product} − {supply} = 1.",
  ],
  frameExact: [
    "Every place has one tile, and no tiles are left outside.",
    "На кожному місці є плитка. Поза рамкою плиток немає.",
    "На каждом месте есть плитка. За рамкой плиток нет.",
  ],
  frameSpare: [
    "One tile stays outside. {supply} − {product} = 1.",
    "Одна плитка залишається поза рамкою. {supply} − {product} = 1.",
    "Одна плитка остаётся за рамкой. {supply} − {product} = 1.",
  ],
  C11: [
    "Each number multiplied is a {term}. Here {rows} and {columns} multiply to make {total}.",
    "Кожне з чисел, які множимо, — {term}. Тут {rows} × {columns} = {total}.",
    "Каждое из чисел, которые перемножаем, — {term}. Здесь {rows} × {columns} = {total}.",
  ],
  C12: [
    "Add each digit once, including zero. {addition} = {total}.",
    "Додай кожну цифру один раз, включно з нулем. {addition} = {total}.",
    "Сложи каждую цифру один раз, включая ноль. {addition} = {total}.",
  ],
  three: [
    "For {left}, adding the digits gives {leftSum}. For {right}, it gives {rightSum}. Only {answer} gives a multiple of three.",
    "Додавши цифри числа {left}, отримаємо {leftSum}, а числа {right} — {rightSum}. Лише для числа {answer} результат кратний трьом.",
    "Сложив цифры числа {left}, получим {leftSum}, а числа {right} — {rightSum}. Только для числа {answer} результат кратен трём.",
  ],
  C15: [
    "The name is {term}. In this picture, {addition} = {total}.",
    "Це {term}. На малюнку {addition} = {total}.",
    "Это {term}. На рисунке {addition} = {total}.",
  ],
} as const satisfies Record<string, Text>;

const columns = { en: 0, uk: 1, ru: 2 } as const;

export function reviewCopy(locale: Locale, key: keyof typeof rows, values: Record<string, string | number>) {
  return rows[key][columns[locale]].replace(/\{(\w+)\}/g, (_, slot: string) => {
    if (!Object.hasOwn(values, slot)) throw new Error("Missing review wording parameter " + slot);
    return String(values[slot]);
  });
}

export function replaceNumbers(text: string, values: Record<number, number>) {
  return text.replace(/\d+/g, (digits: string) => String(values[Number(digits)] ?? digits));
}
