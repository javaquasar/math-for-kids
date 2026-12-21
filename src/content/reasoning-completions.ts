import type { Locale } from "./publication";

type Triplet = readonly [string, string, string];

// The positions retain the same meaning and evaluation as the historical reasons.
const reasons: readonly Record<Locale, Triplet>[] = [
  {
    en: ["The last digit is even, so every ending passes the test for 4.",
      "Try each ending from 02 to 92 by tens. Keep the multiples of 4.",
      "Try 02 and 92. Their results apply to the endings in between."],
    uk: ["Остання цифра парна, тож кожне закінчення підходить для 4.",
      "Перевір закінчення від 02 до 92 з кроком 10. Залиши кратні 4.",
      "Перевір 02 і 92. Той самий висновок діє для всіх між ними."],
    ru: ["Последняя цифра чётная, значит, любое окончание подходит для 4.",
      "Проверь окончания от 02 до 92 с шагом 10. Оставь кратные 4.",
      "Проверь 02 и 92. Этот вывод подойдёт и для всех между ними."],
  },
  {
    en: ["Test each digit itself. Keep only the digits divisible by 3.",
      "Test endings 01 to 91, keeping only the ones divisible by 3.",
      "Test each total from 11 to 20. Keep the multiples of 3."],
    uk: ["Перевір самі цифри. Залиши лише ті, що діляться на 3.",
      "Перевір закінчення від 01 до 91. Залиши ті, що діляться на 3.",
      "Перевір усі результати від 11 до 20. Залиши кратні 3."],
    ru: ["Проверь сами цифры. Оставь только те, которые делятся на 3.",
      "Проверь окончания от 01 до 91. Оставь те, что делятся на 3.",
      "Проверь все результаты сложения от 11 до 20. Оставь кратные 3."],
  },
  {
    en: ["Add each digit from 1 to 9 to 14. Keep multiples of 9.",
      "Test the first digit alone. Keep only digits divisible by 9.",
      "Add the digits. Keep every total that divides evenly by 3."],
    uk: ["Додай до 14 кожну цифру від 1 до 9. Залиши кратні 9.",
      "Перевір лише першу цифру. Залиши ті, що діляться на 9.",
      "Додай усі цифри. Залиши кожен результат, що ділиться на 3."],
    ru: ["Прибавь к 14 каждую цифру от 1 до 9. Оставь кратные 9.",
      "Проверь только первую цифру. Оставь те, что делятся на 9.",
      "Сложи все цифры. Оставь каждый результат, который делится на 3."],
  },
  {
    en: ["Keep any ending with a zero. The other digit does not matter.",
      "Keep only 50. An ending of 00 is too small to count.",
      "From 00, 25, 50 and 75, keep the endings with a final zero."],
    uk: ["Залиши всі закінчення з нулем. Друга цифра не має значення.",
      "Залиши лише 50. Закінчення 00 замале, тому воно не підходить.",
      "З 00, 25, 50 і 75 вибери всі закінчення, у яких остання цифра — нуль."],
    ru: ["Оставь все окончания с нулём. Другая цифра не имеет значения.",
      "Оставь только 50. Окончание 00 слишком мало и не подходит.",
      "Из 00, 25, 50 и 75 выбери окончания с нулём в последнем разряде."],
  },
  {
    en: ["Try even digits in both gaps. Test 5 plus twice each digit for 3.",
      "Try every even digit in both gaps. The last digit alone decides the test.",
      "Try adding each digit to 5 once. Both gaps have the same digit."],
    uk: ["Спробуй парні цифри. Перевір на 3 число 5 плюс подвоєна цифра.",
      "Став парні цифри в обидва віконця. Вирішує остання цифра.",
      "Додавай кожну цифру до 5 лише раз. В обох віконцях та сама цифра."],
    ru: ["Пробуй чётные цифры. Проверь на 3 число 5 плюс удвоенная цифра.",
      "Ставь каждую чётную цифру в оба окошка. Всё решает последняя цифра.",
      "Прибавляй каждую цифру к 5 лишь раз. В обоих окошках одна и та же цифра."],
  },
  {
    en: ["Cancel the two equal digits. The check only needs 4 and 0.",
      "Compare 4 with twice each digit. Test the difference for 11.",
      "Add all four digits and keep each total that divides by 11."],
    uk: ["Викресли дві однакові цифри. Для перевірки потрібні лише 4 і 0.",
      "Порівняй 4 з подвоєною цифрою. Перевір різницю на 11.",
      "Додай усі чотири цифри. Залиши результати, що діляться на 11."],
    ru: ["Одинаковые цифры зачеркни. Для проверки нужны только 4 и 0.",
      "Сравни 4 с удвоенной цифрой. Проверь, делится ли разность на 11.",
      "Сложи все четыре цифры. Оставь результаты, которые делятся на 11."],
  },
];

export function completionReasons(index: number, locale: Locale): Triplet {
  return reasons[index][locale];
}
