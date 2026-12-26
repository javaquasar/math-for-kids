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
  },
} satisfies Record<Locale, Record<Guide, { title: string; label: string; description: string }> &
  { warning: { title: string; description: string; show: string } }>;
