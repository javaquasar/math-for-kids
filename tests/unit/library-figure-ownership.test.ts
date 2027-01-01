import { expect, test } from "vitest";
import type { LibraryProblem } from "../../src/content/library";
import { explorationForLibraryProblem } from "../../src/content/library-models";
import { libraryEdition, readLibrary } from "../../src/content/library-publication";

const locales = ["en", "uk", "ru"] as const;
type Locale = typeof locales[number];

// Reviewed landmarks identify owners without freezing complete drawings or descriptions.
const owners: readonly [id: string, rows: number, drawing: string, en: string, uk: string, ru: string][] = [
  ["M005", 4, "× □ ■ □", "missing, light, dark, light", "відсутня, світла, темна, світла", "отсутствующая, светлая, тёмная, светлая"],
  ["M013", 3, "● ● ● ● ● ●", "three rows of six", "трьох рядках по шість", "тремя рядами по шесть"],
  ["M024", 3, "2 ● ● ● ● ●", "Trays 2 and 3", "лотках 2 і 3", "лотках 2 и 3"],
  ["M033", 4, "□ □ × □ □", "row 2, column 3", "рядку 2, стовпці 3", "строке 2, столбце 3"],
  ["M042", 2, "○───○───○───○", "gear symbols", "позначення шестерень", "изображения шестерёнок"],
  ["M045", 4, "B A C", "product BAC below the bar", "добуток BAC", "произведение BAC"],
  ["M049", 4, "□ □ □ □ □ □ □ □", "layers A and B", "шари A і B", "слои A и B"],
  ["M056", 3, "◆ ◆", "two diamonds", "два ромби", "два ромба"],
  ["M057", 1, "A A B B C D", "A, A, B, B, C and D", "A, A, B, B, C і D", "A, A, B, B, C и D"],
  ["M058", 2, "F G H I J", "F, G, H, I and J", "F, G, H, I і J", "F, G, H, I и J"],
  ["M064", 3, "╱╲", "branches to 9 and 10", "гілки до чисел 9 і 10", "ветви к числам 9 и 10"],
  ["M065", 2, "N = 4 × K", "groups of four on that shelf", "груп по чотири на цій полиці", "групп по четыре на этой полке"],
  ["M066", 2, "5N ─÷20→ □", "5N divided by 20", "5N ділять на 20", "5N делят на 20"],
  ["M067", 3, "N ─÷24→ ?", "dividing by 24", "ділення на 24", "деление на 24"],
  ["M071", 5, "· 4 2 2 2 1", "5, 3, 2 and 1", "5, 3, 2 і 1", "5, 3, 2 и 1"],
  ["M079", 3, "□ 3 2 □", "blank, 3, 2, blank", "порожня клітинка, 3, 2 і порожня клітинка", "пустая клетка, 3, 2 и пустая клетка"],
  ["M089", 4, "8 1", "gives 81", "отримали 81", "получили 81"],
  ["M091", 3, "C ■■■■■", "5 labels per minute", "5 наліпок за хвилину", "5 наклеек в минуту"],
  ["M093", 7, "D─────C", "AB, BC, CD, DA and DB", "AB, BC, CD, DA і DB", "AB, BC, CD, DA и DB"],
  ["M100", 4, "A A A A", "the bottom two are B", "два нижні — B", "два нижних — B"],
  ["M101", 6, "╳", "slant in opposite directions", "нахилені в різні боки", "наклонены в разные стороны"],
  ["M102", 3, "■ ■ ■ → ■ ■ ■", "top left and bottom right", "верхня ліва та нижня права", "верхняя левая и нижняя правая"],
  ["M104", 2, "● ○ ●", "lit, dark, lit", "світиться, не світиться, світиться", "горит, не горит, горит"],
  ["M105", 3, "C ○ ○ ○ ○ A", "B, three circles, C", "B, три кружечки, C", "B, три кружка, C"],
  ["M108", 5, "■ ■ ■ ■ ■ ■ ■", "border is dark", "Рамка темна", "Рамка тёмная"],
  ["M109", 5, "│ O │", "centre O", "центром O", "центром O"],
  ["M111", 5, "8 7", "6, 1, 7, 3, 9", "6, 1, 7, 3, 9", "6, 1, 7, 3, 9"],
  ["M113", 6, "C ■ ■ ■", "Bars A, B and C", "Довжини A, B і C", "Длины A, B и C"],
  ["M114", 5, "● 14", "unknown camera position", "невідомої позиції камери", "неизвестной позиции камеры"],
  ["M115", 9, "P─────┐", "midpoints of the top", "середини верхньої", "середины верхней"],
  ["M117", 6, "D C C C C C", "rods on the border", "планка A", "планка A"],
  ["M118", 2, "2○ 2△ 2□", "2 with the same three shapes", "2 з тими самими трьома фігурами", "2 с теми же тремя фигурами"],
  ["M119", 2, "★ ★ ★ ★ ★ ★ ★ ★ ★", "two rows of nine", "двох рядах по дев’ять", "двух рядах по девять"],
  ["M120", 1, "0 2 2 5 8", "tiles marked 2 are identical", "з цифрою 2 однакові", "с цифрой 2 одинаковые"],
  ["M121", 2, "1 2 3", "parking places", "місця в гаражі", "места в гараже"],
  ["M122", 1, "A B │ ○ △ □", "letters A and B are on the left", "Ліворуч дві літери", "Слева две буквы"],
  ["M123", 2, "1 ● ●", "Tree 1 has two apples", "дереві 1 два яблука", "дереве 1 два яблока"],
];

