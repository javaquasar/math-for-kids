import type { Locale } from "./publication";

const en = {
  title: { list: "Check a list", counterexample: "Try a bead count", expression: "Build an expression" },
  field: { list: "Your list", counterexample: "Bead count", expression: "Your expression" },
  check: "Check work",
  reset: "Clear trial",
  keys: "Expression symbols",
  symbol: {
    "4": "Four", "+": "Plus", "−": "Minus", "×": "Times", "÷": "Divide",
    "(": "Open parenthesis", ")": "Close parenthesis",
  },
};

const uk: typeof en = {
  title: { list: "Перевірити список", counterexample: "Перевірити кількість намистин", expression: "Скласти вираз" },
  field: { list: "Твій список", counterexample: "Кількість намистин", expression: "Твій вираз" },
  check: "Перевірити спробу",
  reset: "Очистити спробу",
  keys: "Знаки для виразу",
  symbol: {
    "4": "Чотири", "+": "Плюс", "−": "Мінус", "×": "Помножити", "÷": "Поділити",
    "(": "Відкрити дужку", ")": "Закрити дужку",
  },
};

const ru: typeof en = {
  title: { list: "Проверить список", counterexample: "Проверить количество бусин", expression: "Составить выражение" },
  field: { list: "Твой список", counterexample: "Количество бусин", expression: "Твоё выражение" },
  check: "Проверить попытку",
  reset: "Очистить попытку",
  keys: "Знаки для выражения",
  symbol: {
    "4": "Четыре", "+": "Плюс", "−": "Минус", "×": "Умножить", "÷": "Разделить",
    "(": "Открыть скобку", ")": "Закрыть скобку",
  },
};

export const constructionUiWords = (locale: Locale) => ({ en, uk, ru })[locale];
