import type { Locale } from "./publication";

export type ArgumentMode = "mistake" | "method";
type Triplet = readonly [string, string, string];
type Index = 0 | 1 | 2;
type Copy = { prompt: string; lines: Triplet; reasons: Triplet; explanation: string };
type ArgumentRecord = { id: string; choice: Index; reason: Index; copy: { [Language in Locale]: Copy } };

function edition(prompt: string, lines: Triplet, reasons: Triplet, explanation: string): Copy {
  return { prompt, lines, reasons, explanation };
}

const mistakes: readonly ArgumentRecord[] = [
  {
    id: "mistake-4316-6", choice: 2, reason: 1,
    copy: {
      en: edition("Is 4316 divisible by 6? Find the first flawed step.",
        ["4316 ends in 6, so it is even.", "The last two digits are 16, which is divisible by 4.", "4316 is even and divisible by 4, so it is divisible by 6."],
        ["The final digit alone decides divisibility by 6.", "The argument also needs a check for divisibility by 3.", "The last two digits do not pass the test for 4."],
        "The first two steps are correct. To divide evenly by 6, a number must divide evenly by both 2 and 3. Here 4 + 3 + 1 + 6 = 14, so 4316 fails the test for 3 and is not divisible by 6."),
      uk: edition("Чи ділиться 4316 на 6 націло? Знайди перший помилковий крок.",
        ["4316 закінчується на 6, тому це парне число.", "Останні дві цифри утворюють число 16, яке ділиться на 4.", "4316 парне й ділиться на 4, тому воно ділиться на 6."],
        ["Для подільності на 6 достатньо останньої цифри.", "Треба ще перевірити подільність на 3.", "Останні дві цифри не задовольняють ознаку подільності на 4."],
        "Перші два кроки правильні. Щоб ділитися на 6, число має ділитися і на 2, і на 3. Тут 4 + 3 + 1 + 6 = 14. Число 4316 не ділиться на 3, а отже, і на 6."),
      ru: edition("Делится ли 4316 на 6 нацело? Найди первый ошибочный шаг.",
        ["4316 оканчивается на 6, поэтому это чётное число.", "Последние две цифры образуют число 16, которое делится на 4.", "4316 чётное и делится на 4, поэтому оно делится на 6."],
        ["Для делимости на 6 достаточно последней цифры.", "Нужно ещё проверить делимость на 3.", "Последние две цифры не удовлетворяют признаку делимости на 4."],
        "Первые два шага верны. Чтобы делиться на 6, число должно делиться и на 2, и на 3. Здесь 4 + 3 + 1 + 6 = 14. Число 4316 не делится на 3, а значит, и на 6."),
    },
  },
  {
    id: "mistake-7312-8", choice: 0, reason: 2,
    copy: {
      en: edition("Is 7312 divisible by 8? Find the first flawed step.",
        ["To test 7312 for divisibility by 8, check only the last two digits.", "The last two digits make 12, and 12 is not divisible by 8.", "So 7312 is not divisible by 8."],
        ["The check for 8 uses only the last digit.", "The digits 1 and 2 should be added before testing.", "The check for 8 uses the last three digits."],
        "The first step uses too few digits. Thousands divide evenly by 8. The last three digits make 312, and 312 = 39 × 8, so 7312 is divisible by 8."),
      uk: edition("Чи ділиться 7312 на 8 націло? Знайди перший помилковий крок.",
        ["Щоб перевірити подільність 7312 на 8, достатньо двох останніх цифр.", "Дві останні цифри утворюють 12, а 12 не ділиться на 8.", "Отже, 7312 не ділиться на 8."],
        ["Для перевірки подільності на 8 потрібна лише остання цифра.", "Перед перевіркою треба додати цифри 1 і 2.", "Для перевірки подільності на 8 потрібні три останні цифри."],
        "На першому кроці враховано замало цифр. Будь-яка кількість тисяч ділиться на 8. Три останні цифри утворюють 312. Оскільки 312 = 39 × 8, то 7312 ділиться на 8."),
      ru: edition("Делится ли 7312 на 8 нацело? Найди первый ошибочный шаг.",
        ["Чтобы проверить делимость 7312 на 8, достаточно двух последних цифр.", "Две последние цифры образуют 12, а 12 не делится на 8.", "Значит, 7312 не делится на 8."],
        ["Для проверки делимости на 8 нужна только последняя цифра.", "Перед проверкой нужно сложить цифры 1 и 2.", "Для проверки делимости на 8 нужны три последние цифры."],
        "На первом шаге учли слишком мало цифр. Любое число полных тысяч делится на 8. Три последние цифры образуют 312. Так как 312 = 39 × 8, число 7312 делится на 8."),
    },
  },
  {
    id: "mistake-5265-9", choice: 1, reason: 0,
    copy: {
      en: edition("Is 5265 divisible by 9? Find the first flawed step.",
        ["Check divisibility by 9 by adding the digits of 5265.", "5 + 2 + 6 + 5 = 27.", "27 is divisible by 9, so 5265 is divisible by 9."],
        ["Adding the four digits gives a different total.", "Only digits in alternating places should be added.", "A two-digit total cannot be tested for divisibility by 9."],
        "The error is in the addition. In fact, 5 + 2 + 6 + 5 = 18, and 18 = 2 × 9. The conclusion happens to be true because the correct total also divides evenly by 9."),
      uk: edition("Чи ділиться 5265 на 9 націло? Знайди перший помилковий крок.",
        ["Щоб перевірити подільність на 9, додамо всі цифри числа 5265.", "5 + 2 + 6 + 5 = 27.", "27 ділиться на 9, тому 5265 ділиться на 9."],
        ["Якщо додати чотири цифри, вийде інше число.", "Додавати треба лише цифри через одну.", "Двоцифровий результат не можна перевіряти на подільність на 9."],
        "Помилка в додаванні. Насправді 5 + 2 + 6 + 5 = 18, а 18 = 2 × 9. Висновок випадково правильний, бо справжній результат додавання теж ділиться на 9."),
      ru: edition("Делится ли 5265 на 9 нацело? Найди первый ошибочный шаг.",
        ["Чтобы проверить делимость на 9, сложим все цифры числа 5265.", "5 + 2 + 6 + 5 = 27.", "27 делится на 9, поэтому 5265 делится на 9."],
        ["Если сложить четыре цифры, получится другое число.", "Складывать нужно только цифры через одну.", "Двузначный результат нельзя проверять на делимость на 9."],
        "Ошибка в сложении. На самом деле 5 + 2 + 6 + 5 = 18, а 18 = 2 × 9. Вывод случайно верен, потому что правильный результат сложения тоже делится на 9."),
    },
  },
  {
    id: "mistake-3129-7", choice: 0, reason: 1,
    copy: {
      en: edition("Is 3129 divisible by 7? Find the first flawed step.",
        ["To test 3129 for 7, subtract the last digit once from the number formed by the other digits.", "312 − 9 = 303.", "303 is not divisible by 7, so 3129 is not divisible by 7."],
        ["Subtracting the last digit once works if that digit is even.", "This test subtracts twice the last digit.", "This test adds all four digits of the original number."],
        "The subtraction in the first step needs double the final digit. Then 312 − 2 × 9 = 294. Applying the same test gives 29 − 2 × 4 = 21. Since 21 = 3 × 7, the original number is divisible by 7."),
      uk: edition("Чи ділиться 3129 на 7 націло? Знайди перший помилковий крок.",
        ["Для перевірки подільності 3129 на 7 віднімемо останню цифру від числа, утвореного іншими цифрами.", "312 − 9 = 303.", "303 не ділиться на 7, тому 3129 теж не ділиться на 7."],
        ["Віднімати останню цифру один раз можна, якщо вона парна.", "За цією ознакою віднімають подвоєну останню цифру.", "За цією ознакою додають усі чотири цифри початкового числа."],
        "На першому кроці треба відняти подвоєну останню цифру. Тоді 312 − 2 × 9 = 294. Повторимо перевірку й отримаємо 29 − 2 × 4 = 21. Оскільки 21 = 3 × 7, початкове число ділиться на 7."),
      ru: edition("Делится ли 3129 на 7 нацело? Найди первый ошибочный шаг.",
        ["Для проверки делимости 3129 на 7 вычтем последнюю цифру из числа, образованного другими цифрами.", "312 − 9 = 303.", "303 не делится на 7, поэтому 3129 тоже не делится на 7."],
        ["Вычитать последнюю цифру один раз можно, если она чётная.", "По этому признаку вычитают удвоенную последнюю цифру.", "По этому признаку складывают все четыре цифры исходного числа."],
        "На первом шаге нужно вычесть удвоенную последнюю цифру. Тогда 312 − 2 × 9 = 294. Повторим проверку и получим 29 − 2 × 4 = 21. Так как 21 = 3 × 7, исходное число делится на 7."),
    },
  },
  {
    id: "mistake-4620-24", choice: 2, reason: 0,
    copy: {
      en: edition("Is 4620 divisible by 24? Find the first flawed step.",
        ["4620 ends in 20, which is divisible by 4.", "4620 is even and 4 + 6 + 2 + 0 = 12, so 4620 is divisible by 6.", "It is divisible by both 4 and 6, so it is divisible by 4 × 6 = 24."],
        ["The checks for 4 and 6 overlap because both include divisibility by 2.", "Since both checks pass, multiplying their divisors is always valid.", "The final zero rules out divisibility by 24."],
        "Passing both checks guarantees divisibility by 12, the smallest common multiple of 4 and 6. The checks overlap at 2. Here 4620 = 24 × 192 + 12, so passing these two checks does not prove divisibility by 24."),
      uk: edition("Чи ділиться 4620 на 24 націло? Знайди перший помилковий крок.",
        ["Дві останні цифри числа 4620 утворюють 20, яке ділиться на 4.", "4620 парне й 4 + 6 + 2 + 0 = 12, тому 4620 ділиться на 6.", "Число ділиться і на 4, і на 6, отже, ділиться на 4 × 6 = 24."],
        ["Обидві ознаки враховують подільність на 2, тому вони частково збігаються.", "Якщо обидві перевірки пройдено, дільники завжди можна перемножити.", "Нуль наприкінці виключає подільність на 24."],
        "Обидві перевірки разом гарантують подільність на 12, бо це найменше спільне кратне 4 і 6. Обидві враховують подільність на 2. Тут 4620 = 24 × 192 + 12, тому 4620 не ділиться на 24."),
      ru: edition("Делится ли 4620 на 24 нацело? Найди первый ошибочный шаг.",
        ["Две последние цифры числа 4620 образуют 20, которое делится на 4.", "4620 чётное и 4 + 6 + 2 + 0 = 12, поэтому 4620 делится на 6.", "Число делится и на 4, и на 6, значит, делится на 4 × 6 = 24."],
        ["Оба признака учитывают делимость на 2, поэтому они частично совпадают.", "Если обе проверки пройдены, делители всегда можно перемножить.", "Ноль в конце исключает делимость на 24."],
        "Обе проверки вместе гарантируют делимость на 12, потому что это наименьшее общее кратное 4 и 6. Обе учитывают делимость на 2. Здесь 4620 = 24 × 192 + 12, поэтому 4620 не делится на 24."),
    },
  },
  {
    id: "mistake-3487-11", choice: 1, reason: 2,
    copy: {
      en: edition("Is 3487 divisible by 11? Find the first flawed step.",
        ["Adding digits in alternating places gives 3 + 8 = 11 and 4 + 7 = 11.", "Add the two totals to test for divisibility by 11.", "11 + 11 = 22, so 3487 is divisible by 11."],
        ["Both alternating totals must be single-digit numbers.", "The two totals must be placed side by side to make one number.", "The test uses the difference between the two totals."],
        "The two alternating totals are right, but the test subtracts them. Here 11 − 11 = 0, which passes the test for 11. The conclusion is right even though adding the totals was the wrong method."),
      uk: edition("Чи ділиться 3487 на 11 націло? Знайди перший помилковий крок.",
        ["Додаючи цифри через одну, отримуємо 3 + 8 = 11 і 4 + 7 = 11.", "Додамо обидва результати, щоб перевірити подільність на 11.", "11 + 11 = 22, тому 3487 ділиться на 11."],
        ["Обидва результати додавання мають бути одноцифровими.", "Два результати треба записати поруч як одне число.", "Для перевірки потрібна різниця між двома результатами."],
        "Обидва результати додавання правильні. Для перевірки потрібна їхня різниця. Тут 11 − 11 = 0, тож число ділиться на 11. Висновок правильний, хоча додавати два результати було помилкою."),
      ru: edition("Делится ли 3487 на 11 нацело? Найди первый ошибочный шаг.",
        ["Складывая цифры через одну, получаем 3 + 8 = 11 и 4 + 7 = 11.", "Сложим оба результата, чтобы проверить делимость на 11.", "11 + 11 = 22, поэтому 3487 делится на 11."],
        ["Оба результата сложения должны быть однозначными.", "Два результата нужно записать рядом как одно число.", "Для проверки нужна разность между двумя результатами."],
        "Оба результата сложения верны. Для проверки нужна их разность. Здесь 11 − 11 = 0, поэтому число делится на 11. Вывод верен, хотя складывать два результата было ошибкой."),
    },
  },
];

