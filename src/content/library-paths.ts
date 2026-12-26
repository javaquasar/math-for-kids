import type { Locale } from "./publication";

export type LibraryPath = Readonly<{
  id: string;
  title: string;
  goal: string;
  steps: readonly Readonly<{ id: string; prompt: string }>[];
}>;

type PathEdition<ProblemId extends string> = {
  title: string;
  goal: string;
  prompts: Record<ProblemId, string>;
};

function definePath<const ProblemId extends string>(
  id: string,
  problemIds: readonly ProblemId[],
  editions: Record<Locale, PathEdition<NoInfer<ProblemId>>>,
): (locale: Locale) => LibraryPath {
  return (locale) => {
    const { title, goal, prompts } = editions[locale];
    return { id, title, goal, steps: problemIds.map((id) => ({ id, prompt: prompts[id] })) };
  };
}

const paths = [
  definePath("reverse", ["M012", "M014", "M034"], {
    en: {
      title: "Work backwards",
      goal: "Start at the end and undo changes to find what came before.",
      prompts: {
        M012: "When you work back from the screen, why does the order of the machine’s actions matter?",
        M014: "Which part of your plan can you reuse for each visit to the kiosk?",
        M034: "When you undo one transfer, how does the number of counters change in each of the two bins?",
      },
    },
    uk: {
      title: "Від кінця до початку",
      goal: "Почни з результату й крок за кроком з’ясуй, що було раніше.",
      prompts: {
        M012: "Чому важливий порядок дій машини, коли міркуєш від числа на екрані до початку?",
        M014: "Яку частину свого плану можна повторити для кожного відвідування кіоску?",
        M034: "Коли скасовуєш одне перекладання, як змінюється кількість фішок у кожній із двох скриньок?",
      },
    },
    ru: {
      title: "От конца к началу",
      goal: "Начни с результата и шаг за шагом выясни, что было раньше.",
      prompts: {
        M012: "Почему важен порядок действий машины, когда идёшь от числа на экране к началу?",
        M014: "Какую часть своего плана можно повторить для каждого посещения киоска?",
        M034: "Как меняется число фишек в каждом из двух ящиков, если отменить одно перекладывание?",
      },
    },
  }),
  definePath("pairs", ["M051", "M052", "M058", "M009"], {
    en: {
      title: "Does order matter?",
      goal: "See when swapping two choices makes a new result and when it repeats one.",
      prompts: {
        M051: "If two children swap jobs, what changes?",
        M052: "What changes if you name the same two stalls in the opposite order?",
        M058: "Would it be easier to list the stations that open or the ones that stay closed?",
        M009: "Sort the cards into old and new. What do the new cards have in common?",
      },
    },
    uk: {
      title: "Чи важливий порядок?",
      goal: "З’ясуй, коли перестановка двох елементів дає новий варіант, а коли повторює вже відомий.",
      prompts: {
        M051: "Що зміниться, якщо двоє дітей поміняються завданнями?",
        M052: "Що зміниться, якщо назвати ті самі дві майстерні у зворотному порядку?",
        M058: "Що легше перелічити — відкриті станції чи закриті?",
        M009: "Поділи картки на старі й нові. Що спільного в нових картках?",
      },
    },
    ru: {
      title: "Важен ли порядок?",
      goal: "Разберись, когда перестановка двух элементов даёт новый вариант, а когда повторяет известный.",
      prompts: {
        M051: "Что изменится, если двое детей поменяются заданиями?",
        M052: "Что изменится, если назвать те же две мастерские в обратном порядке?",
        M058: "Что проще перечислить — открытые станции или закрытые?",
        M009: "Раздели карточки на старые и новые. Что общего у новых карточек?",
      },
    },
  }),
  definePath("remainders", ["M073", "M088", "M080", "M095"], {
    en: {
      title: "Work with leftovers",
      goal: "Use what’s left over to see how far you are from full groups.",
      prompts: {
        M073: "When you only want the leftovers, which tiles can you put aside?",
        M088: "How are the leftover buttons and the empty spaces in the next tray related?",
        M080: "Show adding and removing on a number line. How can you compare the two changes?",
        M095: "How can the amounts left outside full groups help when you don’t know the three numbers?",
      },
    },
    uk: {
      title: "Що лишається поза групами?",
      goal: "За тим, що лишилося поза групами, з’ясуй, скільки предметів додати або забрати.",
      prompts: {
        M073: "На які плитки можна не зважати, якщо цікавлять лише ті, що лишилися поза групами?",
        M088: "Як пов’язані ґудзики, що лишилися, і вільні місця в наступному лотку?",
        M080: "Покажи додавання й віднімання на числовій прямій. Як порівняти ці дві зміни?",
        M095: "Як може допомогти те, що лишається поза повними групами, якщо ти не знаєш самих чисел?",
      },
    },
    ru: {
      title: "Что остаётся вне групп?",
      goal: "По тому, что осталось вне групп, выясни, сколько предметов нужно добавить или убрать.",
      prompts: {
        M073: "Какие плитки можно не учитывать, если важны только те, что остались вне групп?",
        M088: "Как связаны оставшиеся пуговицы и свободные места в следующем лотке?",
        M080: "Покажи прибавление и вычитание на числовой прямой. Как сравнить эти два изменения?",
        M095: "Как может помочь то, что остаётся вне полных групп, если ты не знаешь самих чисел?",
      },
    },
  }),
  definePath("always", ["M065", "M066", "M067", "M075"], {
    en: {
      title: "Does it always work?",
      goal: "Look for a reason that covers every case or an example that breaks the rule.",
      prompts: {
        M065: "Would your reasoning still work if every shelf had one more group of tiles?",
        M066: "If you try a small sticker pack, which condition must your example still meet?",
        M067: "How can you check the same bead count with all three tray sizes?",
        M075: "If the stop numbers were larger, could any new amounts be left outside full groups of six?",
      },
    },
    uk: {
      title: "Чи завжди це працює?",
      goal: "Знайди пояснення для всіх випадків або приклад, у якому правило не працює.",
      prompts: {
        M065: "Чи спрацює твоє міркування, якщо на кожну полицю додати ще одну групу плиток?",
        M066: "Яку умову має виконувати приклад із малою пачкою наліпок?",
        M067: "Як перевірити ту саму кількість намистин у лотках усіх трьох розмірів?",
        M075: "Якщо взяти більші номери зупинок, чи може поза повними групами по шість лишитися інша кількість?",
      },
    },
    ru: {
      title: "Всегда ли это работает?",
      goal: "Найди объяснение для всех случаев или пример, в котором правило не работает.",
      prompts: {
        M065: "Сработает ли твоё рассуждение, если на каждую полку добавить ещё одну группу плиток?",
        M066: "Какому условию должен отвечать пример с маленькой пачкой наклеек?",
        M067: "Как проверить одно и то же число бусин с лотками всех трёх размеров?",
        M075: "Если взять номера остановок побольше, может ли вне полных групп по шесть оказаться другое число?",
      },
    },
  }),
  definePath("boards", ["M102", "M071", "M079"], {
    en: {
      title: "Clues on a board",
      goal: "Compare a fixed target with boards where each clue sets a rule.",
      prompts: {
        M102: "How can you tell whether fewer moves could reach the same target?",
        M071: "If you change a shaded square, which totals should you check again?",
        M079: "Can one light affect more than one clue? How could you check?",
      },
    },
    uk: {
      title: "Клітинки й підказки",
      goal: "Порівняй дошку, де є готовий зразок, із дошками, де треба виконати умови.",
      prompts: {
        M102: "Як перевірити, чи можна відтворити той самий зразок за меншу кількість ходів?",
        M071: "Якщо змінити колір клітинки, які підсумки варто перевірити знову?",
        M079: "Чи може одна лампочка вплинути на кілька клітинок із числами? Як це перевірити?",
      },
    },
    ru: {
      title: "Клетки и подсказки",
      goal: "Сравни поле с готовым образцом и поля, на которых нужно выполнить условия.",
      prompts: {
        M102: "Как проверить, можно ли получить тот же узор за меньшее число ходов?",
        M071: "Если изменить цвет клетки, какие итоги нужно проверить снова?",
        M079: "Может ли одна лампочка повлиять на несколько клеток с числами? Как это проверить?",
      },
    },
  }),
  definePath("cuts", ["M007", "M070", "M043", "M041"], {
    en: {
      title: "Split and count",
      goal: "Track how the count changes when you split one piece or group.",
      prompts: {
        M007: "What can you count after each cut, even if the pieces have different shapes?",
        M070: "How can the number of turns help you tell who cannot move?",
        M043: "How does keeping track of turns change when four players take part?",
        M041: "Why might the starting number of rolls matter if both choices make the same number of strips?",
      },
    },
    uk: {
      title: "Поділи й порахуй",
      goal: "Простеж, як змінюється кількість, коли ділиш один шматок або одну групу.",
      prompts: {
        M007: "Що можна порахувати після кожного розрізу, навіть якщо шматки мають різну форму?",
        M070: "Як кількість ходів підкаже, хто не зможе зробити хід?",
        M043: "Як змінюється відлік ходів, коли грають четверо?",
        M041: "Чому важлива початкова кількість рулонів, якщо в обох випадках виходить однакова кількість смуг?",
      },
    },
    ru: {
      title: "Раздели и посчитай",
      goal: "Проследи, как меняется количество, когда делишь один кусок или одну группу.",
      prompts: {
        M007: "Что можно посчитать после каждого разреза, даже если куски разной формы?",
        M070: "Как число ходов подскажет, кто не сможет сделать ход?",
        M043: "Как меняется отсчёт ходов, когда играют четверо?",
        M041: "Почему важно начальное число рулонов, если в обоих случаях получается одинаковое число полос?",
      },
    },
  }),
];

type LibraryPathWords = {
  title: string;
  backToCatalogue: string;
  backToTrail: string;
  position: (current: number, total: number) => string;
  reflection: string;
};

const words = {
  en: {
    title: "Strategy trails",
    backToCatalogue: "Back to the catalogue",
    backToTrail: "Back to the trail",
    position: (current, total) => `Step ${current} of ${total}`,
    reflection: "Think about your strategy",
  },
  uk: {
    title: "Маршрути розв’язування",
    backToCatalogue: "Назад до каталогу",
    backToTrail: "Назад до маршруту",
    position: (current, total) => `Крок ${current} із ${total}`,
    reflection: "Як ти міркуєш?",
  },
  ru: {
    title: "Маршруты решения задач",
    backToCatalogue: "Назад к каталогу",
    backToTrail: "Назад к маршруту",
    position: (current, total) => `Шаг ${current} из ${total}`,
    reflection: "Как ты рассуждаешь?",
  },
} satisfies Record<Locale, LibraryPathWords>;

export function libraryPaths(locale: Locale): readonly LibraryPath[] {
  return paths.map((path) => path(locale));
}

export function libraryPathWords(locale: Locale): LibraryPathWords {
  return words[locale];
}
