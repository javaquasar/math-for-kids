import type { Locale } from "./publication";
import type { referenceGuidePaths } from "../reference-index";

type Guide = keyof typeof referenceGuidePaths;

export const referenceGuideCopy = {
  en: {
    divisibility: {
      title: "Divisibility rules", label: "Divisibility at a glance",
      description: "See what to look for and try a number.",
    },
    operations: {
      title: "Names of numbers in arithmetic", label: "Names of numbers in arithmetic",
      description: "Match each number to its job in a picture.",
    },
    warning: {
      title: "This will show the words.",
      description: "You can keep working or see the words and continue with help.",
      show: "Show the words",
    },
    glossaryWarning: {
      title: "This list can show answers to several word cards.",
      description: "Each answer shown counts as help on that card. Changing or clearing filters here may show more answers.",
      show: "Show terms and rules",
    },
  },
  uk: {
    divisibility: {
      title: "Ознаки подільності", label: "Як перевірити подільність",
      description: "Дізнайся, на що дивитися, і перевір своє число.",
    },
    operations: {
      title: "Назви чисел в арифметичних діях", label: "Назви чисел в арифметичних діях",
      description: "Знайди на малюнку, що означає кожне число.",
    },
    warning: {
      title: "Тут ти побачиш слова.",
      description: "Можеш працювати далі або побачити слова й продовжити з допомогою.",
      show: "Показати слова",
    },
    glossaryWarning: {
      title: "У цьому списку можуть бути відповіді до кількох карток зі словами.",
      description: "Кожна показана відповідь зараховується як підказка для цієї картки. Якщо змінити або скинути тут фільтри, можна побачити й інші відповіді.",
      show: "Показати терміни й правила",
    },
  },
  ru: {
    divisibility: {
      title: "Признаки делимости", label: "Как проверить делимость",
      description: "Узнай, на что смотреть, и проверь своё число.",
    },
    operations: {
      title: "Названия чисел в арифметических действиях", label: "Названия чисел в арифметических действиях",
      description: "Найди на рисунке, что означает каждое число.",
    },
    warning: {
      title: "Здесь ты увидишь слова.",
      description: "Можешь продолжить самостоятельно или посмотреть слова и продолжить с помощью.",
      show: "Показать слова",
    },
    glossaryWarning: {
      title: "В этом списке могут быть ответы на несколько карточек со словами.",
      description: "Каждый показанный ответ считается подсказкой для этой карточки. Если изменить или сбросить фильтры, можно увидеть и другие ответы.",
      show: "Показать термины и правила",
    },
  },
} satisfies Record<Locale, Record<Guide, { title: string; label: string; description: string }> &
  Record<"warning" | "glossaryWarning", { title: string; description: string; show: string }>>;