const methods: readonly ArgumentRecord[] = [
  {
    id: "method-2745-15", choice: 1, reason: 2,
    copy: {
      en: edition("2745 is divisible by 15. Choose a method that proves it.",
        ["2745 ends in 5, so it passes the test for 5.", "2745 ends in 5. The digit total is 18, a multiple of 3.", "Adding the digits gives 18, so 2745 passes the test for 3."],
        ["A final 5 is enough by itself to prove divisibility by 15.", "A test for 3 alone proves divisibility by 15.", "The tests for 3 and 5 together cover divisibility by 15."],
        "The final 5 shows that 2745 is divisible by 5. Also, 2 + 7 + 4 + 5 = 18, which shows divisibility by 3. Since 3 and 5 have no shared divisor greater than 1, the two checks together prove divisibility by 3 × 5 = 15."),
      uk: edition("2745 ділиться на 15. Вибери спосіб, який це доводить.",
        ["2745 закінчується на 5, тому ділиться на 5.", "2745 закінчується на 5. Якщо додати цифри, отримаємо 18, кратне 3.", "Якщо додати цифри, отримаємо 18, тож 2745 ділиться на 3."],
        ["Останньої цифри 5 достатньо, щоб довести подільність на 15.", "Для подільності на 15 достатньо перевірки подільності на 3.", "Разом ознаки подільності на 3 і на 5 доводять подільність на 15."],
        "Остання цифра 5 показує, що 2745 ділиться на 5. Крім того, 2 + 7 + 4 + 5 = 18, тож число ділиться на 3. Числа 3 і 5 не мають спільного дільника, більшого за 1. Тому обидві перевірки разом доводять подільність на 3 × 5 = 15."),
      ru: edition("2745 делится на 15. Выбери способ, который это доказывает.",
        ["2745 оканчивается на 5, поэтому делится на 5.", "2745 оканчивается на 5. Если сложить цифры, получится 18, кратное 3.", "Если сложить цифры, получится 18, поэтому 2745 делится на 3."],
        ["Последней цифры 5 достаточно, чтобы доказать делимость на 15.", "Для делимости на 15 достаточно проверки делимости на 3.", "Вместе признаки делимости на 3 и на 5 доказывают делимость на 15."],
        "Последняя цифра 5 показывает, что 2745 делится на 5. Кроме того, 2 + 7 + 4 + 5 = 18, значит, число делится на 3. У чисел 3 и 5 нет общего делителя больше 1. Поэтому обе проверки вместе доказывают делимость на 3 × 5 = 15."),
    },
  },
  {
    id: "method-8175-25", choice: 2, reason: 0,
    copy: {
      en: edition("8175 is divisible by 25. Choose a method that proves it.",
        ["8175 ends in 5, so it passes the test for 5.", "8175 is 8000 + 175, and 8000 divides evenly by 25.", "The last two digits make 75, which is 3 × 25."],
        ["Every hundred divides evenly by 25, so the last two digits decide the test.", "Every number ending in 5 is divisible by 25.", "If one part of a sum divides evenly by 25, the whole sum does."],
        "Since 100 = 4 × 25, the whole hundreds in 8175 divide evenly by 25. The last two digits make 75, and 75 = 3 × 25. Both parts divide evenly by 25, so the entire number does."),
      uk: edition("8175 ділиться на 25. Вибери спосіб, який це доводить.",
        ["8175 закінчується на 5, тому ділиться на 5.", "8175 дорівнює 8000 + 175, а 8000 ділиться на 25.", "Останні дві цифри утворюють 75, тобто 3 × 25."],
        ["Будь-яка кількість сотень ділиться на 25, тому вирішальними є дві останні цифри.", "Будь-яке число, що закінчується на 5, ділиться на 25.", "Якщо один доданок ділиться на 25, то й увесь результат додавання ділиться на 25."],
        "Оскільки 100 = 4 × 25, цілі сотні числа 8175 діляться на 25. Останні дві цифри утворюють 75, і 75 = 3 × 25. Обидві частини діляться на 25, тож і все число ділиться на 25."),
      ru: edition("8175 делится на 25. Выбери способ, который это доказывает.",
        ["8175 оканчивается на 5, поэтому делится на 5.", "8175 равно 8000 + 175, а 8000 делится на 25.", "Две последние цифры образуют 75, то есть 3 × 25."],
        ["Любое число полных сотен делится на 25, поэтому проверку решают две последние цифры.", "Любое число, которое оканчивается на 5, делится на 25.", "Если одно слагаемое делится на 25, то и весь результат сложения делится на 25."],
        "Так как 100 = 4 × 25, полные сотни числа 8175 делятся на 25. Две последние цифры образуют 75, и 75 = 3 × 25. Обе части делятся на 25, значит, и всё число делится на 25."),
    },
  },
  {
    id: "method-2728-11", choice: 0, reason: 1,
    copy: {
      en: edition("2728 is divisible by 11. Choose a method that proves it.",
        ["The alternating totals are 4 and 15. Their difference is 11.", "Split the digits into 27 and 28. These differ by 1.", "Adding all the digits gives 19. Its last digit is 9."],
        ["The first two digits and last two digits must make consecutive numbers.", "The difference between the alternating totals must divide evenly by 11.", "A total ending in 9 passes the test for 11."],
        "Use the totals for digits in alternating places. We get 2 + 2 = 4 and 7 + 8 = 15. Their difference is 15 − 4 = 11, which divides evenly by 11. This proves divisibility by 11."),
      uk: edition("2728 ділиться на 11. Вибери спосіб, який це доводить.",
        ["Якщо додати цифри через одну, отримаємо 4 і 15. Їхня різниця — 11.", "Розділимо запис на 27 і 28. Ці числа відрізняються на 1.", "Додаємо всі цифри й отримуємо 19. Воно закінчується на 9."],
        ["Перші дві й останні дві цифри мають утворювати сусідні числа.", "Різниця між результатами додавання цифр через одну має ділитися на 11.", "Результат, що закінчується на 9, задовольняє ознаку подільності на 11."],
        "Додаємо цифри через одну окремо для кожної групи. Маємо 2 + 2 = 4 і 7 + 8 = 15. Різниця 15 − 4 = 11 ділиться на 11, тому 2728 теж ділиться на 11."),
      ru: edition("2728 делится на 11. Выбери способ, который это доказывает.",
        ["Если сложить цифры через одну, получим 4 и 15. Их разность равна 11.", "Разделим запись на 27 и 28. Эти числа различаются на 1.", "Сложим все цифры и получим 19. Это число оканчивается на 9."],
        ["Первые две и последние две цифры должны образовывать соседние числа.", "Разность результатов сложения цифр через одну должна делиться на 11.", "Результат, который оканчивается на 9, удовлетворяет признаку делимости на 11."],
        "Складываем цифры через одну отдельно для каждой группы. Получаем 2 + 2 = 4 и 7 + 8 = 15. Разность 15 − 4 = 11 делится на 11, поэтому 2728 тоже делится на 11."),
    },
  },
  {
    id: "method-7392-4-6", choice: 2, reason: 0,
    copy: {
      en: edition("7392 is divisible by both 4 and 6. Choose a method that proves it.",
        ["The last two digits make 92, divisible by 4. That also settles the test for 6.", "7392 is even, and its digits add to 21, a multiple of 3. That settles both tests.", "92 divides evenly by 4. Also, 7392 is even and its digits add to 21, a multiple of 3."],
        ["This checks 4, and it checks both 2 and 3 for 6.", "A successful check for 4 automatically proves divisibility by 6.", "An even number divisible by 3 always divides evenly by 4."],
        "For 4, the last two digits give 92 = 23 × 4. For 6, 7392 is even and 7 + 3 + 9 + 2 = 21, which is divisible by 3. Each required test is covered."),
      uk: edition("7392 ділиться і на 4, і на 6. Вибери спосіб, який це доводить.",
        ["Останні дві цифри утворюють 92, кратне 4. Цього ж досить для подільності на 6.", "7392 парне. Якщо додати його цифри, отримаємо 21, кратне 3. Цього досить для обох перевірок.", "92 ділиться на 4. Крім того, 7392 парне, а додавання його цифр дає 21, кратне 3."],
        ["Тут перевірено подільність на 4, а для подільності на 6 перевірено і 2, і 3.", "Якщо число ділиться на 4, воно завжди ділиться на 6.", "Парне число, що ділиться на 3, завжди ділиться і на 4."],
        "Для перевірки подільності на 4 беремо останні дві цифри. Маємо 92 = 23 × 4. Для подільності на 6 перевіряємо парність і подільність на 3. Число 7392 парне, а 7 + 3 + 9 + 2 = 21 ділиться на 3. Обидві перевірки виконано."),
      ru: edition("7392 делится и на 4, и на 6. Выбери способ, который это доказывает.",
        ["Две последние цифры образуют 92, кратное 4. Этого же достаточно для делимости на 6.", "7392 чётное. Если сложить его цифры, получится 21, кратное 3. Этого достаточно для обеих проверок.", "92 делится на 4. Кроме того, 7392 чётное, а сложение его цифр даёт 21, кратное 3."],
        ["Здесь проверена делимость на 4, а для делимости на 6 проверены и 2, и 3.", "Если число делится на 4, оно всегда делится на 6.", "Чётное число, которое делится на 3, всегда делится и на 4."],
        "Для проверки делимости на 4 берём две последние цифры. Получаем 92 = 23 × 4. Для делимости на 6 проверяем чётность и делимость на 3. Число 7392 чётное, а 7 + 3 + 9 + 2 = 21 делится на 3. Обе проверки выполнены."),
    },
  },
  {
    id: "method-5832-8", choice: 0, reason: 1,
    copy: {
      en: edition("5832 is divisible by 8. Choose a method that proves it.",
        ["The last three digits make 832, which divides evenly by 8.", "The last two digits make 32, which divides evenly by 8.", "The last digit is 2, so 5832 is even."],
        ["The last two digits are enough whenever they divide evenly by 8.", "Every thousand divides evenly by 8, so only the last three digits need to be tested.", "Every even number passes the check for 8."],
        "Since 1000 = 125 × 8, the thousands can be set aside. The last three digits give 832 = 104 × 8. Together the thousands and the last three digits prove divisibility by 8."),
      uk: edition("5832 ділиться на 8. Вибери спосіб, який це доводить.",
        ["Три останні цифри утворюють 832, яке ділиться на 8.", "Дві останні цифри утворюють 32, яке ділиться на 8.", "Остання цифра — 2, тому 5832 парне."],
        ["Двох останніх цифр достатньо, якщо утворене ними число ділиться на 8.", "Будь-яка кількість тисяч ділиться на 8, тому достатньо перевірити три останні цифри.", "Кожне парне число задовольняє ознаку подільності на 8."],
        "Оскільки 1000 = 125 × 8, кількість тисяч не впливає на перевірку. Три останні цифри дають 832 = 104 × 8. Отже, обидві частини числа діляться на 8."),
      ru: edition("5832 делится на 8. Выбери способ, который это доказывает.",
        ["Три последние цифры образуют 832, которое делится на 8.", "Две последние цифры образуют 32, которое делится на 8.", "Последняя цифра — 2, поэтому 5832 чётное."],
        ["Двух последних цифр достаточно, если образованное ими число делится на 8.", "Любое число полных тысяч делится на 8, поэтому достаточно проверить три последние цифры.", "Каждое чётное число удовлетворяет признаку делимости на 8."],
        "Так как 1000 = 125 × 8, число тысяч не влияет на проверку. Три последние цифры дают 832 = 104 × 8. Значит, обе части числа делятся на 8."),
    },
  },
  {
    id: "method-3962-7", choice: 1, reason: 2,
    copy: {
      en: edition("3962 is divisible by 7. Choose a method that proves it.",
        ["Subtract the last digit once. That gives 396 − 2 = 394.", "Double the last digit before subtracting. That gives 396 − 2 × 2 = 392, which divides evenly by 7.", "Adding the digits gives 3 + 9 + 6 + 2 = 20. Use that result for the test."],
        ["Taking away the final digit once keeps the test for 7 valid.", "Adding all the digits keeps the test for 7 valid.", "Subtracting twice the last digit from the number formed by the other digits keeps the test for 7 valid."],
        "The shortened test gives 396 − 2 × 2 = 392, and 392 = 56 × 7. In fact, 3962 = 10 × 392 + 42. The extra 42 also divides evenly by 7, so this calculation proves divisibility by 7."),
      uk: edition("3962 ділиться на 7. Вибери спосіб, який це доводить.",
        ["Віднімемо останню цифру один раз. Маємо 396 − 2 = 394.", "Перед відніманням подвоїмо останню цифру. Маємо 396 − 2 × 2 = 392, а 392 ділиться на 7.", "Додамо цифри. Маємо 3 + 9 + 6 + 2 = 20. Цей результат використаємо для перевірки."],
        ["Для перевірки подільності на 7 достатньо відняти останню цифру один раз.", "Додавання всіх цифр зберігає подільність на 7.", "Віднімання подвоєної останньої цифри від числа, утвореного іншими цифрами, зберігає подільність на 7."],
        "Скорочена перевірка дає 396 − 2 × 2 = 392, а 392 = 56 × 7. Початкове число можна записати як 3962 = 10 × 392 + 42. Число 42 також ділиться на 7, тому 3962 ділиться на 7."),
      ru: edition("3962 делится на 7. Выбери способ, который это доказывает.",
        ["Вычтем последнюю цифру один раз. Получаем 396 − 2 = 394.", "Перед вычитанием удвоим последнюю цифру. Получаем 396 − 2 × 2 = 392, а 392 делится на 7.", "Сложим цифры. Получаем 3 + 9 + 6 + 2 = 20. Этот результат используем для проверки."],
        ["Для проверки делимости на 7 достаточно вычесть последнюю цифру один раз.", "Сложение всех цифр сохраняет делимость на 7.", "Вычитание удвоенной последней цифры из числа, образованного другими цифрами, сохраняет делимость на 7."],
        "Сокращённая проверка даёт 396 − 2 × 2 = 392, а 392 = 56 × 7. Исходное число можно записать как 3962 = 10 × 392 + 42. Число 42 тоже делится на 7, поэтому 3962 делится на 7."),
    },
  },
];

function record(mode: ArgumentMode, index: number) {
  const list = mode === "mistake" ? mistakes : mode === "method" ? methods : [];
  const item = Number.isInteger(index) ? list[index] : undefined;
  if (!item) throw new RangeError("Unknown reasoning argument");
  return item;
}

export function argument(mode: ArgumentMode, index: number, locale: Locale) {
  const { id, copy } = record(mode, index);
  return { id, ...copy[locale] };
}

export function argumentKey(mode: ArgumentMode, index: number) {
  const { choice, reason } = record(mode, index);
  return { choice, reason };
}
