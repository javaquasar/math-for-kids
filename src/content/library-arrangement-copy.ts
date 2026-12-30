import type { Locale } from "./publication";

const en = {
  title: { square: "Build a magic square", letters: "Try adding with letters" },
  instructions: {
    square: "Choose a cell, then put a tile there. Use each tile once and compare the rows, columns and both diagonals.",
    letters: "Choose a different digit for each letter. The same letter stands for the same digit wherever it appears.",
  },
  board: "Square cells",
  palette: "Number tiles",
  cell: (row: number, column: number, value: number | null) =>
    "Row " + row + ", column " + column + ", " + (value ?? "empty"),
  tile: (value: number, used: boolean) => "Tile " + value + (used ? ", in use" : ""),
  chooseCell: "Choose a cell to see the lines it shares.",
  squareImpact: (cell: string, lines: string) => cell + ". Look along " + lines + ".",
  lines: {
    row: ["row 1", "row 2", "row 3"],
    column: ["column 1", "column 2", "column 3"],
    diagonal: ["the diagonal from the top left", "the diagonal from the top right"],
  },
  digit: (letter: string) => "Digit for " + letter,
  noDigit: "No digit",
  digits: "Digits for the letters",
  chooseLetter: "Choose a letter to see all its places.",
  letterImpact: (letter: string, value: number | null, places: string) =>
    letter + (value === null ? " appears" : " is " + value) + " in the " + places + " places.",
  places: { hundreds: "hundreds", tens: "tens", ones: "ones" },
  equation: (upper: string, lower: string, total: string) => "My trial. " + upper + " plus " + lower + " equals " + total,
  check: "Check my work",
  undo: "Undo",
  clear: "Clear trial",
  remove: "Remove tile",
  incomplete: { square: "Fill the empty cells first.", letters: "Choose a digit for every letter first." },
  duplicate: { square: "Use each tile once. Look at the cells with the same number.", letters: "Choose different digits for the marked letters." },
  leadingZero: (letter: string) => letter + " starts a number here. Choose a digit other than zero.",
  lineIssue: (line: string) => "Check " + line + ". Its sum should match the other sums.",
  additionIssue: {
    ones: "Add the digits in the ones column and check the last digit of their sum.",
    tens: "Check the tens column and any carry from the ones.",
    hundreds: "Check the hundreds column and any carry from the tens.",
  },
  correct: {
    square: "All rows, columns and both diagonals have the same sum in this square.",
    letters: "These digits make the addition work in all three columns.",
  },
};

const uk: typeof en = {
  title: { square: "Скласти магічний квадрат", letters: "Спробувати додавання з літерами" },
  instructions: {
    square: "Вибери клітинку, а потім поклади туди плитку. Використай кожну плитку один раз і порівняй рядки, стовпчики та обидві діагоналі.",
    letters: "Вибери різні цифри для різних літер. Одна й та сама літера всюди позначає ту саму цифру.",
  },
  board: "Клітинки квадрата",
  palette: "Плитки з числами",
  cell: (row, column, value) => "Рядок " + row + ", стовпчик " + column + ", " + (value ?? "порожньо"),
  tile: (value, used) => "Плитка " + value + (used ? ", уже в квадраті" : ""),
  chooseCell: "Вибери клітинку, щоб побачити пов’язані лінії.",
  squareImpact: (cell, lines) => cell + ". Пов’язані лінії — " + lines + ".",
  lines: {
    row: ["рядок 1", "рядок 2", "рядок 3"],
    column: ["стовпчик 1", "стовпчик 2", "стовпчик 3"],
    diagonal: ["діагональ від верхнього лівого кута", "діагональ від верхнього правого кута"],
  },
  digit: letter => "Цифра для " + letter,
  noDigit: "Без цифри",
  digits: "Цифри для літер",
  chooseLetter: "Вибери літеру, щоб побачити всі її позиції.",
  letterImpact: (letter, value, places) =>
    letter + (value === null ? " стоїть" : " має значення " + value) + " у розрядах " + places + ".",
  places: { hundreds: "сотень", tens: "десятків", ones: "одиниць" },
  equation: (upper, lower, total) => "Моя спроба. " + upper + " плюс " + lower + " дорівнює " + total,
  check: "Перевірити спробу",
  undo: "Скасувати дію",
  clear: "Очистити спробу",
  remove: "Прибрати плитку",
  incomplete: { square: "Спочатку заповни порожні клітинки.", letters: "Спочатку вибери цифру для кожної літери." },
  duplicate: { square: "Використай кожну плитку один раз. Подивися на клітинки з однаковим числом.", letters: "Вибери різні цифри для позначених літер." },
  leadingZero: letter => "Тут " + letter + " стоїть на початку числа. Вибери цифру, відмінну від нуля.",
  lineIssue: line => "Перевір позначену лінію. Це " + line + ". Її сума має збігатися з іншими.",
  additionIssue: {
    ones: "Додай цифри в розряді одиниць і перевір останню цифру суми.",
    tens: "Перевір розряд десятків і врахуй перенесення з розряду одиниць.",
    hundreds: "Перевір розряд сотень і врахуй перенесення з розряду десятків.",
  },
  correct: {
    square: "У цьому квадраті суми всіх рядків, стовпчиків та обох діагоналей однакові.",
    letters: "З цими цифрами додавання сходиться в усіх трьох стовпчиках.",
  },
};

