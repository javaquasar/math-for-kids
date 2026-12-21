import type { Locale } from "./publication";

type Triplet = readonly [string, string, string];
type Choices = { lines: Triplet; reasons: Triplet };
const phrases = (lines: Triplet, reasons: Triplet): Choices => ({ lines, reasons });

// Keep the historical semantic IDs on each option. Display order is applied separately.
const methods: readonly Record<Locale, Choices>[] = [
  {
    en: phrases(
      ["Check the final 5 to see if 2745 divides by 5.",
        "Check the final 5 and the digit total 18.",
        "Add the digits to get 18 and test it for 3."],
      ["The test for 5 is enough to prove divisibility by 15.",
        "The test for 3 is enough to prove divisibility by 15.",
        "Tests for both 3 and 5 prove divisibility by 15."]),
    uk: phrases(
      ["Перевір подільність на 5 за останньою цифрою 5.",
        "Перевір останню цифру 5 і результат додавання 18.",
        "Додай цифри, отримай 18 і перевір подільність на 3."],
      ["Для подільності на 15 достатньо перевірки на 5.",
        "Для подільності на 15 достатньо перевірки на 3.",
        "Для подільності на 15 потрібні перевірки на 3 і на 5."]),
    ru: phrases(
      ["Проверь делимость числа 2745 на 5 по его последней цифре 5.",
        "Проверь последнюю цифру 5 и результат сложения 18.",
        "Сложи цифры, получи 18 и проверь делимость на 3."],
      ["Для делимости на 15 достаточно проверки на 5.",
        "Для делимости на 15 достаточно проверки на 3.",
        "Для делимости на 15 проверяют и 3, и 5."]),
  },
  {
    en: phrases(
      ["Take the final digit, 5, and test it for 5.",
        "Split into 8000 and 175. Test just 8000 for 25.",
        "Take the ending 75 and test it for 25."],
      ["Whole hundreds work, so test the last two digits.",
        "An ending of 5 works, so the last digit decides.",
        "One part works, so the other part can be ignored."]),
    uk: phrases(
      ["Візьми останню цифру 5 і перевір подільність на 5.",
        "Розклади на 8000 і 175. Перевір на 25 тільки 8000.",
        "Візьми дві останні цифри, 75, і перевір на 25."],
      ["Цілі сотні підходять, тож перевіряємо дві останні цифри.",
        "Остання цифра 5 підходить, тож інших перевірок не треба.",
        "Перша частина підходить, тож другу можна не перевіряти."]),
    ru: phrases(
      ["Возьми последнюю цифру 5 и проверь делимость на 5.",
        "Разложи на 8000 и 175. Проверь на 25 только 8000.",
        "Возьми две последние цифры, 75, и проверь на 25."],
      ["Полные сотни подходят, значит, решают две последние цифры.",
        "Цифра 5 в конце подходит, значит, других проверок не нужно.",
        "Первая часть подходит, значит, вторую можно не проверять."]),
  },
  {
    en: phrases(
      ["Add in alternating places. The two totals differ by 11.",
        "Split into 27 and 28. The two parts differ by 1.",
        "Add all four digits. The total is 19 and ends in 9."],
      ["The two halves must be consecutive numbers.",
        "The difference must be a multiple of 11.",
        "The total of all four digits must end in 9."]),
    uk: phrases(
      ["Додай цифри через одну. Два результати різняться на 11.",
        "Поділи запис на 27 і 28. Ці числа різняться на 1.",
        "Додай усі чотири цифри. Маєш 19, у кінці стоїть 9."],
      ["Перша й друга пари цифр мають утворити сусідні числа.",
        "Різниця між двома результатами має ділитися на 11 націло.",
        "Результат додавання всіх чотирьох цифр має кінчатися на 9."]),
    ru: phrases(
      ["Сложи цифры через одну. Два результата различаются на 11.",
        "Раздели запись на 27 и 28. Эти числа различаются на 1.",
        "Сложи все четыре цифры. Получится 19, в конце стоит 9."],
      ["Первая и вторая пары цифр должны образовать соседние числа.",
        "Разность полученных результатов должна делиться на 11 нацело.",
        "Результат сложения всех четырёх цифр должен оканчиваться на 9."]),
  },
  {
    en: phrases(
      ["Check the ending 92 for 4. Use this result for both tests.",
        "Check that 7392 is even and 21 divides by 3. Use this for both.",
        "Check 92 for 4, then check evenness and that 21 divides by 3."],
      ["The checks cover 4 and both parts of the test for 6.",
        "The check for 4 covers the whole test for 6 as well.",
        "The check for 6 covers the whole test for 4 as well."]),
    uk: phrases(
      ["Перевір 92 на 4. Використай результат для обох перевірок.",
        "Перевір парність і чи ділиться 21 на 3. Цього досить для обох.",
        "Перевір 92 на 4, а також парність і подільність 21 на 3."],
      ["Так перевірено і подільність на 4, і обидві умови для 6.",
        "Так перевірка на 4 також замінює всю перевірку на 6.",
        "Так перевірка на 6 також замінює всю перевірку на 4."]),
    ru: phrases(
      ["Проверь 92 на 4. Используй результат для обеих проверок.",
        "Проверь чётность и делится ли 21 на 3. Этого хватит для обеих.",
        "Проверь 92 на 4, а также чётность числа и делимость 21 на 3."],
      ["Так проверены делимость на 4 и оба условия для 6.",
        "Так проверка на 4 заменяет и всю проверку на 6.",
        "Так проверка на 6 заменяет и всю проверку на 4."]),
  },
  {
    en: phrases(
      ["Take the ending 832 and check if it divides by 8.",
        "Take the ending 32 and check if it divides by 8.",
        "Take the final 2 and check if it is even."],
      ["Complete hundreds divide by 8, so check the last two digits.",
        "Complete thousands divide by 8, so check the final three digits.",
        "Every even number divides by 8, so check the last digit."]),
    uk: phrases(
      ["Візьми останні три цифри, 832, і перевір на 8.",
        "Візьми останні дві цифри, 32, і перевір на 8.",
        "Візьми останню цифру, 2, і перевір, чи вона парна."],
      ["Цілі сотні діляться на 8, тому досить двох останніх цифр.",
        "Цілі тисячі діляться на 8, тому досить трьох останніх цифр.",
        "Усі парні числа діляться на 8, тому досить останньої цифри."]),
    ru: phrases(
      ["Возьми последние три цифры, 832, и проверь на 8.",
        "Возьми лишь последние две цифры, 32, и проверь делимость на 8.",
        "Возьми последнюю цифру, 2, и проверь, чётная ли она."],
      ["Полные сотни делятся на 8, поэтому хватит двух последних цифр.",
        "Полные тысячи делятся на 8, значит, хватит трёх последних цифр.",
        "Все чётные числа делятся на 8, поэтому хватит последней цифры."]),
  },
  {
    en: phrases(
      ["Subtract the last digit once from 396. Test the result, 394.",
        "Double the last digit, then subtract from 396. Test 392.",
        "Add the digits 3, 9, 6 and 2. Test the result, 20."],
      ["Subtracting the last digit once keeps the test for 7 valid.",
        "Adding all four digits keeps the test for 7 valid.",
        "Subtracting twice the last digit still works for 7."]),
    uk: phrases(
      ["Відніми останню цифру від 396 один раз. Перевір 394.",
        "Відніми подвоєну останню цифру від 396. Перевір 392.",
        "Додай цифри 3, 9, 6 і 2. Перевір результат, 20."],
      ["Якщо відняти останню цифру один раз, перевірка на 7 діє.",
        "Якщо додати всі чотири цифри, перевірка на 7 діє.",
        "Якщо відняти подвоєну останню цифру, перевірка на 7 діє."]),
    ru: phrases(
      ["Вычти последнюю цифру из 396 один раз. Проверь 394.",
        "Вычти удвоенную последнюю цифру из 396. Проверь 392.",
        "Сложи цифры 3, 9, 6 и 2. Проверь результат, 20."],
      ["Если вычесть последнюю цифру один раз, проверка на 7 верна.",
        "Если сложить все четыре цифры, проверка на 7 верна.",
        "Если вычесть удвоенную последнюю цифру, правило 7 верно."]),
  },
];

export function methodOptions(index: number, locale: Locale): Choices {
  return methods[index][locale];
}
