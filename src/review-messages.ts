// Columns follow the same order as the lab controls.
const rows = {
  allCards: ["All cards", "Усі картки", "Все карточки"],
  today: ["Today", "Сьогодні", "Сегодня"],
  newHere: ["Let’s start with a picture", "Почнімо з малюнка", "Начнём с рисунка"],
  firstLesson: ["Explore equal groups", "Дослідити рівні групи", "Изучить равные группы"],
  startReview: ["Start review", "Почати повторення", "Начать повторение"],
  resumeCard: ["Resume card", "Продовжити картку", "Продолжить карточку"],
  resumeStep: ["Resume lesson", "Продовжити урок", "Продолжить урок"],
  newRound: ["Try a new card", "Спробувати нову картку", "Попробовать новую карточку"],
  timeReview: ["Time to review", "Час повторити", "Пора повторить"],
  afterHint: ["After a hint", "Після підказки", "После подсказки"],
  tryFresh: ["Try a different example", "Спробуй інший приклад", "Попробуй другой пример"],
  noDue: ["Nothing to review right now", "Поки що нічого повторювати", "Пока нечего повторять"],
  comeBack: ["Next review", "Наступне повторення", "Следующее повторение"],
  laterCards: ["More cards will be here next time.", "Інші картки чекатимуть на тебе.", "Другие карточки подождут тебя."],
  waitingWord: ["We’ll return to a word later.", "До слова повернемося згодом.", "К слову вернёмся позже."],
  noFresh: ["A fresh example isn’t available. You can practise together with a hint.", "Нового прикладу поки немає. Можна потренуватися з підказкою.", "Нового примера пока нет. Можно потренироваться с подсказкой."],
  skipUnavailable: ["This card can’t open now. Its review date is safe.", "Цю картку поки не можна відкрити. Дату повторення збережено.", "Эта карточка пока недоступна. Дата повторения сохранена."],
  withHelp: ["Practise with help", "Спробувати з підказкою", "Попробовать с подсказкой"],
  guidedOnly: ["Practice only. This won’t change your review date.", "Це тренування. Дата повторення не зміниться.", "Это тренировка. Дата повторения не изменится."],
  endRound: ["End this round", "Завершити раунд", "Завершить раунд"],
  nextCard: ["Next card", "Наступна картка", "Следующая карточка"],
  finishToday: ["Finish for today", "На сьогодні досить", "На сегодня хватит"],
  allDone: ["See you next time!", "До зустрічі!", "До встречи!"],
  paused: ["Your place is saved on this device.", "Місце збережено на цьому пристрої.", "Место сохранено на этом устройстве."],
  saveWorking: ["Saving your place…", "Зберігаємо місце…", "Сохраняем место…"],
  savePending: ["Your answer is here. Finish saving it to see the result.", "Відповідь тут. Заверши збереження, щоб побачити результат.", "Ответ здесь. Заверши сохранение, чтобы увидеть результат."],
  saveMemory: ["Keep this tab open. Your work could be lost if you close it.", "Залиш вкладку відкритою. Якщо закрити її, робота може зникнути.", "Оставь вкладку открытой. Если закрыть её, работа может пропасть."],
  storeUnavailable: ["We couldn’t open your saved work. Try again on this device.", "Не вдалося відкрити твою роботу. Спробуй ще раз на цьому пристрої.", "Не удалось открыть твою работу. Попробуй ещё раз на этом устройстве."],
  changedTab: ["The latest work from another tab is here.", "Тут останні зміни з іншої вкладки.", "Здесь последние изменения из другой вкладки."],
  savedCard: ["Card", "Картка", "Карточка"],
  roundCount: ["Cards tried · {{cards}}   Answers saved · {{answers}}", "Карток · {{cards}}   Відповідей збережено · {{answers}}", "Карточек · {{cards}}   Ответов сохранено · {{answers}}"],
  reviewSaved: ["Answer saved", "Відповідь збережено", "Ответ сохранён"],
  pickUp: ["Continue where you stopped", "Продовжуй з того ж місця", "Продолжай с того же места"],
  quickReview: ["A little practice", "Трохи практики", "Немного практики"],
  backToday: ["Back to Today", "До плану на сьогодні", "К плану на сегодня"],
} as const;

type ReviewMessage = keyof typeof rows;

function column(index: 0 | 1 | 2): Record<ReviewMessage, string> {
  return Object.fromEntries(Object.entries(rows).map(([key, values]) => [key, values[index]])) as Record<ReviewMessage, string>;
}

export const reviewMessages = { en: column(0), uk: column(1), ru: column(2) };
