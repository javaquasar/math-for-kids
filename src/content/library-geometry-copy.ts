import type { Locale } from "./publication";

type MeasurementState = "blank" | "invalid" | "incorrect" | "correct";

export type LibraryGeometryCopy = {
  title: { assembly: string; centre: string };
  instructions: { assembly: string; centre: string };
  check: string;
  undo: string;
  clear: string;
  undone: string;
  cleared: string;
  cut: string;
  source: string;
  board: string;
  scale: (width: number) => string;
  axes: string;
  row: (number: number) => string;
  column: (number: number) => string;
  choosePiece: string;
  piece: (letter: string) => string;
  operation: Record<"up" | "down" | "left" | "right" | "rotate", string>;
  orientation: Record<"horizontal" | "vertical", string>;
  position: (piece: string, row: number, column: number, orientation: string) => string;
  overlapAt: (row: number, column: number) => string;
  gapAt: (row: number, column: number) => string;
  emptyCell: string;
  overlapCell: string;
  gapCell: string;
  assemblyFeedback: Record<"uncut" | "square" | "rectangle", string>;
  measure: string;
  measureInstruction: (scale: number) => string;
  measureLabel: { cells: string; cm: string };
  measureCheck: string;
  measureFeedback: Record<"cells" | "cm", Record<MeasurementState, string>>;
  square: string;
  cuts: string;
  spoke: (corner: string) => string;
  shownCuts: (cuts: string) => string;
  noCuts: string;
  shownTriangles: (edges: string) => string;
  noTriangles: string;
  diagonal: string;
  unfinished: string;
  completed: string;
  reflection: string;
};

