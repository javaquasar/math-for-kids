import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import type { Workbook } from "./content/publication";
import { arrange, type Rectangle } from "./math/arrays";
import { digits, type DigitView, type Place } from "./math/digits";

declare const __WORKBOOK__: Workbook;
export const models = __WORKBOOK__.models;
export const practiceCards = __WORKBOOK__.inventory.cards;
const start = models.arrays;

type History<T> = { current: T; before?: T; compare?: boolean; step: number };
export type Picture = Rectangle & { turned?: boolean };
type ArrayState = History<Picture> & {
  checking: boolean;
  verified: boolean;
  proposal: Pick<Rectangle, "supply" | "rows" | "columns">;
  pairs: boolean;
};
type DigitState = History<DigitView> & { place: Place };

export function startArray(checking = false): ArrayState {
  const { supply, rows, columns } = start;
  return { current: arrange(supply, rows), proposal: { supply, rows, columns },
    checking, verified: !checking, pairs: false, step: 0 };
}

export function startDigits(): DigitState {
  return { current: digits(models.digits.value), place: models.digits.place, step: 0 };
}

function useSessionState() {
  const [array, setArray] = useState(() => startArray());
  const [number, setNumber] = useState(startDigits);
  const [seen, setSeen] = useState<ReadonlySet<string>>(new Set());
  const remember = useCallback((keys: string[]) => {
    setSeen(old => keys.every(key => old.has(key)) ? old : new Set([...old, ...keys]));
  }, []);
  return { array, setArray, number, setNumber, seen, remember };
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
