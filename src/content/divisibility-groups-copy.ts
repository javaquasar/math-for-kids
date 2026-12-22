import type { Locale } from "./publication";

const editions = { en: 0, uk: 1, ru: 2 };
const words = {
  notSaved: ["This edit was not saved.", "Цю зміну не збережено.", "Это изменение не сохранилось."],
  acceptedValue: ["Saved value", "Збережене значення", "Сохранённое значение"],
  emptyValue: ["Empty", "Порожньо", "Пусто"],
  alreadyChanged: ["You can discard this edit and keep the saved answer.", "Можеш відкинути цю зміну й залишити збережену відповідь.", "Можешь отменить это изменение и оставить сохранённый ответ."],
  anotherQuestion: ["This edit belongs to another question or language.", "Ця відповідь з іншого завдання або іншою мовою.", "Этот ответ относится к другому заданию или написан на другом языке."],
  reapply: ["Use my edit", "Внести мою зміну", "Внести моё изменение"],
  discard: ["Discard this edit", "Відкинути цю зміну", "Отменить это изменение"],
  title: ["Make full groups of counters", "Склади повні групи з фішок", "Собери полные группы из фишек"],
  total: ["Counters in all", "Усього фішок", "Всего фишек"],
  size: ["In each group", "У кожній групі", "В каждой группе"],
  instruction: ["Start with # each time. Enter 0 if no change is needed.", "Щоразу починай із числа #. Якщо нічого змінювати не треба, введи 0.", "Каждый раз начинай с числа #. Если ничего менять не нужно, введи 0."],
  loose: ["How many are left outside full groups?", "Скільки фішок залишиться поза повними групами?", "Сколько фишек останется вне полных групп?"],
  remove: ["What is the least you can take away to leave only full groups?", "Скільки щонайменше треба забрати, щоб залишилися лише повні групи?", "Сколько фишек нужно убрать как минимум, чтобы остались только полные группы?"],
  add: ["What is the least you can add to make all groups full?", "Скільки щонайменше треба додати, щоб усі групи стали повними?", "Сколько фишек нужно добавить как минимум, чтобы все группы стали полными?"],
  outside: ["Outside the groups", "Поза групами", "Вне групп"],
  minus: ["Take away", "Забрати", "Убрать"],
  plus: ["Add", "Додати", "Добавить"],
  empty: ["Enter a number in this box. Zero is allowed.", "Введи число в це поле. Можна ввести 0.", "Введи число в это поле. Можно ввести 0."],
  format: ["Enter 0 or a whole number up to 999. Use digits 0–9 without spaces or a leading zero.", "Введи 0 або ціле число до 999. Використовуй цифри 0–9 без пробілів і нуля на початку.", "Введи 0 или целое число до 999. Используй цифры 0–9 без пробелов и нуля в начале."],
  tooMany: ["With # or more counters you can still make a full group.", "Порівняй із розміром групи (#). Чи вистачить фішок на ще одну групу?", "Сравни с размером группы (#). Хватит ли фишек ещё на одну группу?"],
  countAgain: ["Make as many full groups as you can. Count only the counters left outside.", "Склади якнайбільше повних груп. Полічи лише фішки поза ними.", "Собери как можно больше полных групп. Посчитай только фишки вне них."],
  takeAgain: ["Take away just the counters outside the full groups.", "Забери лише ті фішки, що не ввійшли до повних груп.", "Убери только те фишки, которые не вошли в полные группы."],
  fillAgain: ["Count the empty spaces in the unfinished group.", "Полічи вільні місця в неповній групі.", "Посчитай свободные места в неполной группе."],
  smallerRemove: ["The groups are full. Can you take away fewer counters?", "Усі групи повні. Чи можна забрати менше фішок?", "Все группы полные. Можно ли убрать меньше фишек?"],
  smallerAdd: ["The groups are full. Can you add fewer counters?", "Усі групи повні. Чи можна додати менше фішок?", "Все группы полные. Можно ли добавить меньше фишек?"],
  exact: ["The groups are already full. Do you need to change anything?", "Групи вже повні. Чи треба щось змінювати?", "Группы уже полные. Нужно ли что-то менять?"],
  swapped: ["Check the two directions. Take away the loose counters or fill the empty spaces.", "Перевір, де забрати, а де додати. Забери зайві фішки або заповни вільні місця.", "Проверь, где убрать, а где добавить. Убери лишние фишки или заполни свободные места."],
  solution: ["Two ways to make full groups", "Два способи скласти повні групи", "Два способа собрать полные группы"],
  noChange: ["All groups are full. Both changes are zero.", "Усі групи повні. Обидві зміни дорівнюють нулю.", "Все группы полные. В обоих случаях изменение равно нулю."],
  model: ["Full groups · #. Counters per group · @. Loose counters · %. Empty spaces · ~.", "Повних груп · #. Фішок у групі · @. Поза групами · %. Вільних місць · ~.", "Полных групп · #. Фишек в группе · @. Вне групп · %. Свободных мест · ~."],
  explain: ["Take away the loose counters or fill the empty spaces. A smaller change would still leave one group unfinished.", "Забери фішки поза повними групами або заповни вільні місця. Якщо забрати або додати менше фішок, одна група залишиться неповною.", "Убери фишки вне полных групп или заполни свободные места. Если убрать или добавить меньше фишек, одна группа останется неполной."],
  edit: ["Fix my number", "Виправити число", "Исправить число"],
} as const satisfies Record<string, readonly [string, string, string]>;

export const groupWording = (locale: Locale) => (key: keyof typeof words, ...values: number[]) =>
  words[key][editions[locale]].replace(/[#@%~]/g, marker => String(values["#@%~".indexOf(marker)]));
