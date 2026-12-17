// English, Ukrainian and Russian. Keep every activity in one edition.
const rows = {
  roundLook: [
    "What do you need to compare before another round? Point to both groups in the picture.",
    "Що треба порівняти перед наступним колом? Покажи на малюнку, що ти лічиш.",
    "Что нужно сравнить перед следующим кругом? Покажи на рисунке, что ты считаешь.",
  ],
  roundInitialStop: [
    "Your prediction at the start. Could we stop?",
    "Твій прогноз на початку. Чи можна було зупинитися?",
    "Твой прогноз в начале. Можно было остановиться?",
  ],
  roundSummary: [
    "At the start, there were {{start}} loose oranges. Full rounds: {{rounds}}. At the end, {{loose}} left outside.",
    "На початку поза тарілками було {{start}}. Повних кіл — {{rounds}}. Наприкінці поза тарілками — {{loose}}.",
    "Вначале вне тарелок было {{start}}. Полных кругов — {{rounds}}. В конце вне тарелок — {{loose}}.",
  ],
  roundInitialCount: [
    "How many rounds did you predict?",
    "Твій прогноз кількості повних кіл",
    "Твой прогноз числа полных кругов",
  ],
  roundStart: ["Start", "Початок", "Начало"],
  roundNumber: ["Round {{n}}", "Коло {{n}}", "Круг {{n}}"],
  roundStages: ["Compare the rounds", "Порівняй кола", "Сравни круги"],
  roundCounts: [
    "Loose oranges: {{loose}}. Plates: {{plates}}.",
    "Апельсинів поза тарілками — {{loose}}. Тарілок — {{plates}}.",
    "Апельсинов вне тарелок — {{loose}}. Тарелок — {{plates}}.",
  ],
  roundCanGive: [
    "Enough for one on each plate. Give them out, then count again.",
    "Вистачить по одному на кожну тарілку. Розклади й полічи знову.",
    "Хватит по одному на каждую тарелку. Разложи и посчитай снова.",
  ],
  roundDone: [
    "There are fewer loose oranges than plates. Stop here.",
    "Апельсинів поза тарілками менше, ніж тарілок. Зупинись.",
    "Апельсинов вне тарелок меньше, чем тарелок. Остановись.",
  ],
  fitOnePerSpace: [
    "Put one tile in each space until the frame is full or you run out of tiles.",
    "Клади по одній плитці на кожне місце, доки не заповниш рамку або не закінчаться плитки.",
    "Клади по одной плитке на каждое место, пока не заполнишь рамку или не закончатся плитки.",
  ],
  predictSpaces: [
    "Will every space have a tile?",
    "Чи буде плитка на кожному місці?",
    "На каждом месте будет плитка?",
  ],
  predictTiles: ["Will you use every tile?", "Чи використаєш усі плитки?", "Ты используешь все плитки?"],
  predictYes: ["Yes", "Так", "Да"],
  predictNo: ["No", "Ні", "Нет"],
  countGaps: ["Empty spaces", "Порожніх місць", "Пустых мест"],
  countOutside: ["Tiles outside", "Плиток поза рамкою", "Плиток за рамкой"],
  thinkFirst: [
    "Before you choose, explain why adding the digits can tell you which numbers divide evenly by 3. Try saying it aloud.",
    "Перш ніж вибрати, поясни, чому додавання цифр допомагає визначити, які числа діляться на 3 націло. Спробуй сказати вголос.",
    "Прежде чем выбрать, объясни, почему сложение цифр помогает узнать, какие числа делятся на 3 нацело. Попробуй сказать вслух.",
  ],
  showChoices: ["See the choices", "Показати варіанти", "Показать варианты"],
  predictStop: ["Can we stop sharing now?", "Чи можна вже зупинитися?", "Можно ли уже остановиться?"],
  stopHere: ["Yes, stop", "Так, зупинимось", "Да, остановимся"],
  keepGoing: ["No, keep sharing", "Ні, розкладаємо далі", "Нет, раскладываем дальше"],
  claimTitle: ["Test Mia’s idea", "Перевір думку Мії", "Проверь идею Мии"],
  claimText: [
    "Mia says {{a}} and {{b}} both divide evenly by 3 because they end in 3. What do you think?",
    "Мія каже, що {{a}} і {{b}} діляться на 3 націло, бо закінчуються на 3. Що ти думаєш?",
    "Мия говорит, что {{a}} и {{b}} делятся на 3 нацело, потому что оканчиваются на 3. Как ты думаешь?",
  ],
  ending: ["Both do. The last digit proves it.", "Обидва діляться. Остання цифра це доводить.", "Оба делятся. Последняя цифра это доказывает."],
  reason: ["Both do. The last digit alone isn’t enough.", "Обидва діляться. Але самої останньої цифри замало.", "Оба делятся. Но одной последней цифры мало."],
  neither: ["Neither divides evenly by 3.", "Жодне не ділиться на 3 націло.", "Ни одно не делится на 3 нацело."],
  breakRule: ["Which number ends in 3 but doesn’t divide evenly by 3?", "Яке число закінчується на 3, але не ділиться на 3 націло?", "Какое число оканчивается на 3, но не делится на 3 нацело?"],
  claimWhy: [
    "The digits of {{a}} add to {{sa}} and those of {{b}} add to {{sb}}. Both sums divide evenly by 3. But the digits of {{c}} add to {{sc}}, which does not. The same ending gives different results.",
    "У числі {{a}} цифри разом дають {{sa}}, а в числі {{b}} — {{sb}}. Обидві суми діляться на 3 націло. А в числі {{c}} виходить {{sc}}, що не ділиться на 3 націло. Остання цифра однакова, результати різні.",
    "В числе {{a}} цифры в сумме дают {{sa}}, а в числе {{b}} — {{sb}}. Обе суммы делятся на 3 нацело. А в числе {{c}} получается {{sc}}, и оно на 3 нацело не делится. Последняя цифра одинаковая, результаты разные.",
  ],
  trayTitle: ["Try another seedling tray", "Спробуй інший лоток для саджанців", "Попробуй другой лоток для ростков"],
  trayQuestion: ["Will every space be filled with no seedlings left over? Why?", "Чи заповняться всі комірки без зайвих саджанців? Чому?", "Заполнятся ли все ячейки без лишних ростков? Почему?"],
  trayBefore: [
    "The tray has {{rows}} rows of {{columns}} spaces. There are {{supply}} seedlings beside it.",
    "У лотку рядів — {{rows}}, у кожному комірок — {{columns}}. Саджанців поруч — {{supply}}.",
    "В лотке рядов — {{rows}}, в каждом ячеек — {{columns}}. Ростков рядом — {{supply}}.",
  ],
  spare: ["No. Some seedlings will be left over.", "Ні. Залишаться зайві саджанці.", "Нет. Останутся лишние ростки."],
  exact: ["Yes. One seedling for every space.", "Так. У кожній комірці буде рівно один саджанець, зайвих не буде.", "Да. В каждой ячейке будет ровно один росток, лишних не будет."],
  gap: ["No. Some spaces will stay empty.", "Ні. Залишаться порожні комірки.", "Нет. Останутся пустые ячейки."],
  trayAfter: [
    "The seedlings fill {{supply}} spaces. Empty spaces — {{missing}}. Seedlings outside — {{spare}}.",
    "Заповнених комірок — {{supply}}. Порожніх — {{missing}}. Саджанців поза лотком — {{spare}}.",
    "Заполненных ячеек — {{supply}}. Пустых — {{missing}}. Ростков вне лотка — {{spare}}.",
  ],
  trayWhy: [
    "There are fewer seedlings than spaces, so the tray cannot be full.",
    "Саджанців менше, ніж комірок, тому лоток не заповниться.",
    "Ростков меньше, чем ячеек, поэтому лоток не заполнится.",
  ],
  practiceNote: ["Try it without a score.", "Спробуй без оцінки.", "Попробуй без оценки."],
  seenTray: ["You’ve seen this tray. You can practise again.", "Цей лоток уже знайомий. Можна потренуватися ще.", "Этот лоток уже знаком. Можно потренироваться ещё."],
} as const satisfies Record<string, readonly [string, string, string]>;

const column = (index: 0 | 1 | 2) => Object.fromEntries(
  Object.entries(rows).map(([key, text]) => [key, text[index]]),
);
export const predictionMessages = { en: column(0), uk: column(1), ru: column(2) };
