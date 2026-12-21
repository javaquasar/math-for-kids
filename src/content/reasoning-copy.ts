import type { Locale } from "./publication";

export type Line = readonly [string, string, string];
export const languageIndex = { en: 0, uk: 1, ru: 2 };
const words = {
  activity: ["Reasoning activity", "Вправа на міркування", "Задание на рассуждение"],
  mistake: ["Find the mistake", "Знайди помилку", "Найди ошибку"],
  counter: ["Give a counterexample", "Наведи контрприклад", "Приведи контрпример"],
  complete: ["Find every digit", "Знайди всі цифри", "Найди все цифры"],
  classify: ["Always, sometimes or never?", "Завжди, іноді чи ніколи?", "Всегда, иногда или никогда?"],
  method: ["Choose a method", "Вибери спосіб", "Выбери способ"],
  why: ["Which reason supports your answer?", "Яке пояснення підтверджує твою відповідь?", "Какое объяснение подтверждает твой ответ?"],
  exhaustive: ["How can you be sure no digit was missed?", "Як упевнитися, що жодної цифри не пропущено?", "Как убедиться, что ни одна цифра не пропущена?"],
  needBoth: ["Choose an answer and a reason.", "Вибери відповідь і пояснення.", "Выбери ответ и объяснение."],
  format: ["Enter a whole number from 1 to 999999 without a leading zero.", "Введи ціле число від 1 до 999999 без нуля на початку.", "Введи целое число от 1 до 999999 без нуля в начале."],
  claim: ["Every number divisible by # is also divisible by @.", "Кожне число, що ділиться на #, ділиться й на @.", "Любое число, которое делится на #, делится и на @."],
  disprove: ["Find a number divisible by # but not by @.", "Знайди число, що ділиться на #, але не на @.", "Найди число, которое делится на #, но не на @."],
  confirms: ["Your number is also divisible by #, so it does not disprove the claim. Try another.", "Твоє число ділиться й на #, тому не спростовує твердження. Спробуй інше.", "Твоё число делится и на #, поэтому не опровергает утверждение. Попробуй другое."],
  counterFound: ["Counterexample found. The claim is false.", "Контрприклад знайдено. Твердження хибне.", "Контрпример найден. Утверждение неверно."],
  premise: ["First make sure your number is divisible by #.", "Спершу переконайся, що твоє число ділиться на #.", "Сначала убедись, что твоё число делится на #."],
  refuted: ["One number that meets the conditions and fails the last test is enough to disprove “every”.", "Досить одного числа, яке виконує умови, але не проходить останню перевірку, щоб спростувати слово «кожне».", "Достаточно одного числа, которое выполняет условия, но не проходит последнюю проверку, чтобы опровергнуть слово «любое»."],
  pattern: ["Which digits make this number divisible by #? Find them all.", "З якими цифрами це число ділиться на #? Знайди їх усі.", "С какими цифрами это число делится на #? Найди их все."],
  condition: ["When is a positive whole number ending in # divisible by @?", "Коли натуральне число, що закінчується на #, ділиться на @?", "Когда натуральное число, которое заканчивается на #, делится на @?"],
  always: ["Always", "Завжди", "Всегда"],
  sometimes: ["Sometimes", "Іноді", "Иногда"],
  never: ["Never", "Ніколи", "Никогда"],
  step: ["First mistake · Step", "Перша помилка · Крок", "Первая ошибка · Шаг"],
  option: ["Method", "Спосіб", "Способ"],
  choice: ["Check your choice again. Does it hold for the whole question?", "Перевір свій вибір ще раз. Чи враховано всі умови?", "Проверь свой выбор ещё раз. Все ли условия учтены?"],
  earliest: ["Read in order. Where does the reasoning first go wrong?", "Читай по черзі. Де вперше з’являється помилка?", "Читай по порядку. Где впервые появляется ошибка?"],
  insufficient: ["A true fact may not prove the conclusion. Check what your method actually shows.", "Правильного факту може бути замало. Перевір, що саме доводить твій спосіб.", "Верного факта может быть недостаточно. Проверь, что именно доказывает твой способ."],
  reason: ["Your answer works. Look again at the reason.", "Відповідь підходить. Ще раз обміркуй пояснення.", "Ответ подходит. Ещё раз обдумай объяснение."],
  proof: ["Why it works", "Чому це так", "Почему это так"],
  excluded: ["Cannot go first", "Не може стояти першою", "Не может стоять первой"],
  allChecked: ["We checked each digit once.", "Перевірили кожну цифру по одному разу.", "Проверили каждую цифру по одному разу."],
  oneExample: ["One counterexample", "Один із контрприкладів", "Один из контрпримеров"],
  claimLabel: ["Claim", "Твердження", "Утверждение"],
  yourNumber: ["Your number", "Твоє число", "Твоё число"],
  pair: ["The ending is the same. One number works and the other does not.", "Остання цифра однакова. Одне число підходить, а інше ні.", "Последняя цифра одна и та же. Одно число подходит, а другое нет."],
  tens: ["Each whole ten is divisible by #. The last digit alone decides for every such number.", "Кожен десяток ділиться на #. Тому для всіх таких чисел усе вирішує остання цифра.", "Каждый десяток делится на #. Поэтому для всех таких чисел всё решает последняя цифра."],
  testTen: ["Every full ten divides evenly by #. Check only the units.", "Кожен повний десяток ділиться на #. Перевіряю лише одиниці.", "Каждый полный десяток делится на #. Проверяю только единицы."],
  testPair: ["# and @ end alike but give different results.", "# і @ закінчуються однаково, але дають різні результати.", "# и @ заканчиваются одинаково, но дают разные результаты."],
  oneTest: ["I only checked #. One example always proves the rule.", "Перевіряю лише #. Один приклад завжди доводить правило.", "Проверяю только #. Один пример всегда доказывает правило."],
} as const satisfies Record<string, Line>;

export function reasonWords(locale: Locale) {
  return (key: keyof typeof words, a: string | number = "", b: string | number = "") =>
    words[key][languageIndex[locale]].replace("#", String(a)).replace("@", String(b));
}
