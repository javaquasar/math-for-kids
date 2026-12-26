import type { Locale } from "./publication";

export type LibraryRelatedCase = Readonly<{ id: string; contrast: string; reflection: string }>;

type PairCopy = Omit<LibraryRelatedCase, "id">;
type RelatedPair = { ids: readonly [string, string]; copy: Record<Locale, PairCopy> };

const pairs: readonly RelatedPair[] = [
  {
    ids: ["M013", "M119"],
    copy: {
      en: {
        contrast: "In one game, taking the last piece loses the game. In the other, taking it wins.",
        reflection: "How does the new rule change what you want to leave for the other player?",
      },
      uk: {
        contrast: "В одній грі той, хто бере останній предмет, програє. В іншій він виграє.",
        reflection: "Як зміна правила впливає на те, скільки ти хочеш залишити іншому гравцеві?",
      },
      ru: {
        contrast: "В одной игре тот, кто берёт последний предмет, проигрывает. В другой он выигрывает.",
        reflection: "Как изменение правила влияет на то, сколько ты хочешь оставить другому игроку?",
      },
    },
  },
  {
    ids: ["M050", "M120"],
    copy: {
      en: {
        contrast: "The digit tiles are the same. One task asks for odd numbers and the other asks for even numbers.",
        reflection: "How does the new rule change which tiles you consider for the last place?",
      },
      uk: {
        contrast: "Плитки з цифрами ті самі. В одній задачі треба скласти непарні числа, а в іншій — парні.",
        reflection: "Як зміна правила впливає на те, які плитки можна поставити останніми?",
      },
      ru: {
        contrast: "Плитки с цифрами те же. В одной задаче нужно составить нечётные числа, а в другой — чётные.",
        reflection: "Как изменение правила влияет на выбор плитки для последнего места?",
      },
    },
  },
];

export function relatedLibraryCase(problemId: string, locale: Locale): LibraryRelatedCase | undefined {
  for (const { ids: [first, second], copy } of pairs) {
    if (problemId === first) return { id: second, ...copy[locale] };
    if (problemId === second) return { id: first, ...copy[locale] };
  }
}
