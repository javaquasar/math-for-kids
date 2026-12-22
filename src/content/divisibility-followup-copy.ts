import { navigationLabels } from "./divisibility-navigation-copy";
import type { Locale } from "./publication";

const editions = { en: 0, uk: 1, ru: 2 };
const words = {
  invite: ["Try one more number?", "Спробуєш ще одне число?", "Попробуешь ещё одно число?"],
  missing: ["A divisor was missing. Try checking each choice in turn on a new number.", "Бракує дільника. На новому числі перевір кожен варіант по черзі.", "Не все делители найдены. Проверь каждый вариант по очереди на новом числе."],
  extra: ["One of your choices did not fit. Try spotting which choices to leave out on a new number.", "Серед вибраних чисел є зайве. Спробуй визначити, які варіанти пропустити в новому прикладі.", "Среди выбранных чисел есть лишнее. Попробуй определить, какие варианты пропустить в новом примере."],
  rule: ["The rule you chose tests a different divisor. Try both tests on the same new number.", "Вибрана ознака стосується іншого дільника. Перевір одне нове число за обома ознаками.", "Выбранный признак относится к другому делителю. Проверь одно новое число по обоим признакам."],
  start: ["Try it", "Спробувати", "Попробовать"],
  skip: ["Skip", "Пропустити", "Пропустить"],
  label: navigationLabels.label,
  select: ["Choose all the divisors of this number from the list.", "Вибери зі списку всі дільники цього числа.", "Выбери из списка все делители этого числа."],
  compare: ["Check this number two ways.", "Перевір число двома способами.", "Проверь число двумя способами."],
  both: ["Choose Yes or No for each test.", "Вибери «Так» або «Ні» для кожної ознаки.", "Выбери «Да» или «Нет» для каждого признака."],
  more: ["Your choices fit. Test the other numbers too.", "Твій вибір підходить. Перевір і решту чисел.", "Выбранные числа подходят. Проверь и остальные."],
  fewer: ["Check your choices again. At least one does not fit.", "Перевір вибрані числа ще раз. Принаймні одне не підходить.", "Проверь выбранные числа ещё раз. Хотя бы одно не подходит."],
  recheck: ["Test each divisor separately. Do both of your answers fit?", "Перевір кожен дільник окремо. Чи підходять обидві відповіді?", "Проверь каждый делитель отдельно. Подходят ли оба ответа?"],
  shared: ["Both rules need divisibility by #. This number passes that test.", "За обома ознаками число має ділитися на #. Цю перевірку воно проходить.", "Для обоих признаков число должно делиться на #. Эту проверку оно проходит."],
  contrast: ["Which check makes the difference?", "Яка перевірка вирішальна?", "Какая проверка решающая?"],
  passes: ["@ is divisible by #.", "@ ділиться на #.", "@ делится на #."],
  fails: ["@ is not divisible by #.", "@ не ділиться на #.", "@ не делится на #."],
  calculations: ["See the calculation", "Переглянути обчислення", "Посмотреть вычисления"],
  result: ["How the tests work", "Як працюють ознаки", "Как работают признаки"],
  back: ["Back to #", "Повернутися до #", "Вернуться к #"],
  saved: ["Your original answer stays in place. Going back clears this extra exercise.", "Твоя перша відповідь залишиться. Коли повернешся, ця вправа зникне.", "Твой первый ответ сохранится. Когда вернёшься, этот пример исчезнет."],
} as const satisfies Record<string, readonly [string, string, string]>;

export const followUpWording = (locale: Locale) => (key: keyof typeof words, value?: number, operand = "") =>
  words[key][editions[locale]].replace("#", String(value)).replace("@", operand);
