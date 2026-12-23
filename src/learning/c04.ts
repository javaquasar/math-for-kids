export type CaseId = "A" | "B" | "D" | "E" | "F" | "G" | "K" | "L" | "M" | "N" | "O" | "P";

type CaseIdentity = {
  caseId: CaseId;
  equivalenceId: string;
  cardId: string;
  revision: number;
  checkId: string;
  skillId: string;
  locale: "en" | "uk" | "ru";
};

export type ChoiceCase = CaseIdentity & { optionIds: string[] };
export type Outcome = "independent" | "assisted" | "miss" | "correction";

export type Attempt = CaseIdentity & {
  eventId: string;
  responseKind: "choice";
  optionId: string;
  helped: boolean;
  exposed: boolean;
  outcome: Outcome;
};

export type Session = {
  cases: ChoiceCase[];
  caseId: CaseId;
  selected: string | null;
  phase: "prompt" | "miss" | "explanation";
  outcome: Outcome | null;
  clueOpen: boolean;
  helped: boolean;
  exposed: boolean;
  attempts: Attempt[];
  error: "blank" | null;
};

export type Action =
  | { type: "select"; optionId: string }
  | { type: "clue" }
  | { type: "hideClue" }
  | { type: "rule" }
  | { type: "check"; caseId: CaseId; eventId: string; expectedOptionId: string; mediaReady: boolean }
  | { type: "reveal"; caseId: CaseId; mediaReady: boolean }
  | { type: "retry" }
  | { type: "next" };

function openPrompt(caseId: CaseId) {
  return {
    caseId, selected: null, phase: "prompt", outcome: null, clueOpen: false, error: null,
  } as const;
}

export function initialSession(cases: ChoiceCase[]): Session {
  if (!cases.some((item) => item.caseId === "A") ||
      new Set(cases.map((item) => item.caseId)).size !== cases.length) {
    throw new Error("C04 requires case A and unique case IDs");
  }
  return {
    ...openPrompt("A"), cases, helped: false, exposed: false, attempts: [],
  };
}

function check(state: Session, action: Extract<Action, { type: "check" }>): Session {
  if (state.phase !== "prompt" || action.caseId !== state.caseId || !action.mediaReady ||
      !action.eventId.trim() || state.attempts.some(({ eventId }) => eventId === action.eventId)) return state;

  if (state.selected === null) return { ...state, error: "blank" };
  const active = state.cases.find(({ caseId }) => caseId === state.caseId);
  if (!active || !active.optionIds.includes(state.selected) || !active.optionIds.includes(action.expectedOptionId)) {
    return state;
  }

  let outcome: Outcome;
  if (state.selected !== action.expectedOptionId) outcome = "miss";
  else if (state.helped || state.exposed) outcome = "assisted";
  else if (state.attempts.some(({ caseId }) => caseId === state.caseId)) outcome = "correction";
  else outcome = "independent";

  const attempt: Attempt = {
    eventId: action.eventId,
    cardId: active.cardId,
    revision: active.revision,
    checkId: active.checkId,
    skillId: active.skillId,
    caseId: active.caseId,
    equivalenceId: active.equivalenceId,
    locale: active.locale,
    responseKind: "choice",
    optionId: state.selected,
    helped: state.helped,
    exposed: state.exposed,
    outcome,
  };
  const correct = outcome !== "miss";
  return {
    ...state,
    phase: correct ? "explanation" : "miss",
    outcome,
    clueOpen: correct ? false : state.clueOpen,
    exposed: state.exposed || correct,
    attempts: [...state.attempts, attempt],
    error: null,
  };
}

export function reduceSession(state: Session, action: Action): Session {
  switch (action.type) {
    case "select": {
      if (state.phase !== "prompt") return state;
      const active = state.cases.find(({ caseId }) => caseId === state.caseId);
      if (!active?.optionIds.includes(action.optionId)) return state;
      return { ...state, selected: action.optionId, error: null };
    }
    case "clue":
      return state.phase === "explanation" || state.clueOpen
        ? state : { ...state, clueOpen: true, helped: true };
    case "hideClue":
      return state.clueOpen ? { ...state, clueOpen: false } : state;
    case "rule":
      return state.helped ? state : { ...state, helped: true };
    case "check":
      return check(state, action);
    case "reveal":
      if (state.phase === "explanation" || action.caseId !== state.caseId || !action.mediaReady ||
          (state.phase !== "miss" && !state.helped)) return state;
      return { ...state, phase: "explanation", clueOpen: false, exposed: true, error: null };
    case "retry":
      return state.phase === "prompt" ? state : { ...state, ...openPrompt(state.caseId) };
    case "next": {
      if (state.phase !== "explanation") return state;
      const index = state.cases.findIndex(item => item.caseId === state.caseId);
      const fresh = state.cases[index + 1];
      if (index < 0 || !fresh || state.cases.some((item, i) =>
        i <= index && item.equivalenceId === fresh.equivalenceId)) return state;
      return { ...state, ...openPrompt(fresh.caseId), helped: false, exposed: false };
    }
  }
}
