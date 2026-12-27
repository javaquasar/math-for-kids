import type { Locale } from "./publication";

const en = {
  scope: "This browser keeps one problem number you choose.",
  save: (id: string) => `Save ${id} for next time`,
  replace: (previous: string, target: string) => `Replace ${previous} with ${target}`,
  remove: "Remove saved problem",
  saved: (id: string) => `Your choice for next time · ${id}`,
  next: (id: string) => `Next time · Problem ${id}`,
  open: (id: string) => `Open problem ${id}`,
  cues: {
    M013: "Whoever takes the last shell loses. What happens if there is just one shell left at the start of your turn?",
    M119: "When taking the last star wins, what position would you like to leave for the other player?",
    M050: "The number must be odd. What will you check about the last tile before you count the arrangements?",
    M120: "The number must be even. Which last digits would you try? How can you count each arrangement once?",
    M046: "Which clues tell you a boat must finish before A, even when some places can change?",
    M121: "At the garage, what does one clue tell you about the two robots it compares?",
    M094: "Do the same digits work in the first position and the last position of the locker number?",
    M122: "For one letter on the badge, how could you check that you have considered every shape?",
    M024: "After the opening move empties a tray, how could you compare the piles left for the next player?",
    M123: "Picture a move on just one apple tree. What could the other player do next?",
  },
};

const uk: typeof en = {
  scope: "Цей браузер зберігає номер однієї задачі, яку ти обереш.",
  save: id => `Зберегти ${id} на наступний раз`,
  replace: (previous, target) => `Замінити ${previous} на ${target}`,
  remove: "Прибрати збережену задачу",
  saved: id => `Твій вибір на наступний раз · ${id}`,
  next: id => `На наступний раз · Задача ${id}`,
  open: id => `Відкрити задачу ${id}`,
  cues: {
    M013: "Хто бере останню мушлю, програє. Що станеться, якщо на початку твого ходу лишилася одна мушля?",
    M119: "Якщо виграє той, хто бере останню зірочку, яку кількість ти хочеш залишити іншому гравцеві?",
    M050: "Число має бути непарним. Що перевіриш в останній плитці, перш ніж рахувати варіанти?",
    M120: "Число має бути парним. Які останні цифри ти спробуєш? Як порахувати кожен варіант лише один раз?",
    M046: "Які підказки допоможуть з’ясувати, хто обов’язково фінішує перед човном A, навіть якщо деякі місця можуть змінюватися?",
    M121: "Що одна підказка про виїзд із гаража повідомляє про двох роботів, яких вона порівнює?",
    M094: "Чи однакові цифри підходять для першого й останнього місця в номері шафки?",
    M122: "Як перевірити, що для однієї літери на значку враховано всі фігури?",
    M024: "Після першого ходу один лоток порожній. Як можна порівняти купки, що лишилися для іншого гравця?",
    M123: "Уяви хід на одному дереві з яблуками. Що може зробити інший гравець?",
  },
};

const ru: typeof en = {
  scope: "Этот браузер хранит номер одной задачи, которую ты выберешь.",
  save: id => `Сохранить ${id} на следующий раз`,
  replace: (previous, target) => `Заменить ${previous} на ${target}`,
  remove: "Убрать сохранённую задачу",
  saved: id => `Твой выбор на следующий раз · ${id}`,
  next: id => `На следующий раз · Задача ${id}`,
  open: id => `Открыть задачу ${id}`,
  cues: {
    M013: "Кто берёт последнюю ракушку, проигрывает. Что будет, если перед твоим ходом осталась одна ракушка?",
    M119: "Если выигрывает тот, кто берёт последнюю звёздочку, сколько ты хочешь оставить другому игроку?",
    M050: "Число должно быть нечётным. Что ты проверишь у последней плитки перед тем, как считать варианты?",
    M120: "Число должно быть чётным. Какие последние цифры ты попробуешь? Как посчитать каждый вариант только один раз?",
    M046: "Какие подсказки помогут узнать, кто обязательно финиширует раньше лодки A, даже если некоторые места могут меняться?",
    M121: "Что одна подсказка о выезде из гаража говорит о двух роботах, которых она сравнивает?",
    M094: "Подходят ли одни и те же цифры для первого и последнего места в номере шкафчика?",
    M122: "Как проверить, что для одной буквы на значке учтены все фигуры?",
    M024: "После первого хода один лоток пуст. Как можно сравнить кучки, оставшиеся для другого игрока?",
    M123: "Представь ход на одном дереве с яблоками. Что может сделать другой игрок?",
  },
};

export function libraryLaterWords(locale: Locale) {
  return ({ en, uk, ru })[locale];
}

export function libraryLaterCue(locale: Locale, id: string): string | undefined {
  const cues: Partial<Record<string, string>> = libraryLaterWords(locale).cues;
  return Object.hasOwn(cues, id) ? cues[id] : undefined;
}
