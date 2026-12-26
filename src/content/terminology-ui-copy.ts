import type { Locale } from "./publication";

type Copy = {
  choose: string; scope: string; start: string; change: string; resume: string; replay: string;
  question: (position: number, total: number) => string;
  namePrompt: string; findPrompt: (term: string) => string; marked: string;
  answer: string; chooseNumber: string; check: string; clue: string; reveal: string;
  blankWord: string; blankNumber: string; retry: string; correct: string; revealed: string;
  next: string; finish: string; complete: string; guide: string;
  symbols: Record<string, string>;
};

export const terminologyUiCopy = {
  en: {
    choose: "Choose what to practise", scope: "Operation", start: "Start round", change: "Change practice",
    resume: "Resume round", replay: "Play another round",
    question: (position, total) => `Question ${position} of ${total}`,
    namePrompt: "What do we call the number in the frame?",
    findPrompt: term => `Find the number called “${term}”.`,
    marked: "Number in the frame",
    answer: "Your word", chooseNumber: "Choose a number", check: "Check", clue: "Clue",
    reveal: "Show the answer", blankWord: "Enter a word or phrase to check.", blankNumber: "Choose a number to check.",
    retry: "Try again. Look at what the number does in the calculation.",
    correct: "You got it!", revealed: "Here’s the answer", next: "Next question", finish: "Finish round",
    complete: "Round complete!", guide: "Study the names of numbers",
    symbols: { "+": "plus", "−": "minus", "×": "times", "÷": "divided by", "=": "equals", "→": "gives", "…": "with this many left over" },
  },
  uk: {
    choose: "Обери, що потренувати", scope: "Арифметична дія", start: "Почати раунд", change: "Змінити вправи",
    resume: "Продовжити раунд", replay: "Зіграти ще раунд",
    question: (position, total) => `Запитання ${position} з ${total}`,
    namePrompt: "Як називається число в рамці?",
    findPrompt: term => `Знайди число з назвою «${term}».`,
    marked: "Число в рамці",
    answer: "Твоє слово", chooseNumber: "Обери число", check: "Перевірити", clue: "Підказка",
    reveal: "Показати відповідь", blankWord: "Впиши слово або словосполучення.", blankNumber: "Обери число, щоб перевірити.",
    retry: "Спробуй ще раз. Подумай, яку роль виконує число в цій дії.",
    correct: "Правильно!", revealed: "Ось відповідь", next: "Наступне запитання", finish: "Завершити раунд",
    complete: "Раунд завершено!", guide: "Повторити назви чисел",
    symbols: { "+": "плюс", "−": "мінус", "×": "помножити на", "÷": "поділити на", "=": "дорівнює", "→": "дає", "…": "а поза групами" },
  },
  ru: {
    choose: "Выбери, что потренировать", scope: "Арифметическое действие", start: "Начать раунд", change: "Сменить упражнения",
    resume: "Продолжить раунд", replay: "Сыграть ещё раунд",
    question: (position, total) => `Вопрос ${position} из ${total}`,
    namePrompt: "Как называется число в рамке?",
    findPrompt: term => `Найди число с названием «${term}».`,
    marked: "Число в рамке",
    answer: "Твоё слово", chooseNumber: "Выбери число", check: "Проверить", clue: "Подсказка",
    reveal: "Показать ответ", blankWord: "Впиши слово или словосочетание.", blankNumber: "Выбери число, чтобы проверить.",
    retry: "Попробуй ещё раз. Подумай, какую роль играет число в этом действии.",
    correct: "Верно!", revealed: "Вот ответ", next: "Следующий вопрос", finish: "Завершить раунд",
    complete: "Раунд завершён!", guide: "Повторить названия чисел",
    symbols: { "+": "плюс", "−": "минус", "×": "умножить на", "÷": "разделить на", "=": "равно", "→": "даёт", "…": "а вне групп" },
  },
} satisfies Record<Locale, Copy>;

export type TerminologyUiCopy = Copy;
