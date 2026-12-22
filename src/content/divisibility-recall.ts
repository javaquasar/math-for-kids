import type { Locale } from "./publication";
import type { Divisor } from "../math/divisibility";

const index = { en: 0, uk: 1, ru: 2 };
const words = {
  open: ["Try from memory", "Пригадай самостійно", "Вспомни самостоятельно"],
  choose: ["What will you recall?", "Що пригадаємо?", "Что вспомним?"],
  groups: ["Total in groups", "Скільки всього", "Сколько всего"],
  rule: ["Test for #", "Ознака подільності на #", "Признак делимости на #"],
  say: ["How can you tell whether a number is divisible by #? Say your rule or write it on paper before looking.", "Як дізнатися, чи ділиться число на #? Скажи правило або запиши його на папері, а потім перевір.", "Как узнать, делится ли число на #? Произнеси правило или запиши его на бумаге, а затем проверь."],
  said: ["I have my rule", "Моя відповідь готова", "У меня есть ответ"],
  compare: ["Compare with your rule. Did you include every condition?", "Порівняй зі своїм правилом. Чи всі умови враховано?", "Сравни со своим правилом. Все ли условия учтены?"],
  apply: ["Try a new number", "Спробуй інше число", "Попробуй другое число"],
  rebuild: ["Which two signs give the total? Use each box to write one sign.", "Які два знаки дадуть загальну кількість? Впиши по одному знаку в кожне віконце.", "Какие два знака дадут общее количество? Впиши по одному знаку в каждое окошко."],
  single: ["There are # boxes of @ pencils each and % loose pencil. How many pencils are there in all?", "Коробок — #, у кожній по @ олівців, окремо ще % олівець. Скільки всього олівців?", "Коробок — #, в каждой по @ карандашей, отдельно ещё % карандаш. Сколько всего карандашей?"],
  story: ["There are # boxes of @ pencils each and % loose pencils. How many pencils are there in all?", "Є коробки з олівцями. Коробок — #, у кожній по @ олівців, окремо ще %. Скільки всього олівців?", "Есть коробки с карандашами. Коробок — #, в каждой по @ карандашей, отдельно ещё %. Сколько всего карандашей?"],
  sign: ["Sign #", "Знак #", "Знак #"],
  first: ["First, how many pencils are inside all the boxes? Then think about the loose ones.", "Спершу подумай, скільки олівців у всіх коробках. Потім згадай про олівці поза ними.", "Сначала подумай, сколько карандашей во всех коробках. Затем вспомни про карандаши вне коробок."],
  ruleHint: ["Think of a number that works and one that nearly works. What do you check?", "Згадай число, яке підходить, і схоже число, яке не підходить. Що перевіряєш?", "Вспомни число, которое подходит, и похожее число, которое не подходит. Что проверяешь?"],
  typeSign: ["Type a sign or tap one below.", "Впиши знак або вибери його нижче.", "Впиши знак или выбери его ниже."],
  hint: ["A small hint", "Підказка", "Подсказка"],
  blank: ["Fill in both signs first.", "Спершу впиши обидва знаки.", "Сначала впиши оба знака."],
  miss: ["Check the signs. The first two numbers tell you about full boxes. The last counts loose pencils.", "Перевір знаки. Перші два числа описують повні коробки. Останнє показує, скільки олівців лежить окремо.", "Проверь знаки. Первые два числа описывают полные коробки. Последнее показывает, сколько карандашей лежит отдельно."],
  reveal: ["Show me how", "Покажи як", "Покажи как"],
  explain: ["Multiply the number of boxes by the number in each. Add the loose pencils.", "Помнож кількість коробок на кількість олівців у кожній. Додай олівці, що лежать окремо.", "Умножь число коробок на число карандашей в каждой. Прибавь карандаши, которые лежат отдельно."],
  total: ["Total pencils", "Усього олівців", "Всего карандашей"],
  enter: ["Write a whole number.", "Впиши ціле число.", "Впиши целое число."],
  fix: ["Count every box, then include the loose pencils.", "Врахуй усі коробки, а потім і окремі олівці.", "Учти все коробки, а потом и отдельные карандаши."],
  guided: ["Practice with help", "Тренування з допомогою", "Тренировка с помощью"],
  retry: ["Start again", "Почати спочатку", "Начать сначала"],
  tryRule: ["Apply the rule to #. Is it divisible by @?", "Застосуй правило до числа #. Чи ділиться воно на @?", "Примени правило к числу #. Делится ли оно на @?"],
} as const satisfies Record<string, readonly [string, string, string]>;

export const recallWords = (locale: Locale) => (key: keyof typeof words, ...values: number[]) =>
  words[key][index[locale]].replace(/[#@%]/g, marker => String(values["#@%".indexOf(marker)]));

export const pencilCases = [
  { boxes: 3, each: 5, loose: 2 },
  { boxes: 4, each: 6, loose: 1 },
  { boxes: 5, each: 8, loose: 3 },
  { boxes: 2, each: 7, loose: 4 },
] as const;

// Vary both the outcome and the size. These are separate from the D2 demonstrations.
export const ruleCases: Record<Divisor, readonly [number, number]> = {
  2: [347, 628], 5: [615, 812], 10: [405, 730], 3: [516, 514],
  9: [725, 729], 4: [316, 318], 25: [165, 175], 50: [350, 375],
  100: [610, 600], 8: [9128, 9132], 6: [315, 318], 12: [132, 138],
  15: [305, 345], 20: [260, 250], 7: [221, 217], 11: [253, 263],
};
