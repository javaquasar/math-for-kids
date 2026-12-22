import type { Locale } from "./publication";

type PairObject = { id: string; icon: string; name: Record<Locale, string> };
type Edition = { title: string; prompt: string; roles: readonly [string, string] };
export type PairCase = { id: string; objects: readonly PairObject[]; editions: Record<Locale, Edition> };

function object(id: string, icon: string, en: string, uk: string, ru: string): PairObject {
  return { id, icon, name: { en, uk, ru } };
}

export const pairCases = [
  {
    id: "roles-badges",
    objects: [object("star", "⭐", "Star", "Зірка", "Звезда"), object("moon", "🌙", "Moon", "Місяць", "Луна")],
    editions: {
      en: { title: "Badges for the club", prompt: "Put one badge on the club’s flag and one on its sign. Then try choosing two badges just to pack in a bag.", roles: ["Flag", "Sign"] },
      uk: { title: "Значки для клубу", prompt: "Прикріпи один значок до прапора клубу, а другий до таблички. Потім вибери два значки, щоб просто покласти їх у сумку.", roles: ["Прапор", "Табличка"] },
      ru: { title: "Значки для клуба", prompt: "Прикрепи один значок к флагу клуба, а другой к вывеске. Затем выбери два значка, чтобы просто положить их в сумку.", roles: ["Флаг", "Вывеска"] },
    },
  },
  {
    id: "race-pins",
    objects: [object("fox", "🦊", "Fox", "Лисиця", "Лиса"), object("owl", "🦉", "Owl", "Сова", "Сова"),
      object("hare", "🐇", "Hare", "Заєць", "Заяц")],
    editions: {
      en: { title: "A woodland race", prompt: "Pick who finishes first and who finishes second. Then choose any two animals for a team.", roles: ["First place", "Second place"] },
      uk: { title: "Лісові перегони", prompt: "Вибери, хто фінішує першим, а хто другим. Потім вибери будь-яких двох тварин для команди.", roles: ["Перше місце", "Друге місце"] },
      ru: { title: "Лесные гонки", prompt: "Выбери, кто финиширует первым, а кто вторым. Затем выбери любых двух зверей для команды.", roles: ["Первое место", "Второе место"] },
    },
  },
  {
    id: "mural-shapes",
    objects: [object("circle", "🔵", "Circle", "Круг", "Круг"), object("triangle", "🔺", "Triangle", "Трикутник", "Треугольник"),
      object("square", "🟩", "Square", "Квадрат", "Квадрат"), object("diamond", "🔶", "Diamond", "Ромб", "Ромб")],
    editions: {
      en: { title: "Shapes for a mural", prompt: "Choose a shape for the top of a mural and another for the bottom. Then choose two shapes to take to the studio.", roles: ["Top", "Bottom"] },
      uk: { title: "Фігури для розпису", prompt: "Вибери одну фігуру для верхньої частини малюнка, а другу для нижньої. Потім вибери дві фігури, які візьмеш до майстерні.", roles: ["Верхня частина", "Нижня частина"] },
      ru: { title: "Фигуры для росписи", prompt: "Выбери одну фигуру для верхней части рисунка, а другую для нижней. Затем выбери две фигуры, которые возьмёшь в мастерскую.", roles: ["Верхняя часть", "Нижняя часть"] },
    },
  },
  {
    id: "picnic-fruit",
    objects: [object("apple", "🍎", "Apple", "Яблуко", "Яблоко"), object("pear", "🍐", "Pear", "Груша", "Груша"),
      object("peach", "🍑", "Peach", "Персик", "Персик"), object("grapes", "🍇", "Grapes", "Виноград", "Виноград"),
      object("plum", "🟣", "Plum", "Слива", "Слива")],
    editions: {
      en: { title: "Fruit for a picnic", prompt: "Choose one fruit for a smoothie and a different fruit for a snack. Then try choosing two kinds of fruit to pack together.", roles: ["Smoothie", "Snack"] },
      uk: { title: "Фрукти для пікніка", prompt: "Вибери один вид фруктів для смузі, а інший для перекусу. Потім спробуй покласти в кошик два види фруктів разом.", roles: ["Смузі", "Перекус"] },
      ru: { title: "Фрукты для пикника", prompt: "Выбери один вид фруктов для смузи, а другой для перекуса. Затем попробуй положить в корзину два вида фруктов вместе.", roles: ["Смузи", "Перекус"] },
    },
  },
] as const satisfies readonly [PairCase, ...PairCase[]];

