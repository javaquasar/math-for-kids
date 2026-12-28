import type { LibraryConstructionKind, LibraryConstructionResult } from "../learning/library-construction";
import type { Locale } from "./publication";

type ConstructionCopy = {
  instruction: Record<LibraryConstructionKind, string>;
  correct: Record<LibraryConstructionKind, string>;
  feedback: Record<Exclude<LibraryConstructionResult["kind"], "correct">, string>;
};

const copy: Record<Locale, ConstructionCopy> = {
  en: {
    instruction: {
      list: "List every ticket the printer can make that fits the rules. Use a space, comma, semicolon or new line between ticket numbers.",
      counterexample: "Pick a bead count and check which tray sizes it fills exactly.",
      expression: "Write an expression using three separate 4s. You can use +, −, ×, ÷ and parentheses.",
    },
    correct: {
      list: "Your list is complete. Each ticket appears once.",
      counterexample: "This count fills trays of 12 and 18 exactly. With trays of 24, some beads are left over. One exception is enough to show that trays of 24 do not always work. Can you find another?",
      expression: "Your expression makes 2. Can you explain which operation comes first?",
    },
    feedback: {
      blank: "Enter your work first.",
      "too-long": "This entry is too long. Shorten it and try again.",
      "list-invalid": "Check each entry. A ticket must start with a nonzero digit. It must have three digits with 66 at one end and divide evenly by 3. Check that the separators leave no empty entries.",
      "list-duplicate": "A ticket appears more than once. Keep each ticket just once, even if the printer can make it two ways.",
      "list-incomplete": "Every ticket you entered fits. First check which digits you can add to the left of 66. Then check which you can add to the right.",
      "counter-invalid": "Enter a whole number greater than zero.",
      "counter-neither": "This count leaves beads out of trays of 12 and trays of 18. Try a count that fills both sizes exactly.",
      "counter-only-12": "This count fills trays of 12 exactly. Some beads are left out with trays of 18. Try a count that fills both sizes exactly.",
      "counter-only-18": "This count fills trays of 18 exactly. Some beads are left out with trays of 12. Try a count that fills both sizes exactly.",
      "counter-all-three": "This count fills trays of 12, 18 and 24 exactly. One example is too little to say it always works. What happens with another bead count?",
      "expression-digits": "Use each 4 as a separate number. The only number you can write is 4.",
      "expression-syntax": "Put an operation sign between numbers or groups and check that every opening parenthesis has a closing one.",
      "expression-count": "Use exactly three 4s.",
      "expression-zero-division": "You cannot divide by zero. Check the value you are dividing by.",
      "expression-wrong-value": "Your expression gives a different number. Check which operation comes first.",
    },
  },
  uk: {
    instruction: {
      list: "Запиши всі номери, які може надрукувати принтер і які відповідають умовам. Розділяй номери пробілом, комою, крапкою з комою або новим рядком.",
      counterexample: "Вибери кількість намистин і перевір, лотки яких розмірів вона заповнює повністю.",
      expression: "Запиши вираз із трьома окремими четвірками. Можна використовувати знаки +, −, ×, ÷ і дужки.",
    },
    correct: {
      list: "Твій список повний. Кожен номер записано один раз.",
      counterexample: "Ця кількість намистин заповнює лотки по 12 і по 18. З лотками по 24 частина намистин лишається поза лотками. Одного винятку досить, щоб показати, що лотки по 24 підходять не завжди. Знайдеш ще один?",
      expression: "Значення твого виразу дорівнює 2. Поясниш, яку дію треба виконати першою?",
    },
    feedback: {
      blank: "Спершу введи свою відповідь.",
      "too-long": "Запис задовгий. Скороти його й спробуй ще раз.",
      "list-invalid": "Перевір кожен запис. Перша цифра номера не може бути нулем. У номері має бути три цифри, 66 на одному з кінців, і він має ділитися на 3 націло. Перевір, чи після кожної коми або крапки з комою записано номер.",
      "list-duplicate": "Один номер повторюється. Запиши кожен номер один раз, навіть якщо його можна надрукувати двома способами.",
      "list-incomplete": "Усі записані номери підходять. Спочатку перевір, які цифри можна поставити ліворуч від 66, а потім перевір, які можна поставити праворуч.",
      "counter-invalid": "Введи ціле число, більше за нуль.",
      "counter-neither": "Частина намистин лишається поза лотками і по 12, і по 18. Знайди кількість, яка повністю заповнює лотки обох розмірів.",
      "counter-only-12": "Ця кількість намистин повністю заповнює лотки по 12. З лотками по 18 частина намистин лишається поза лотками. Спробуй заповнити лотки обох розмірів.",
      "counter-only-18": "Ця кількість намистин повністю заповнює лотки по 18. З лотками по 12 частина намистин лишається поза лотками. Спробуй заповнити лотки обох розмірів.",
      "counter-all-three": "Ця кількість намистин повністю заповнює лотки по 12, по 18 і по 24. Одного прикладу замало, щоб сказати, що так буде завжди. Що вийде з іншою кількістю намистин?",
      "expression-digits": "Записуй кожну четвірку як окреме число. Можна записувати лише число 4.",
      "expression-syntax": "Постав знак дії між числами або групами в дужках. Перевір, чи кожну відкриту дужку закрито.",
      "expression-count": "Використай рівно три четвірки.",
      "expression-zero-division": "На нуль ділити не можна. Перевір число, на яке ділиш.",
      "expression-wrong-value": "Значення твого виразу дорівнює іншому числу. Перевір, яку дію треба виконати першою.",
    },
  },
  ru: {
    instruction: {
      list: "Запиши все номера, которые принтер может напечатать и которые подходят по условию. Разделяй номера пробелом, запятой, точкой с запятой или новой строкой.",
      counterexample: "Выбери количество бусин и проверь, лотки каких размеров оно заполняет полностью.",
      expression: "Запиши выражение с тремя отдельными четвёрками. Можно использовать знаки +, −, ×, ÷ и скобки.",
    },
    correct: {
      list: "Твой список полный. Каждый номер записан один раз.",
      counterexample: "Это количество бусин заполняет лотки по 12 и по 18. С лотками по 24 часть бусин остаётся вне лотков. Одного исключения достаточно, чтобы показать, что лотки по 24 подходят не всегда. Найдёшь ещё одно?",
      expression: "Значение твоего выражения равно 2. Объяснишь, какое действие нужно выполнить первым?",
    },
    feedback: {
      blank: "Сначала введи свой ответ.",
      "too-long": "Запись слишком длинная. Сократи её и попробуй снова.",
      "list-invalid": "Проверь каждую запись. Первая цифра номера не может быть нулём. В номере должно быть три цифры, 66 на одном из концов, и он должен делиться на 3 нацело. Проверь, записан ли номер после каждой запятой или точки с запятой.",
      "list-duplicate": "Один номер повторяется. Запиши каждый номер один раз, даже если его можно напечатать двумя способами.",
      "list-incomplete": "Все записанные номера подходят. Проверь по очереди, какие цифры можно поставить слева от 66, а какие справа.",
      "counter-invalid": "Введи целое число больше нуля.",
      "counter-neither": "Часть бусин остаётся вне лотков и по 12, и по 18. Найди количество, которое полностью заполняет лотки обоих размеров.",
      "counter-only-12": "Это количество бусин полностью заполняет лотки по 12. С лотками по 18 часть бусин остаётся вне лотков. Попробуй заполнить лотки обоих размеров.",
      "counter-only-18": "Это количество бусин полностью заполняет лотки по 18. С лотками по 12 часть бусин остаётся вне лотков. Попробуй заполнить лотки обоих размеров.",
      "counter-all-three": "Это количество бусин полностью заполняет лотки по 12, по 18 и по 24. Одного примера мало, чтобы сказать, что так будет всегда. Что получится с другим количеством бусин?",
      "expression-digits": "Записывай каждую четвёрку как отдельное число. Можно записывать только число 4.",
      "expression-syntax": "Поставь знак действия между числами или группами в скобках. Проверь, закрыта ли каждая открытая скобка.",
      "expression-count": "Используй ровно три четвёрки.",
      "expression-zero-division": "На ноль делить нельзя. Проверь число, на которое делишь.",
      "expression-wrong-value": "Значение твоего выражения равно другому числу. Проверь, какое действие нужно выполнить первым.",
    },
  },
};

export function constructionWords(locale: Locale, kind: LibraryConstructionKind) {
  return copy[locale].instruction[kind];
}

export function constructionFeedback(locale: Locale, result: LibraryConstructionResult) {
  return result.kind === "correct" ? copy[locale].correct[result.work] : copy[locale].feedback[result.kind];
}
