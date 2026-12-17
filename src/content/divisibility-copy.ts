import type { Locale } from "./publication";
import type { Divisor } from "../math/divisibility";

type Line = readonly [string, string, string];
const index = { en: 0, uk: 1, ru: 2 };
const words = {
  title: ["Divisibility tests", "Ознаки подільності", "Признаки делимости"],
  intro: ["Pick a rule, fill the gaps or try several divisors together.", "Обери правило, заповни пропуски або спробуй кілька дільників разом.", "Выбери правило, заполни пропуски или попробуй несколько делителей сразу."],
  practice: ["Free practice · No grades or review dates", "Тренування без оцінок і дат повторення", "Тренировка без оценок и дат повторения"],
  target: ["Divisors", "Дільники", "Делители"],
  single: ["One divisor", "Один дільник", "Один делитель"],
  group: ["All at once", "Усі одночасно", "Все одновременно"],
  type: ["Activity", "Вправа", "Упражнение"],
  decide: ["Yes or no?", "Так чи ні?", "Да или нет?"],
  pick: ["Choose all numbers", "Вибери всі числа", "Выбери все числа"],
  one: ["Fill one gap", "Встав цифру", "Вставь цифру"],
  all: ["Find all digits", "Знайди всі цифри", "Найди все цифры"],
  add: ["How much to add?", "Скільки додати?", "Сколько прибавить?"],
  yes: ["Yes", "Так", "Да"],
  no: ["No", "Ні", "Нет"],
  test: ["Divisible by #?", "Ділиться на #?", "Делится на #?"],
  decideQ: ["Is this number divisible by #?", "Чи ділиться це число на #?", "Делится ли это число на #?"],
  pickQ: ["Select every number divisible by #.", "Вибери всі числа, які діляться на #.", "Выбери все числа, которые делятся на #."],
  oneQ: ["Which digit makes this number divisible by #? Find one.", "Яку цифру можна вставити, щоб число ділилося на #? Вибери одну.", "Какую цифру можно вставить, чтобы число делилось на #? Выбери одну."],
  allQ: ["Find every digit that makes this number divisible by #.", "Знайди всі цифри, з якими число ділиться на #.", "Найди все цифры, с которыми число делится на #."],
  same: ["Use the same digit in both gaps.", "В обидва віконця став ту саму цифру.", "В оба окошка ставь одну и ту же цифру."],
  leading: ["The first digit cannot be zero.", "Перша цифра не може бути нулем.", "Первая цифра не может быть нулём."],
  addQ: ["What is the least you can add to make this number divisible by #?", "Скільки найменше треба додати, щоб число ділилося на #?", "Сколько нужно прибавить, чтобы число делилось на #? Найди наименьшее число."],
  zero: ["If it already works, enter 0.", "Якщо вже ділиться, введи 0.", "Если уже делится, введи 0."],
  gap: ["blank", "віконце", "окошко"],
  both: ["Every test must pass.", "Мають виконуватись усі умови.", "Должны выполняться все условия."],
  check: ["Check", "Перевірити", "Проверить"],
  rule: ["Show the rule", "Показати правило", "Показать правило"],
  hide: ["Hide the rule", "Сховати правило", "Скрыть правило"],
  show: ["Show the solution", "Показати розв’язання", "Показать решение"],
  worked: ["Let’s check together", "Перевірмо разом", "Проверим вместе"],
  right: ["That works!", "Правильно!", "Верно!"],
  empty: ["Choose an answer first.", "Спочатку вибери відповідь.", "Сначала выбери ответ."],
  number: ["Enter a whole number, 0 or greater.", "Введи ціле число від нуля.", "Введи целое число от нуля."],
  wrong: ["Try again. Check each condition.", "Спробуй ще. Перевір кожну умову.", "Попробуй ещё. Проверь каждое условие."],
  extra: ["One or more choices do not fit. Try the rule on each.", "Щось зайве. Перевір кожен варіант за правилом.", "Есть лишние варианты. Проверь каждый по правилу."],
  missing: ["These work. What else fits?", "Ці варіанти підходять. Що ще підійде?", "Эти варианты подходят. Что ещё подойдёт?"],
  next: ["Next", "Далі", "Дальше"],
  prev: ["Previous", "Назад", "Назад"],
  again: ["Try again", "Спробувати ще", "Решить ещё раз"],
  newMode: ["Next activity", "Наступна вправа", "Следующее упражнение"],
  answer: ["Answer", "Відповідь", "Ответ"],
  example: ["Example", "Приклад", "Пример"],
  fits: ["Divisible", "Ділиться", "Делится"],
  fails: ["Not divisible", "Не ділиться", "Не делится"],
  previous: ["Previous multiple", "Попереднє кратне", "Предыдущее кратное"],
  minimum: ["First multiple at or above the number", "Перше кратне, не менше за дане число", "Первое кратное, не меньшее данного числа"],
} as const satisfies Record<string, Line>;

