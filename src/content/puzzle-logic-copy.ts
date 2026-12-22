import type { Locale } from "./publication";

const words = {
  en: {
    clues: "Clues", grid: "Your grid", worked: "How the clues fit together", matches: "Matches",
    instruction: "Find one match in each row and column. Tap a cell or use Enter or Space to change its mark.",
    unknown: "Unknown", yes: "Match", no: "Ruled out", nextHint: "Next hint",
    row: "This row has more than one match.", column: "This column has more than one match.",
    "no-matching": "With those marks, there is no way to match every row to a different column. Look for an extra cross or check mark.",
    clue: "Recheck this clue.", combined: "Your marks conflict with this clue when you use it with the earlier clues.",
    incomplete: "Some rows still need a match. Add a check mark where you can justify it.",
    complete: "Your matches fit every clue.", revealed: "Follow the deductions and compare them with your marks.",
    explain: "Which clue lets you make a match or rule one out?",
  },
  uk: {
    clues: "Умови", grid: "Твоя таблиця", worked: "Як міркувати за умовами", matches: "Відповідності",
    instruction: "Знайди одну відповідність у кожному рядку й стовпчику. Торкнися клітинки або натисни Enter чи пробіл, щоб змінити позначку.",
    unknown: "Невідомо", yes: "Підходить", no: "Виключено", nextHint: "Наступна підказка",
    row: "У цьому рядку більше однієї відповідності.", column: "У цьому стовпчику більше однієї відповідності.",
    "no-matching": "З такими позначками не можна зіставити кожен рядок з окремим стовпчиком. Пошукай зайвий хрестик або галочку.",
    clue: "Перевір цю умову ще раз.", combined: "Твої позначки суперечать цій умові разом із попередніми.",
    incomplete: "У деяких рядках ще бракує відповідності. Постав галочку, якщо можеш її обґрунтувати.",
    complete: "Твої відповідності задовольняють усі умови.", revealed: "Простеж за міркуванням і порівняй його зі своїми позначками.",
    explain: "Яка умова допомагає знайти або виключити відповідність?",
  },
  ru: {
    clues: "Условия", grid: "Твоя таблица", worked: "Как рассуждать по условиям", matches: "Соответствия",
    instruction: "Найди одно соответствие в каждой строке и каждом столбце. Коснись клетки или нажми Enter либо пробел, чтобы изменить отметку.",
    unknown: "Неизвестно", yes: "Подходит", no: "Исключено", nextHint: "Следующая подсказка",
    row: "В этой строке больше одного соответствия.", column: "В этом столбце больше одного соответствия.",
    "no-matching": "С такими отметками нельзя сопоставить каждую строку с отдельным столбцом. Поищи лишний крестик или галочку.",
    clue: "Проверь это условие ещё раз.", combined: "Твои отметки противоречат этому условию вместе с предыдущими.",
    incomplete: "В некоторых строках ещё нет соответствия. Поставь галочку, если можешь её обосновать.",
    complete: "Твои соответствия удовлетворяют всем условиям.", revealed: "Проследи за рассуждением и сравни его со своими отметками.",
    explain: "Какое условие помогает найти или исключить соответствие?",
  },
} satisfies Record<Locale, Record<string, string>>;

export const logicWords = (locale: Locale) => words[locale];
