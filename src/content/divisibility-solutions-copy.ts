import type { Locale } from "./publication";

const editions = { en: 0, uk: 1, ru: 2 };
const words = {
  title: ["Find every number from # to @, including both ends.", "Знайди всі числа від # до @ включно.", "Найди все числа от # до @ включительно."],
  endingLabel: ["Last digit", "Остання цифра", "Последняя цифра"],
  testsLabel: ["Divisible by", "Ділиться на", "Делится на"],
  number: ["Add one number at a time", "Додавай по одному числу", "Добавляй по одному числу"],
  add: ["Add", "Додати", "Добавить"],
  none: ["No solutions", "Немає розв’язків", "Нет решений"],
  remove: ["Remove #", "Прибрати #", "Убрать #"],
  list: ["Your numbers", "Твої числа", "Твои числа"],
  edit: ["Edit my answer", "Змінити відповідь", "Изменить ответ"],
  format: ["Enter four digits (0–9). The first digit cannot be 0.", "Введи чотири цифри (0–9). Перша цифра не може бути нулем.", "Введи четыре цифры (0–9). Первая цифра не может быть нулём."],
  range: ["Stay between # and @, including both ends.", "Число має бути від # до @ включно.", "Число должно быть от # до @ включительно."],
  duplicate: ["# is already on your list. Use each number once.", "Число # вже є у списку. Запиши кожне число лише раз.", "Число # уже есть в списке. Запиши каждое число только один раз."],
  ending: ["Check the last digit of #. It should be @.", "Перевір останню цифру числа #. Має бути @.", "Проверь последнюю цифру числа #. Нужна цифра @."],
  divisor: ["Check # again. Does it divide evenly by @?", "Перевір число # ще раз. Чи ділиться воно на @?", "Проверь число # ещё раз. Делится ли оно на @?"],
  empty: ["Enter a number or choose “No solutions”.", "Введи число або вибери «Немає розв’язків».", "Введи число или выбери «Нет решений»."],
  conflict: ["Choose either a list or “No solutions”.", "Залиш список або вибери «Немає розв’язків».", "Оставь список или выбери «Нет решений»."],
  missing: ["Everything on your list fits. Check for more with the same last digit.", "Усе в списку підходить. Пошукай ще числа з тією самою останньою цифрою.", "Всё в списке подходит. Поищи ещё числа с той же последней цифрой."],
  notEmpty: ["At least one number fits. Look again at the numbers ending in #.", "Є принаймні один розв’язок. Перевір числа із цифрою # в кінці.", "Есть хотя бы одно решение. Проверь числа с цифрой # на конце."],
  overlap: ["If a number is divisible by #, it is also divisible by @. You can skip the test for @.",
    "Якщо число ділиться на #, то воно ділиться й на @. Перевірку на @ можна пропустити.",
    "Если число делится на #, оно делится и на @. Проверку на @ можно пропустить."],
  independent: ["None of these divisors is a multiple of another. Keep the last digit in mind as you check each number.",
    "Жоден дільник не кратний іншому. Зважай на останню цифру під час кожної перевірки.",
    "Ни один делитель не кратен другому. При каждой проверке учитывай последнюю цифру."],
  compareTitle: ["What if we widen the range?", "А якщо розширити межі?", "А если расширить границы?"],
  adjacent: ["# and @ both work, but they lie just outside the range.",
    "Числа # і @ підходять, але вони за межами проміжку.",
    "Числа # и @ подходят, но находятся за границами промежутка."],
  contrast: ["Now try a different condition. Can a number ending in # be divisible by @ and %? No. It is odd, so it cannot pass the test for @ in any range.",
    "А тепер інша умова. Чи може число, що закінчується на #, ділитися на @ і %? Ні. Воно непарне, тому не ділиться на @ за будь-яких меж.",
    "Теперь другое условие. Может ли число с последней цифрой # делиться на @ и %? Нет. Оно нечётное, поэтому не делится на @ при любых границах."],
  proof: ["How do we know we checked them all?", "Звідки знаємо, що перевірили всі числа?", "Как убедиться, что мы ничего не пропустили?"],
  method: ["# is the first number in the range ending in @. Adding 10 each time finds every number with that ending, up to %.", "Перше число в цих межах із цифрою @ в кінці — #. Додаємо щоразу 10 і знаходимо всі такі числа до % включно.", "Первое число в этих границах с цифрой @ на конце — #. Прибавляем по 10 и находим все такие числа до % включительно."],
  compare: ["Keep only numbers that pass every test. Open a row to see the calculations.", "Залиш тільки числа, що пройшли всі перевірки. Відкрий рядок, щоб побачити обчислення.", "Оставь только числа, которые прошли все проверки. Открой строку, чтобы увидеть вычисления."],
  impossible: ["Every number in this list fails at least one test. Open a row to see why.", "Кожне число в цьому списку не проходить хоча б одну перевірку. Відкрий рядок, щоб побачити чому.", "Каждое число в этом списке не проходит хотя бы одну проверку. Открой строку, чтобы узнать почему."],
} as const satisfies Record<string, readonly [string, string, string]>;

export const solutionWording = (locale: Locale) => (key: keyof typeof words, ...values: (string | number)[]) =>
  words[key][editions[locale]].replace(/[#@%]/g, marker => String(values["#@%".indexOf(marker)]));
