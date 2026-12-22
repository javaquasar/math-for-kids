import { libraryExamples } from "../content/divisibility-library";
import { divisors, type Divisor } from "../math/divisibility";
import { inspectLibrary } from "../math/divisibility-library";

type Prediction = { answer: boolean | null; revealed: boolean; seen: boolean };
type Study = {
  divisor: Divisor;
  number: number;
  drafts: Readonly<Record<string, Prediction>>;
};
type Action =
  { type: "rule"; divisor: Divisor } |
  { type: "number"; number: number } |
  { type: "predict"; value: boolean } |
  { type: "show" } |
  { type: "repeat" };

const blank: Prediction = { answer: null, revealed: false, seen: false };
const key = ({ divisor, number }: Study) => divisor + "/" + number;
export const libraryPrediction = (state: Study) => state.drafts[key(state)] ?? blank;

export function startLibrary(divisor: Divisor): Study {
  return { divisor, number: libraryExamples[divisor][0], drafts: {} };
}

function edit(state: Study, change: Partial<Prediction>): Study {
  return { ...state, drafts: { ...state.drafts, [key(state)]: { ...libraryPrediction(state), ...change } } };
}

export function studyLibrary(state: Study, action: Action): Study {
  const draft = libraryPrediction(state);
  switch (action.type) {
    case "rule":
      if (state.divisor === action.divisor || !divisors.includes(action.divisor)) return state;
      return { ...state, divisor: action.divisor, number: libraryExamples[action.divisor][0] };
    case "number":
      if (state.number === action.number || !libraryExamples[state.divisor].includes(action.number)) return state;
      return { ...state, number: action.number };
    case "predict":
      return draft.revealed ? state : edit(state, { answer: action.value });
    case "show":
      return draft.revealed || draft.answer === null ? state : edit(state, { revealed: true, seen: true });
    case "repeat":
      return draft.revealed ? edit(state, { answer: null, revealed: false }) : state;
  }
}

export function libraryWorked(state: Study) {
  const { answer, revealed } = libraryPrediction(state);
  return revealed && answer !== null ? {
    prediction: answer,
    ...inspectLibrary(state.number, state.divisor),
  } : null;
}
