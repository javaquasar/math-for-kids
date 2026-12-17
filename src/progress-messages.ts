import type { skillPaths } from "./progress-routes";

type Text = readonly [en: string, uk: string, ru: string];

// Labels name an action. They must be safe to read just before a word check.
const names = {
  C01: ["Spot what stays outside", "Знайди те, що лишилося поза групами", "Найди то, что осталось вне групп"],
  C02: ["Tell the parts apart", "Розрізни частини прикладу", "Различи части примера"],
  C03: ["Rebuild the total", "Віднови загальну кількість", "Восстанови общее количество"],
  C04: ["Explain when to stop", "Поясни, коли зупинитися", "Объясни, когда остановиться"],
  C05: ["Find how many are left", "Знайди, скільки залишилося", "Найди, сколько осталось"],
  C06: ["Recall the word", "Пригадай слово", "Вспомни слово"],
  C07: ["Explain an exact fit", "Поясни, чому все вмістилося", "Объясни, почему всё поместилось"],
  C08: ["Recognize a matching pair", "Розпізнай потрібну пару", "Узнай подходящую пару"],
  C09: ["Compare related numbers", "Порівняй пов’язані числа", "Сравни связанные числа"],
  C10: ["Check a rectangle", "Перевір прямокутник", "Проверь прямоугольник"],
  C11: ["What do we call each number we multiply?", "Як називається кожне з чисел, які ми перемножуємо?", "Как называется каждое из чисел, которые мы перемножаем?"],
  C12: ["Add the digits", "Додай цифри", "Сложи цифры"],
  C13: ["Explain the test for 3", "Поясни перевірку на 3", "Объясни проверку на 3"],
  C14: ["Check a decision", "Перевір рішення", "Проверь решение"],
  C15: ["Name the result", "Назви результат", "Назови результат"],
} as const satisfies Record<keyof typeof skillPaths, Text>;

const labels = {
  myProgress: ["My progress", "Мій прогрес", "Мой прогресс"],
  mapReturn: ["Back to My progress", "До мого прогресу", "К моему прогрессу"],
  skillReturn: ["Back to skill", "До навички", "К навыку"],
  mapLesson: ["Explore the lesson", "Переглянути урок", "Посмотреть урок"],
  mapReview: ["Review this skill", "Повторити цю навичку", "Повторить этот навык"],
  mapReviewGroup: ["Review ready skills", "Повторити доступні навички", "Повторить доступные навыки"],
  mapEarly: ["Practise early", "Потренуватися раніше", "Потренироваться раньше"],
  mapStarted: ["Finish the card you started or end the round.", "Заверши розпочату картку або закінчи раунд.", "Заверши начатую карточку или закончи раунд."],
  mapSee: ["See my skills", "Мої навички", "Мои навыки"],
  mapFirst: ["After your first answer, you’ll see what you tried and when to come back.", "Після першої відповіді тут буде видно, що ти вже пробуєш і коли варто повернутися.", "После первого ответа здесь будет видно, что ты уже пробуешь и когда стоит вернуться."],
  mapNow: ["Ready now", "Можна повторити", "Можно повторить"],
  roundLesson: ["This round · {{lesson}}", "Цей раунд · {{lesson}}", "Этот раунд · {{lesson}}"],
  allReady: ["Ready across all lessons · {{n}}", "Готові до повторення в усіх уроках · {{n}}", "Готовы к повторению во всех уроках · {{n}}"],
  otherLesson: [
    "End this round to review another lesson.",
    "Заверши цей раунд, щоб повторити інший урок.",
    "Заверши этот раунд, чтобы повторить другой урок.",
  ],
  mapCount: ["Ready now · {{n}}", "Готові до повторення · {{n}}", "Готовы к повторению · {{n}}"],
  mapFresh: ["Try a new picture", "Спробуй новий малюнок", "Попробуй новый рисунок"],
  mapReady: ["It’s time to try this again.", "Час спробувати ще раз.", "Пора попробовать ещё раз."],
  mapLater: ["Later in this round", "Пізніше в цьому раунді", "Позже в этом раунде"],
  mapNext: ["Next round", "У наступному раунді", "В следующем раунде"],
  mapMath: ["Maths", "Математика", "Математика"],
  mapWords: ["Words", "Слова", "Слова"],
  mapHistory: ["My attempts", "Мої спроби", "Мои попытки"],
  mapOlder: ["Earlier attempts", "Попередні спроби", "Предыдущие попытки"],
  mapChecked: ["Checked", "Перевірено", "Проверено"],
  mapSelf: ["Self-check", "Самоперевірка", "Самопроверка"],
  mapSaid: ["You said", "Твоя оцінка", "Твоя оценка"],
  mapUntried: ["Not tried yet", "Ще немає спроб", "Пока нет попыток"],
  mapHelp: ["With help", "З допомогою", "С помощью"],
  mapCorrected: ["Corrected this picture", "Виправлено за малюнком", "Исправлено по рисунку"],
  mapBefore: ["Early practice", "Дострокове тренування", "Тренировка раньше срока"],
  mapRepeat: ["Practised again", "Повторне тренування", "Повторная тренировка"],
  mapOwn: ["On your own", "Самостійно", "Самостоятельно"],
  mapWord: ["A word remembered", "Вдалося згадати слово", "Удалось вспомнить слово"],
  mapComeback: ["Back to the idea", "Знову вдалося", "Снова получилось"],
  mapAwards: ["My achievements", "Мої досягнення", "Мои достижения"],
  mapLast: ["Last time", "Остання спроба", "Последняя попытка"],
  mapStorage: ["Progress is saved in this browser.", "Прогрес зберігається в цьому браузері.", "Прогресс сохраняется в этом браузере."],
  mapHow: ["How it works", "Як це працює", "Как это работает"],
  mapLocal: ["Other devices and browser profiles can show different work. Clearing site data removes your saved work here.", "На інших пристроях і в інших профілях браузера записи можуть відрізнятися. Очищення даних сайту видалить твою роботу тут.", "На других устройствах и в других профилях браузера записи могут отличаться. Очистка данных сайта удалит твою работу здесь."],
  mapPrivacy: ["Word practice stays in this language. Matching maths skills are shared across languages.", "Слова повторюються лише цією мовою. Спільні математичні навички враховуються в усіх мовах.", "Слова повторяются только на этом языке. Общие математические навыки учитываются во всех языках."],
  mapDates: ["A fresh answer on your own gives you a longer break. With help, you’ll practise again tomorrow.", "Після самостійної відповіді на новий приклад перерва стає довшою. Після відповіді з допомогою повернемося завтра.", "После самостоятельного ответа на новый пример перерыв становится длиннее. После ответа с помощью вернёмся завтра."],
} as const satisfies Record<string, Text>;

function column(i: 0 | 1 | 2) {
  const skills = Object.entries(names).map(([id, strings]) => ["skill" + id, strings[i]]);
  return Object.fromEntries([...skills, ...Object.entries(labels).map(([key, strings]) => [key, strings[i]])]);
}
export const progressMessages = { en: column(0), uk: column(1), ru: column(2) };