function checkOwnedFigures(problems: LibraryProblem[], locale: Locale) {
  const illustrated = problems.filter(problem => problem.figure);
  expect(illustrated.map(item => item.id), locale + " original prompt figure owners")
    .toEqual(owners.map(([id]) => id));
  for (const [id, rowCount, drawing, ...alternatives] of owners) {
    const field = id + "/" + locale + " original prompt figure";
    const alt = alternatives[locales.indexOf(locale)];
    expect(illustrated.filter(({ figure }) => figure!.rows.length === rowCount &&
      figure!.rows.some(row => row.replace(/\s+/gu, " ").includes(drawing))).map(problem => problem.id), field + " drawing")
      .toEqual([id]);
    expect(illustrated.filter(({ figure }) => figure!.alt.includes(alt)).map(problem => problem.id), field + " alt")
      .toEqual([id]);
  }
}

function checkInitialSnapshot(item: LibraryProblem, locale: Locale, model: ReturnType<typeof explorationForLibraryProblem>) {
  const figure = item.figure!;
  const expected = [...figure.rows.join("")].filter(symbol => symbol === "●" || symbol === "○")
    .map(symbol => Number(symbol === "●"));
  const initial = model?.kind === "snapshots" ? model.start : undefined;
  expect(initial, item.id + "/" + locale + " original prompt figure vs snapshot start").toEqual(expected);
}

const source = readLibrary("content");
test.runIf(Boolean(source)).each(locales)("binds 123 cases, 37 drawings and eight examples to %s", locale => {
  const { problems } = libraryEdition(source!, locale);
  expect(problems, locale + " base presentations").toHaveLength(123);
  checkOwnedFigures(problems, locale);
  const variants = problems.flatMap(problem => problem.variants ?? []);
  expect(variants.map(variant => variant.key), locale + " temporary presentations")
    .toEqual(["M045-v1", "M045-v2", "M068-v1", "M068-v2", "M081-v1", "M081-v2", "M090-v1", "M090-v2"]);
  expect(variants.filter(variant => variant.figure).map(variant => variant.key), locale + " temporary figure owners")
    .toEqual(["M045-v1", "M045-v2"]);
  const snapshot = problems.find(item => item.id === "M104")!;
  checkInitialSnapshot(snapshot, locale, explorationForLibraryProblem(snapshot));
});

test.runIf(Boolean(source)).each(locales)("rejects an original description swap within %s", locale => {
  const { problems } = libraryEdition(source!, locale);
  const shells = problems.find(item => item.id === "M013")!.figure!;
  const stars = problems.find(item => item.id === "M119")!.figure!;
  [shells.alt, stars.alt] = [stars.alt, shells.alt];
  expect(() => checkOwnedFigures(problems, locale)).toThrow("M013/" + locale + " original prompt figure alt");
});

test.runIf(Boolean(source))("rejects a swapped drawing and a stale model against a changed original", () => {
  const { problems } = libraryEdition(source!, "en");
  const shells = problems.find(item => item.id === "M013")!.figure!;
  const stars = problems.find(item => item.id === "M119")!.figure!;
  [shells.rows, stars.rows] = [stars.rows, shells.rows];
  expect(() => checkOwnedFigures(problems, "en")).toThrow("M013/en original prompt figure drawing");

  const snapshot = problems.find(item => item.id === "M104")!;
  const staleModel = explorationForLibraryProblem(snapshot);
  const changed: LibraryProblem = { ...snapshot, figure: { ...snapshot.figure!, rows: ["○ ● ●", "● ● ○"] } };
  checkInitialSnapshot(changed, "en", explorationForLibraryProblem(changed));
  expect(() => checkInitialSnapshot(changed, "en", staleModel)).toThrow("M104/en original prompt figure vs snapshot start");
});
