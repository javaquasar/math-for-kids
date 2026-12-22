import type { Locale } from "./publication";
import type { LogicClue } from "../math/puzzle-logic-grid.ts";

type Tile = { id: string; icon: string; name: Record<Locale, string> };
type Edition = {
  title: string; prompt: string; people: string; choices: string;
  clueText: Record<string, string>; hints: readonly [string, string]; steps: readonly string[];
};
export type LogicCase = { id: string; rows: readonly Tile[]; columns: readonly Tile[];
  clues: readonly LogicClue[]; editions: Record<Locale, Edition> };

function tile(id: string, icon: string, en: string, uk: string, ru: string): Tile {
  return { id, icon, name: { en, uk, ru } };
}

export const logicGridCases = [
  {
    id: "library-corners",
    rows: [tile("ada", "", "Ada", "Ада", "Ада"), tile("taras", "", "Taras", "Тарас", "Тарас"), tile("mira", "", "Mira", "Міра", "Мира")],
    columns: [tile("window", "🪟", "Window", "Вікно", "Окно"), tile("shelf", "📚", "Shelf", "Полиця", "Полка"),
      tile("door", "🚪", "Door", "Двері", "Дверь")],
    clues: [{ id: "shelf", kind: "is", row: "taras", column: "shelf" },
      { id: "left", kind: "before", row: "ada", other: "mira" }],
    editions: {
      en: {
        title: "Library corners", prompt: "Each reader sits in a different place. From left to right the places are the window, the shelf and the door.",
        people: "Reader", choices: "Places",
        clueText: { shelf: "Taras sits by the shelf.", left: "Ada sits to the left of Mira." },
        hints: ["Mark the place you know for sure first.", "Once the middle seat is taken, which of the remaining two seats is farther left?"],
        steps: ["Taras sits by the shelf, so the window and door are the two free places.",
          "The window is to the left of the door. Ada takes the window seat and Mira takes the seat by the door."],
      },
      uk: {
        title: "Куточки бібліотеки", prompt: "Кожен читач сидить на окремому місці. Зліва направо місця розташовані біля вікна, біля полиці та біля дверей.",
        people: "Читач", choices: "Місця",
        clueText: { shelf: "Тарас сидить біля полиці.", left: "Ада сидить ліворуч від Міри." },
        hints: ["Спочатку познач місце, яке відоме напевно.", "Коли середнє місце зайняте, яке з двох вільних місць розташоване лівіше?"],
        steps: ["Тарас сидить біля полиці, тож вільні місця біля вікна й дверей.",
          "Вікно ліворуч від дверей. Ада сідає біля вікна, а Міра біля дверей."],
      },
      ru: {
        title: "Уголки библиотеки", prompt: "У каждого читателя своё место. Слева направо места расположены у окна, у полки и у двери.",
        people: "Читатель", choices: "Места",
        clueText: { shelf: "Тарас сидит у полки.", left: "Ада сидит левее Миры." },
        hints: ["Сначала отметь место, которое известно точно.", "Когда среднее место занято, какое из двух свободных мест находится левее?"],
        steps: ["Тарас сидит у полки, поэтому свободны места у окна и у двери.",
          "Окно левее двери. Ада садится у окна, а Мира у двери."],
      },
    },
  },
  {
    id: "kite-colors",
    rows: [tile("nina", "", "Nina", "Ніна", "Нина"), tile("leo", "", "Leo", "Левко", "Лев"),
      tile("danylo", "", "Danylo", "Данило", "Даниил")],
    columns: [tile("blue", "🔵", "Blue", "Синій", "Синий"), tile("gold", "🟡", "Gold", "Золотий", "Золотой"),
      tile("green", "🟢", "Green", "Зелений", "Зелёный")],
    clues: [{ id: "gold", kind: "is", row: "leo", column: "gold" },
      { id: "blue", kind: "is-not", row: "nina", column: "blue" }],
    editions: {
      en: {
        title: "Kites on the hill", prompt: "Three children fly three kites, each with a different color. Match every child to a kite.",
        people: "Child", choices: "Kite colors",
        clueText: { gold: "Leo flies the gold kite.", blue: "Nina’s kite is not blue." },
        hints: ["Mark the kite named in the first clue.", "Look along Nina’s row. Take away the kite already claimed and the one the clue rules out."],
        steps: ["Leo has the gold kite, leaving the blue and green kites.",
          "Nina’s kite is not blue, so hers is green.", "The blue kite is the only one left for Danylo."],
      },
      uk: {
        title: "Повітряні змії на пагорбі", prompt: "Троє дітей запускають зміїв різних кольорів. Знайди змія кожної дитини.",
        people: "Дитина", choices: "Кольори зміїв",
        clueText: { gold: "Левко запускає золотого змія.", blue: "Змій Ніни не синій." },
        hints: ["Познач змія, названого в першій умові.", "Переглянь рядок Ніни. Відкинь змія, якого вже взяли, та змія, якого виключає умова."],
        steps: ["У Левка золотий змій. Залишаються синій і зелений.",
          "Змій Ніни не синій, отже він зелений.", "Для Данила залишається синій змій."],
      },
      ru: {
        title: "Воздушные змеи на холме", prompt: "Трое детей запускают змеев разных цветов. Найди змея каждого ребёнка.",
        people: "Ребёнок", choices: "Цвета змеев",
        clueText: { gold: "Лев запускает золотого змея.", blue: "Змей Нины не синий." },
        hints: ["Отметь змея из первого условия.", "Посмотри на строку Нины. Исключи змея, которого уже взяли, и змея, которого исключает условие."],
        steps: ["У Льва золотой змей. Остаются синий и зелёный.",
          "Змей Нины не синий, значит он зелёный.", "Для Даниила остаётся синий змей."],
      },
    },
  },
  {
    id: "garden-jobs",
    rows: [tile("sofia", "", "Sofia", "Софія", "София"), tile("ivan", "", "Ivan", "Іван", "Иван"),
      tile("olena", "", "Olena", "Олена", "Елена")],
    columns: [tile("water", "💧", "Water", "Полити", "Полить"), tile("plant", "🌱", "Plant", "Посадити", "Посадить"),
      tile("label", "🏷️", "Label", "Підписати", "Подписать")],
    clues: [{ id: "sofia-label", kind: "is-not", row: "sofia", column: "label" },
      { id: "sofia-water", kind: "is-not", row: "sofia", column: "water" },
      { id: "ivan-label", kind: "is-not", row: "ivan", column: "label" }],
    editions: {
      en: {
        title: "Jobs in the garden", prompt: "Each volunteer has a different job. One waters plants, one plants seedlings and one labels the pots.",
        people: "Volunteer", choices: "Jobs",
        clueText: { "sofia-label": "Sofia does not label the pots.", "sofia-water": "Sofia does not water the plants.",
          "ivan-label": "Ivan does not label the pots." },
        hints: ["Try starting with crosses. Two clues rule out jobs for the same volunteer.",
          "Look down the Label column. How many volunteers could still do that job?"],
        steps: ["Sofia can neither label nor water, so she plants seedlings.",
          "Neither Sofia nor Ivan labels the pots, so Olena does.", "Ivan takes the remaining job and waters the plants."],
      },
      uk: {
        title: "Робота в саду", prompt: "У кожного волонтера своя робота. Хтось поливає рослини, хтось садить розсаду, а хтось підписує горщики.",
        people: "Волонтер", choices: "Робота",
        clueText: { "sofia-label": "Софія не підписує горщики.", "sofia-water": "Софія не поливає рослини.",
          "ivan-label": "Іван не підписує горщики." },
        hints: ["Почни з хрестиків. Дві умови виключають роботу для тієї самої людини.",
          "Подивися на стовпчик «Підписати». Скільки людей ще можуть виконати цю роботу?"],
        steps: ["Софія не підписує й не поливає, тому вона садить розсаду.",
          "Ні Софія, ні Іван не підписують горщики. Це робить Олена.", "Іван поливає рослини. Це остання вільна робота."],
      },
      ru: {
        title: "Работа в саду", prompt: "У каждого волонтёра своя работа. Кто-то поливает растения, кто-то сажает рассаду, а кто-то подписывает горшки.",
        people: "Волонтёр", choices: "Работа",
        clueText: { "sofia-label": "София не подписывает горшки.", "sofia-water": "София не поливает растения.",
          "ivan-label": "Иван не подписывает горшки." },
        hints: ["Начни с крестиков. Два условия исключают работу для одного и того же человека.",
          "Посмотри на столбец «Подписать». Сколько человек ещё могут выполнить эту работу?"],
        steps: ["София не подписывает и не поливает, поэтому она сажает рассаду.",
          "Ни София, ни Иван не подписывают горшки. Это делает Елена.", "Иван поливает растения. Это последняя свободная работа."],
      },
    },
  },
  {
    id: "music-times",
    rows: [tile("maks", "", "Max", "Макс", "Макс"), tile("lina", "", "Lina", "Ліна", "Лина"),
      tile("ira", "", "Ira", "Іра", "Ира")],
    columns: [tile("early", "", "Early", "Рано", "Рано"), tile("middle", "", "Middle", "В середині", "В середине"),
      tile("late", "", "Late", "Пізно", "Поздно")],
    clues: [{ id: "max-before", kind: "before", row: "maks", other: "ira" },
      { id: "lina-before", kind: "before", row: "lina", other: "ira" },
      { id: "max-early", kind: "is-not", row: "maks", column: "early" }],
    editions: {
      en: {
        title: "The music rehearsal", prompt: "Three musicians rehearse one at a time. Find who plays early, who plays in the middle and who plays late.",
        people: "Musician", choices: "Times",
        clueText: { "max-before": "Max plays before Ira.", "lina-before": "Lina plays before Ira.", "max-early": "Max does not play early." },
        hints: ["Who must play after both of the others?", "With the last time taken, use the clue about Max’s time to decide between the other two."],
        steps: ["Max and Lina both play before Ira. Only the late time has room for two musicians before it.",
          "Max does not play early, so he plays in the middle.", "That leaves the early time for Lina."],
      },
      uk: {
        title: "Музична репетиція", prompt: "Троє музикантів репетирують по черзі. Знайди, хто грає рано, хто в середині репетиції, а хто пізно.",
        people: "Музикант", choices: "Час",
        clueText: { "max-before": "Макс грає раніше за Іру.", "lina-before": "Ліна грає раніше за Іру.", "max-early": "Макс не грає рано." },
        hints: ["Хто має грати після обох інших музикантів?", "Коли останній час зайнятий, скористайся умовою про Макса, щоб вибрати між двома вільними варіантами."],
        steps: ["Макс і Ліна грають раніше за Іру. Лише перед останнім виступом можуть зіграти двоє.",
          "Макс не грає рано, тому грає в середині репетиції.", "Ліна грає першою."],
      },
      ru: {
        title: "Музыкальная репетиция", prompt: "Трое музыкантов репетируют по очереди. Найди, кто играет рано, кто в середине репетиции, а кто поздно.",
        people: "Музыкант", choices: "Время",
        clueText: { "max-before": "Макс играет раньше Иры.", "lina-before": "Лина играет раньше Иры.", "max-early": "Макс не играет рано." },
        hints: ["Кто должен играть после обоих других музыкантов?", "Когда последнее время занято, используй условие о Максе и выбери из двух оставшихся вариантов."],
        steps: ["Макс и Лина играют раньше Иры. Только перед последним выступлением могут сыграть двое.",
          "Макс не играет рано, поэтому играет в середине репетиции.", "Лина играет первой."],
      },
    },
  },
] as const satisfies readonly [LogicCase, ...LogicCase[]];