const words = {
  en: {
    title: { assembly: "Cut and fit the pieces", centre: "Try cuts from the centre" },
    instructions: {
      assembly: "Cut along the line between A and B. Choose a piece, then move or turn it on the grid. Make a filled rectangle that isn’t a square. Do not overlap the pieces.",
      centre: "Choose which corners to join to O. Tap a cut again to take it away. Shading shows the triangles with a corner at O.",
    },
    check: "Check my work",
    undo: "Undo",
    clear: "Start over",
    undone: "Last change undone.",
    cleared: "Drawing reset.",
    cut: "Cut between A and B",
    source: "Square before cutting",
    board: "Working grid",
    scale: width => `Each cell is ${width} cm wide.`,
    axes: "Row numbers run down the left. Column numbers run along the top.",
    row: number => `Row ${number}`,
    column: number => `Column ${number}`,
    choosePiece: "Piece to move",
    piece: letter => `Piece ${letter}`,
    operation: { up: "Move up", down: "Move down", left: "Move left", right: "Move right", rotate: "Turn 90°" },
    orientation: { horizontal: "horizontal", vertical: "vertical" },
    position: (piece, row, column, orientation) => `Piece ${piece} starts at row ${row}, column ${column}. It is ${orientation}.`,
    overlapAt: (row, column) => `The pieces overlap at row ${row}, column ${column}.`,
    gapAt: (row, column) => `There is a gap at row ${row}, column ${column}. Try bringing the pieces together.`,
    emptyCell: "Empty",
    overlapCell: "A and B overlap",
    gapCell: "Gap",
    assemblyFeedback: {
      uncut: "Cut the square into its two pieces first.",
      square: "The pieces still make a square. Try joining a different pair of edges.",
      rectangle: "You made a filled rectangle with unequal sides. Now measure its longer side.",
    },
    measure: "Measure the longer side",
    measureInstruction: scale => `A cell is ${scale} cm wide. Count the cells along the longer side, then work out the length in centimetres.`,
    measureLabel: { cells: "Length in cells", cm: "Length in centimetres" },
    measureCheck: "Check my measurements",
    measureFeedback: {
      cells: { blank: "Enter the length in cells.", invalid: "Use a whole number for the cells.",
        incorrect: "Count along the longer edge of your rectangle again.", correct: "Your cell count fits the rectangle." },
      cm: { blank: "Enter the length in centimetres.", invalid: "Use a whole number for the centimetres.",
        incorrect: "Check how many centimetres each cell adds.", correct: "Your measurement in centimetres fits the rectangle." },
    },
    square: "Square ABCD with centre O.",
    cuts: "Cuts from O",
    spoke: corner => `Cut from O to ${corner}`,
    shownCuts: cuts => `Cuts drawn: ${cuts}.`,
    noCuts: "No cuts drawn.",
    shownTriangles: edges => `Triangles with a corner at O, along sides ${edges}.`,
    noTriangles: "No triangles with a corner at O yet.",
    diagonal: "Look at the straight line through O. For at least one piece, O lies on a side between two corners.",
    unfinished: "At least one part still has more than three corners. Follow its edges to see where you could divide it.",
    completed: "Every part of your drawing is a triangle with O as a corner.",
    reflection: "Why would fewer triangles with a corner at O leave part of the square uncovered? Think about the outer sides.",
  },
  uk: {
    title: { assembly: "Розріж і склади фігуру", centre: "Спробуй розрізи від центра" },
    instructions: {
      assembly: "Розріж по лінії між A і B. Обери частину й пересувай або повертай її на сітці. Склади без накладання суцільний прямокутник, який не є квадратом.",
      centre: "Обери вершини, які з’єднаєш з O. Щоб прибрати розріз, натисни ще раз. Штрихування показує трикутники з вершиною O.",
    },
    check: "Перевірити побудову",
    undo: "Скасувати дію",
    clear: "Почати спочатку",
    undone: "Останню дію скасовано.",
    cleared: "Початковий рисунок відновлено.",
    cut: "Розрізати між A і B",
    source: "Квадрат до розрізу",
    board: "Робоча сітка",
    scale: width => `Ширина клітинки — ${width} см.`,
    axes: "Номери рядів ліворуч. Номери стовпців угорі.",
    row: number => `Ряд ${number}`,
    column: number => `Стовпець ${number}`,
    choosePiece: "Яку частину рухати",
    piece: letter => `Частина ${letter}`,
    operation: { up: "Пересунути вгору", down: "Пересунути вниз", left: "Пересунути ліворуч", right: "Пересунути праворуч", rotate: "Повернути на 90°" },
    orientation: { horizontal: "горизонтально", vertical: "вертикально" },
    position: (piece, row, column, orientation) => `Початок частини ${piece} — ряд ${row}, стовпець ${column}. Частина лежить ${orientation}.`,
    overlapAt: (row, column) => `Частини накладаються в ряду ${row}, стовпці ${column}.`,
    gapAt: (row, column) => `Є пропуск у ряду ${row}, стовпці ${column}. Спробуй присунути частини одна до одної.`,
    emptyCell: "Порожньо",
    overlapCell: "A і B накладаються",
    gapCell: "Пропуск",
    assemblyFeedback: {
      uncut: "Спочатку розріж квадрат на дві частини.",
      square: "З частин знову вийшов квадрат. Спробуй з’єднати інші краї.",
      rectangle: "Вийшов суцільний прямокутник із двома різними довжинами сторін. Тепер виміряй довшу сторону.",
    },
    measure: "Виміряй довшу сторону",
    measureInstruction: scale => `Ширина клітинки — ${scale} см. Полічи клітинки вздовж довшої сторони й визнач довжину в сантиметрах.`,
    measureLabel: { cells: "Довжина в клітинках", cm: "Довжина в сантиметрах" },
    measureCheck: "Перевірити виміри",
    measureFeedback: {
      cells: { blank: "Впиши довжину в клітинках.", invalid: "Запиши кількість клітинок цілим числом.",
        incorrect: "Ще раз полічи клітинки вздовж довшого краю.", correct: "Кількість клітинок відповідає прямокутнику." },
      cm: { blank: "Впиши довжину в сантиметрах.", invalid: "Запиши кількість сантиметрів цілим числом.",
        incorrect: "Перевір, скільки сантиметрів додає кожна клітинка.", correct: "Довжина в сантиметрах відповідає прямокутнику." },
    },
    square: "Квадрат ABCD із центром O.",
    cuts: "Розрізи від O",
    spoke: corner => `Розріз від O до ${corner}`,
    shownCuts: cuts => `Проведені розрізи — ${cuts}.`,
    noCuts: "Розрізів ще немає.",
    shownTriangles: edges => `Трикутники з вершиною O вздовж сторін ${edges}.`,
    noTriangles: "Трикутників з вершиною O ще немає.",
    diagonal: "Подивись на пряму, що проходить через O. Принаймні в однієї частини O лежить на стороні між двома вершинами.",
    unfinished: "Принаймні в однієї частини ще більше трьох вершин. Простеж її краї й подумай, де її можна поділити.",
    completed: "Кожна частина на рисунку — трикутник із вершиною O.",
    reflection: "Чому меншою кількістю трикутників із вершиною O не можна заповнити квадрат? Подумай про його зовнішні сторони.",
  },
  ru: {
    title: { assembly: "Разрежь и собери фигуру", centre: "Попробуй разрезы от центра" },
    instructions: {
      assembly: "Разрежь по линии между A и B. Выбери часть и двигай или поворачивай её на сетке. Сложи без наложений сплошной прямоугольник, который не будет квадратом.",
      centre: "Выбери вершины, которые соединишь с O. Чтобы убрать разрез, нажми ещё раз. Штриховка показывает треугольники с вершиной O.",
    },
    check: "Проверить построение",
    undo: "Отменить действие",
    clear: "Начать сначала",
    undone: "Последнее действие отменено.",
    cleared: "Начальный рисунок восстановлен.",
    cut: "Разрезать между A и B",
    source: "Квадрат до разреза",
    board: "Рабочая сетка",
    scale: width => `Ширина клетки — ${width} см.`,
    axes: "Номера рядов слева. Номера столбцов сверху.",
    row: number => `Ряд ${number}`,
    column: number => `Столбец ${number}`,
    choosePiece: "Какую часть двигать",
    piece: letter => `Часть ${letter}`,
    operation: { up: "Сдвинуть вверх", down: "Сдвинуть вниз", left: "Сдвинуть влево", right: "Сдвинуть вправо", rotate: "Повернуть на 90°" },
    orientation: { horizontal: "горизонтально", vertical: "вертикально" },
    position: (piece, row, column, orientation) => `Начало части ${piece} — ряд ${row}, столбец ${column}. Часть лежит ${orientation}.`,
    overlapAt: (row, column) => `Части накладываются в ряду ${row}, столбце ${column}.`,
    gapAt: (row, column) => `Есть пропуск в ряду ${row}, столбце ${column}. Попробуй придвинуть части друг к другу.`,
    emptyCell: "Пусто",
    overlapCell: "A и B накладываются",
    gapCell: "Пропуск",
    assemblyFeedback: {
      uncut: "Сначала разрежь квадрат на две части.",
      square: "Из частей снова получился квадрат. Попробуй соединить другие края.",
      rectangle: "Получился сплошной прямоугольник с двумя разными длинами сторон. Теперь измерь длинную сторону.",
    },
    measure: "Измерь длинную сторону",
    measureInstruction: scale => `Ширина клетки — ${scale} см. Посчитай клетки вдоль длинной стороны и найди её длину в сантиметрах.`,
    measureLabel: { cells: "Длина в клетках", cm: "Длина в сантиметрах" },
    measureCheck: "Проверить измерения",
    measureFeedback: {
      cells: { blank: "Впиши длину в клетках.", invalid: "Запиши количество клеток целым числом.",
        incorrect: "Ещё раз посчитай клетки вдоль длинного края.", correct: "Количество клеток соответствует прямоугольнику." },
      cm: { blank: "Впиши длину в сантиметрах.", invalid: "Запиши количество сантиметров целым числом.",
        incorrect: "Проверь, сколько сантиметров добавляет каждая клетка.", correct: "Длина в сантиметрах соответствует прямоугольнику." },
    },
    square: "Квадрат ABCD с центром O.",
    cuts: "Разрезы от O",
    spoke: corner => `Разрез от O до ${corner}`,
    shownCuts: cuts => `Проведённые разрезы — ${cuts}.`,
    noCuts: "Разрезов ещё нет.",
    shownTriangles: edges => `Треугольники с вершиной O вдоль сторон ${edges}.`,
    noTriangles: "Треугольников с вершиной O ещё нет.",
    diagonal: "Посмотри на прямую, которая проходит через O. Хотя бы у одной части O лежит на стороне между двумя вершинами.",
    unfinished: "Хотя бы у одной части пока больше трёх вершин. Проследи её края и подумай, где её можно разделить.",
    completed: "Каждая часть на рисунке — треугольник с вершиной O.",
    reflection: "Почему меньшим количеством треугольников с вершиной O нельзя заполнить квадрат? Подумай о его внешних сторонах.",
  },
} satisfies Record<Locale, LibraryGeometryCopy>;

export function libraryGeometryWords(locale: Locale): LibraryGeometryCopy {
  return words[locale];
}
