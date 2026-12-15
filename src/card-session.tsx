import { createContext, useContext, useReducer, useRef, useState, type ReactNode } from "react";
import type { Solution, Workbook } from "./content/publication";
import { initialSession, reduceSession } from "./learning/c04";

declare const __WORKBOOK__: Workbook;
const cases = __WORKBOOK__.prompts.map(prompt => prompt.identity);

function useCardState() {
  const [state, dispatch] = useReducer(reduceSession, cases, initialSession);
  const started = useRef(false);
  const [replay, setReplay] = useState(false);
  const [clue, setClue] = useState<string>();
  const [solution, setSolution] = useState<Solution>();
  const prompt = __WORKBOOK__.prompts.find(item => item.identity.caseId === state.caseId);
  if (!prompt) throw new Error("Missing C04 prompt");
  function next() {
    setReplay(false);
    setClue(undefined);
    setSolution(undefined);
    dispatch({ type: "next" });
  }
  return { state, dispatch, started, prompt, replay, setReplay, clue, setClue, solution, setSolution, next };
}

const Context = createContext<ReturnType<typeof useCardState> | null>(null);

export function CardSession({ children }: { children: ReactNode }) {
  const value = useCardState();
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useCard() {
  const card = useContext(Context);
  if (!card) throw new Error("Missing card session");
  return card;
}
