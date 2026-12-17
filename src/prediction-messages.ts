// English, Ukrainian and Russian. Keep every activity in one edition.
const rows = {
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