export function wording(locale: Locale) {
  return (key: keyof typeof words): string => words[key][index[locale]];
}

const rules: Record<Divisor, Line> = {
  2: ["The last digit is 0, 2, 4, 6 or 8.", "Остання цифра — 0, 2, 4, 6 або 8.", "Последняя цифра — 0, 2, 4, 6 или 8."],
  5: ["Look for 0 or 5 at the end.", "У кінці має бути 0 або 5.", "В конце должен стоять 0 или 5."],
  10: ["The last digit is 0.", "Остання цифра — 0.", "Последняя цифра — 0."],
  3: ["Add the digits. Does the total divide evenly by 3?", "Додай цифри. Чи ділиться результат на 3?", "Сложи цифры. Делится ли результат на 3?"],
  9: ["Add the digits. Does the total divide evenly by 9?", "Додай цифри. Чи ділиться результат на 9?", "Сложи цифры. Делится ли результат на 9?"],
  4: ["Check the last two digits as a number. It must be divisible by 4, including 00.", "Число з останніх двох цифр має ділитися на 4. 00 теж підходить.", "Число из двух последних цифр должно делиться на 4. 00 тоже подходит."],
  8: ["Check the last three digits as a number. It must be divisible by 8, including 000.", "Число з останніх трьох цифр має ділитися на 8. 000 теж підходить.", "Число из трёх последних цифр должно делиться на 8. 000 тоже подходит."],
  25: ["Look for 00, 25, 50 or 75 at the end.", "У кінці має бути 00, 25, 50 або 75.", "В конце должно быть 00, 25, 50 или 75."],
  50: ["Look for 00 or 50 at the end.", "У кінці має бути 00 або 50.", "В конце должно быть 00 или 50."],
  100: ["Look for two zeros at the end.", "У кінці мають бути два нулі.", "В конце должны быть два нуля."],
  6: ["Check both 2 and 3.", "Перевір подільність і на 2, і на 3.", "Проверь делимость и на 2, и на 3."],
  12: ["Check both 3 and 4.", "Перевір подільність і на 3, і на 4.", "Проверь делимость и на 3, и на 4."],
  15: ["Check both 3 and 5.", "Перевір подільність і на 3, і на 5.", "Проверь делимость и на 3, и на 5."],
  20: ["Check both 4 and 5.", "Перевір подільність і на 4, і на 5.", "Проверь делимость и на 4, и на 5."],
  7: ["Remove the last digit and double it. Compare it with the number left. Subtract the smaller from the larger. Repeat until small. Check for a multiple of 7, including 0.", "Відкинь останню цифру й подвой її. Порівняй результат із числом, що лишилося. Від більшого відніми менше. Повторюй, доки число не стане малим. Перевір подільність на 7. 0 підходить.", "Отбрось последнюю цифру и удвой её. Найди разницу между удвоенной цифрой и оставшимся числом, вычитая меньшее из большего. Повторяй, пока число не станет маленьким. Проверь делимость на 7. 0 подходит."],
  11: ["Add digits in positions 1 and 3, then 2 and 4. The difference must be 0 or a multiple of 11.", "Додай першу й третю цифри, потім другу й четверту. Різниця має бути нулем або ділитися на 11.", "Сложи первую и третью цифры, затем вторую и четвёртую. Разность должна быть нулём или делиться на 11."],
};

export function ruleText(d: Divisor, locale: Locale) {
  return rules[d][index[locale]];
}
