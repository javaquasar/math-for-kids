import type { Locale } from "./publication";

type PairCopy = Readonly<{ contrast: string; reflection: string }>;
type FoundationDirection = "starter" | "challenge";
export type LibraryRelatedCase = Readonly<{ id: string }> & PairCopy & (
  | Readonly<{ kind?: undefined }>
  | Readonly<{ kind: "foundation"; direction: FoundationDirection }>
);

type RelatedPair = { ids: readonly [string, string]; copy: Record<Locale, PairCopy> };

const pairs: readonly RelatedPair[] = [
  {
    ids: ["M013", "M119"],
    copy: {
      en: {
        contrast: "Both games start with the same pile size and allow the same moves. In the shell game, taking the last piece loses the game. In the star game, taking it wins.",
        reflection: "How does the new rule change what you want to leave for the other player?",
      },
      uk: {
        contrast: "В обох іграх розмір купки й дозволені ходи однакові. У грі з мушлями той, хто бере останню мушлю, програє. У грі із зірочками той, хто бере останню зірочку, виграє.",
        reflection: "Як зміна правила впливає на те, скільки ти хочеш залишити іншому гравцеві?",
      },
      ru: {
        contrast: "В обеих играх размер кучки и допустимые ходы одинаковы. В игре с ракушками тот, кто берёт последнюю ракушку, проигрывает. В игре со звёздочками тот, кто берёт последнюю звёздочку, выигрывает.",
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

type FoundationPair = {
  starter: string;
  challenge: string;
  copy: Record<FoundationDirection, Record<Locale, PairCopy>>;
};

const foundationPairs: readonly FoundationPair[] = [
  {
    starter: "M121",
    challenge: "M046",
    copy: {
      challenge: {
        en: {
          contrast: "In the boat race, use the order clues to tell who must finish before a particular boat.",
          reflection: "What do the clues tell you about the order even when they leave some places open?",
        },
        uk: {
          contrast: "У перегонах човнів за підказками треба з’ясувати, хто обов’язково фінішує перед певним човном.",
          reflection: "Що можна дізнатися про порядок фінішу, якщо підказки не визначають усіх місць?",
        },
        ru: {
          contrast: "В гонке лодок по подсказкам нужно выяснить, кто обязательно финиширует раньше определённой лодки.",
          reflection: "Что можно узнать о порядке финиша, если подсказки не определяют все места?",
        },
      },
      starter: {
        en: {
          contrast: "At the garage, the clues are about three robots and the question asks who leaves first.",
          reflection: "What does each clue tell you about the two robots it names?",
        },
        uk: {
          contrast: "Біля гаража підказки стосуються трьох роботів. З’ясуй, хто виїжджає першим.",
          reflection: "Що каже кожна підказка про двох роботів, яких у ній названо?",
        },
        ru: {
          contrast: "В задаче про гараж подсказки относятся к трём роботам. Выясни, кто выезжает первым.",
          reflection: "Что говорит каждая подсказка о двух роботах, которых в ней назвали?",
        },
      },
    },
  },
  {
    starter: "M122",
    challenge: "M094",
    copy: {
      challenge: {
        en: {
          contrast: "For the locker, choose a digit for each of three places. Some digits are forbidden.",
          reflection: "How do the choices for a locker number differ from the choices for a badge?",
        },
        uk: {
          contrast: "У номері шафки треба вибрати цифру для кожного з трьох місць. Деякі цифри заборонено.",
          reflection: "Чим вибір цифр для номера шафки відрізняється від вибору літери й фігури для значка?",
        },
        ru: {
          contrast: "В номере шкафчика нужно выбрать цифру для каждого из трёх мест. Некоторые цифры запрещены.",
          reflection: "Чем выбор цифр для номера шкафчика отличается от выбора буквы и фигуры для значка?",
        },
      },
      starter: {
        en: {
          contrast: "For the badge, choose a letter and a shape from the two sets shown.",
          reflection: "Can you choose a shape before you decide which letter to use?",
        },
        uk: {
          contrast: "Для значка вибери літеру й фігуру з двох груп на малюнку.",
          reflection: "Чи можна вибрати фігуру ще до того, як вирішиш, яку літеру взяти?",
        },
        ru: {
          contrast: "Для значка выбери букву и фигуру из двух групп на рисунке.",
          reflection: "Можно ли выбрать фигуру ещё до того, как решишь, какую букву взять?",
        },
      },
    },
  },
  {
    starter: "M123",
    challenge: "M024",
    copy: {
      challenge: {
        en: {
          contrast: "The next game uses three trays and has a special rule for the first move.",
          reflection: "Once you empty a tray, what will the next player see?",
        },
        uk: {
          contrast: "У наступній грі є три лотки й особливе правило для першого ходу.",
          reflection: "Що залишиться суперникові після того, як ти спорожниш один лоток?",
        },
        ru: {
          contrast: "В следующей игре три лотка и особое правило для первого хода.",
          reflection: "Что останется у соперника после того, как ты опустошишь один лоток?",
        },
      },
      starter: {
        en: {
          contrast: "The apple game begins with two trees. The same rule applies on every turn.",
          reflection: "How does that change the moves available at the start?",
        },
        uk: {
          contrast: "Гра з яблуками починається з двох дерев. На кожному ході діє те саме правило.",
          reflection: "Як це змінює доступні ходи на початку?",
        },
        ru: {
          contrast: "Игра с яблоками начинается с двух деревьев. На каждом ходу действует одно и то же правило.",
          reflection: "Как это меняет возможные ходы в начале?",
        },
      },
    },
  },
];

export function isFoundationLibraryProblem(id: string) {
  return foundationPairs.some(pair => pair.starter === id);
}

export function relatedLibraryCase(problemId: string, locale: Locale): LibraryRelatedCase | undefined {
  for (const { ids: [first, second], copy } of pairs) {
    if (problemId === first) return { id: second, ...copy[locale] };
    if (problemId === second) return { id: first, ...copy[locale] };
  }

  const foundation = foundationPairs.find(pair => pair.starter === problemId || pair.challenge === problemId);
  if (!foundation) return undefined;
  const direction = problemId === foundation.starter ? "challenge" : "starter";
  return { id: foundation[direction], kind: "foundation", direction, ...foundation.copy[direction][locale] };
}