const words = {
  en: {
    ordered: "Different roles", unordered: "Choose a pair",
    orderedTask: "Find every way to fill the two roles with different objects.",
    unorderedTask: "Find every pair of different objects. A swap still gives the same pair.",
    first: "First choice", second: "Second choice", choose: "Choose an object", swap: "Swap", add: "Add",
    list: "Your list", empty: "Add choices to build your list.", remove: "Remove",
    blank: "Choose an object in both places first.", same: "Choose two different objects.",
    added: "Added to your list.", removed: "Removed from your list.",
    orderedDuplicate: "This arrangement is already on your list.", unorderedDuplicate: "This pair is already on your list, even if you swap the objects.",
    orderedSwap: "Each object now has a different role.", unorderedSwap: "The objects moved, but you still chose the same two.",
    incomplete: "Some choices are still missing. Keep your list and look for another.",
    complete: "You found every choice in this mode.", revealed: "Compare your list with the choices below.",
    orderedHint: "Keep one object in the first role while you try each of the others in the second role. Then change the first object.",
    unorderedHint: "Start with one object and pair it with each object after it in the tray. Move along the tray and do the same.",
    worked: "How the choices fit together", orderedSet: "All arrangements", unorderedSet: "All pairs",
    orderedWhy: "Each row uses the same two objects in opposite roles. Both arrangements count because swapping changes who or what fills each role.",
    unorderedWhy: "Each row shows one pair. Swapping the two objects keeps the pair the same, so count the row once.",
    compare: "Every pair can fill the two roles in two ways. That makes twice as many arrangements as pairs.",
  },
  uk: {
    ordered: "Різні ролі", unordered: "Вибрати пару",
    orderedTask: "Знайди всі способи розподілити дві ролі між різними об’єктами.",
    unorderedTask: "Знайди всі пари різних об’єктів. Якщо поміняти їх місцями, пара залишиться тією самою.",
    first: "Перший вибір", second: "Другий вибір", choose: "Вибери об’єкт", swap: "Поміняти місцями", add: "Додати",
    list: "Твій список", empty: "Додавай варіанти до свого списку.", remove: "Вилучити",
    blank: "Спочатку вибери об’єкт для кожного місця.", same: "Вибери два різні об’єкти.",
    added: "Додано до твого списку.", removed: "Вилучено з твого списку.",
    orderedDuplicate: "Такий розподіл ролей уже є у твоєму списку.", unorderedDuplicate: "Ця пара вже є у твоєму списку, навіть якщо поміняти об’єкти місцями.",
    orderedSwap: "Тепер кожен об’єкт має іншу роль.", unorderedSwap: "Об’єкти помінялися місцями, але пара залишилася тією самою.",
    incomplete: "Деяких варіантів ще бракує. Залиш свій список і пошукай ще один.",
    complete: "Ти знайшов усі варіанти для цього завдання.", revealed: "Порівняй свій список із варіантами нижче.",
    orderedHint: "Залиш один об’єкт у першій ролі й перебери решту для другої. Потім зміни перший об’єкт.",
    unorderedHint: "Утвори пари з першим об’єктом і кожним наступним. Потім перейди до наступного об’єкта й повтори.",
    worked: "Як пов’язані варіанти", orderedSet: "Усі розподіли ролей", unorderedSet: "Усі пари",
    orderedWhy: "У кожному рядку ті самі два об’єкти міняються ролями. Рахуємо обидва варіанти, бо після обміну кожен об’єкт виконує іншу роль.",
    unorderedWhy: "Кожен рядок показує одну пару. Якщо поміняти два об’єкти місцями, пара залишиться тією самою. Тому рахуємо рядок один раз.",
    compare: "Для кожної пари є два способи розподілити ролі. Тож розподілів удвічі більше, ніж пар.",
  },
  ru: {
    ordered: "Разные роли", unordered: "Выбрать пару",
    orderedTask: "Найди все способы распределить две роли между разными объектами.",
    unorderedTask: "Найди все пары разных объектов. Если поменять их местами, пара останется той же.",
    first: "Первый выбор", second: "Второй выбор", choose: "Выбери объект", swap: "Поменять местами", add: "Добавить",
    list: "Твой список", empty: "Добавляй варианты в свой список.", remove: "Убрать",
    blank: "Сначала выбери объект для каждого места.", same: "Выбери два разных объекта.",
    added: "Добавлено в твой список.", removed: "Убрано из твоего списка.",
    orderedDuplicate: "Такое распределение ролей уже есть в твоём списке.", unorderedDuplicate: "Эта пара уже есть в твоём списке, даже если поменять объекты местами.",
    orderedSwap: "Теперь у каждого объекта другая роль.", unorderedSwap: "Объекты поменялись местами, но пара осталась той же.",
    incomplete: "Некоторых вариантов пока не хватает. Сохрани список и поищи ещё один.",
    complete: "Ты нашёл все варианты для этого задания.", revealed: "Сравни свой список с вариантами ниже.",
    orderedHint: "Оставь один объект в первой роли и перебери остальные для второй. Затем смени первый объект.",
    unorderedHint: "Составь пары из первого объекта и каждого следующего. Затем перейди к следующему объекту и повтори.",
    worked: "Как связаны варианты", orderedSet: "Все распределения ролей", unorderedSet: "Все пары",
    orderedWhy: "В каждой строке те же два объекта меняются ролями. Считаем оба варианта, потому что после обмена у каждого объекта другая роль.",
    unorderedWhy: "Каждая строка показывает одну пару. Если поменять объекты местами, пара останется той же. Поэтому считаем строку один раз.",
    compare: "Для каждой пары есть два способа распределить роли. Значит, распределений вдвое больше, чем пар.",
  },
} satisfies Record<Locale, Record<string, string>>;

export const pairWords = (locale: Locale) => words[locale];