const ru: typeof en = {
  title: { square: "Сложить магический квадрат", letters: "Попробовать сложение с буквами" },
  instructions: {
    square: "Выбери клетку, а затем положи в неё плитку. Используй каждую плитку один раз и сравни строки, столбцы и обе диагонали.",
    letters: "Выбери разные цифры для разных букв. Одна и та же буква везде обозначает одну и ту же цифру.",
  },
  board: "Клетки квадрата",
  palette: "Плитки с числами",
  cell: (row, column, value) => "Строка " + row + ", столбец " + column + ", " + (value ?? "пусто"),
  tile: (value, used) => "Плитка " + value + (used ? ", уже в квадрате" : ""),
  chooseCell: "Выбери клетку, чтобы увидеть связанные линии.",
  squareImpact: (cell, lines) => cell + ". Связанные линии — " + lines + ".",
  lines: {
    row: ["строка 1", "строка 2", "строка 3"],
    column: ["столбец 1", "столбец 2", "столбец 3"],
    diagonal: ["диагональ от верхнего левого угла", "диагональ от верхнего правого угла"],
  },
  digit: letter => "Цифра для " + letter,
  noDigit: "Без цифры",
  digits: "Цифры для букв",
  chooseLetter: "Выбери букву, чтобы увидеть все её позиции.",
  letterImpact: (letter, value, places) =>
    letter + (value === null ? " стоит" : " имеет значение " + value) + " в разрядах " + places + ".",
  places: { hundreds: "сотен", tens: "десятков", ones: "единиц" },
  equation: (upper, lower, total) => "Моя попытка. " + upper + " плюс " + lower + " равно " + total,
  check: "Проверить попытку",
  undo: "Отменить действие",
  clear: "Очистить попытку",
  remove: "Убрать плитку",
  incomplete: { square: "Сначала заполни пустые клетки.", letters: "Сначала выбери цифру для каждой буквы." },
  duplicate: { square: "Используй каждую плитку один раз. Посмотри на клетки с одинаковым числом.", letters: "Выбери разные цифры для отмеченных букв." },
  leadingZero: letter => "Здесь " + letter + " стоит в начале числа. Выбери цифру, отличную от нуля.",
  lineIssue: line => "Проверь отмеченную линию. Это " + line + ". Её сумма должна совпасть с другими.",
  additionIssue: {
    ones: "Сложи цифры в разряде единиц и проверь последнюю цифру суммы.",
    tens: "Проверь разряд десятков и учти перенос из разряда единиц.",
    hundreds: "Проверь разряд сотен и учти перенос из разряда десятков.",
  },
  correct: {
    square: "В этом квадрате суммы всех строк, столбцов и обеих диагоналей равны.",
    letters: "С этими цифрами сложение сходится во всех трёх столбцах.",
  },
};

export type LibraryArrangementCopy = typeof en;
export const libraryArrangementWords = (locale: Locale): LibraryArrangementCopy => ({ en, uk, ru })[locale];
