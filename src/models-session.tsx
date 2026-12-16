import { useSaved } from "./learner";
import { createContext, useCallback, useContext, type ReactNode } from "react";
import type { Workbook } from "./content/publication";
import { useLanguage } from "./language";
import { arrange, type Rectangle } from "./math/arrays";
import { digits, type DigitView, type Place } from "./math/digits";

type ModelContent = Workbook["models"];

type History<T> = { current: T; before?: T; compare?: boolean; step: number };
export type Picture = Rectangle & { turned?: boolean };
type ArrayState = History<Picture> & {
  checking: boolean;
  verified: boolean;
  proposal: Pick<Rectangle, "supply" | "rows" | "columns">;
  pairs: boolean;
};
type DigitState = History<DigitView> & { place: Place };

export function startArray(start: ModelContent["arrays"], checking = false): ArrayState {
  const { supply, rows, columns } = start;
  return { current: arrange(supply, rows), proposal: { supply, rows, columns },
    checking, verified: !checking, pairs: false, step: 0 };
}

export function startDigits(start: ModelContent["digits"]): DigitState {
  return { current: digits(start.value), place: start.place, step: 0 };
}

function useSessionState() {
  const { locale, workbook: { models } } = useLanguage();
  const [array, setArray] = useSaved("array", () => startArray(models.arrays));
  const [number, setNumber] = useSaved("number", () => startDigits(models.digits));
  const [seen, setSeen] = useSaved<ReadonlySet<string>>("seen", new Set());
  const [words, setWords] = useSaved<Record<string, ReadonlySet<string>>>("words", {});
  const remember = useCallback((keys: string[]) => {
    setSeen(old => keys.every(key => old.has(key)) ? old : new Set([...old, ...keys]));
    setWords(old => keys.every(key => old[locale]?.has(key)) ? old
      : { ...old, [locale]: new Set([...(old[locale] ?? []), ...keys]) });
  }, [locale, setSeen, setWords]);
  return { array, setArray, number, setNumber, seen, wordViews: words[locale] ?? new Set<string>(), remember };
}

const Models = createContext<ReturnType<typeof useSessionState> | null>(null);
export function ModelsSession({ children }: { children: ReactNode }) {
  const session = useSessionState();
  return <Models.Provider value={session}>{children}</Models.Provider>;
}

export function useModels() {
  const session = useContext(Models);
  if (!session) throw new Error("Missing models provider");
  return session;
}
