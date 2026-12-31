import type { LibraryHintLevel, LibraryProblem } from "../content/library";
import { readLibraryInteger } from "../math/library";
import type { LibraryModelDraft } from "./library-model";
import type { LibraryConstructionDraft } from "./library-construction";
import type { LibraryExplorationDraft } from "./library-exploration";
import type { LibraryJumpsDraft } from "./library-jumps";
import type { LibraryArrangementDraft } from "./library-arrangement";
import type { LibraryProductsDraft } from "./library-products";
import type { LibraryBalanceDraft } from "./library-balance";
import type { LibraryGeometryDraft } from "./library-geometry";
import type { LibraryGameDraft } from "./library-game";
import type { LibraryGraphDraft } from "./library-graph";
import type { LibraryProbabilityDraft } from "./library-probability";

export type LibraryDraft = {
  value: string | boolean | null;
  phase: "editing" | "checked" | "revealed";
  invalid: boolean;
  hint: boolean;
  hintLevel?: LibraryHintLevel;
  model?: LibraryModelDraft;
  exploration?: LibraryExplorationDraft;
  jumps?: LibraryJumpsDraft;
  construction?: LibraryConstructionDraft;
  constructionOpen?: boolean;
  arrangement?: LibraryArrangementDraft;
  products?: LibraryProductsDraft;
  balance?: LibraryBalanceDraft;
  geometry?: LibraryGeometryDraft;
  game?: LibraryGameDraft;
  graph?: LibraryGraphDraft;
  probability?: LibraryProbabilityDraft;
};

export const blankLibraryDraft: LibraryDraft = { value: null, phase: "editing", invalid: false, hint: false };

export function libraryIntegerEntry(text: string) {
  const value = text.trim();
  if (!value) return { value: null, invalid: false };
  if (readLibraryInteger(value) === null) return { value: null, invalid: true };
  return { value, invalid: false };
}

type Action =
  | { kind: "enter"; value: string | boolean }
  | { kind: "toggleHint"; level: LibraryHintLevel }
  | { kind: "check" | "hint" | "reveal" | "retry" };

export function libraryResult(answer: number | boolean, draft: LibraryDraft) {
  if (draft.phase === "revealed") return "revealed";
  if (draft.phase === "editing") return draft.invalid ? "invalid" : null;
  if (draft.invalid) return "invalid";
  if (draft.value === null) return "blank";
  if (typeof answer === "boolean") return draft.value === answer ? "correct" : "incorrect";
  const value = typeof draft.value === "string" ? readLibraryInteger(draft.value) : null;
  if (value === null) return "invalid";
  return value === answer ? "correct" : "incorrect";
}

function openHintLevel(draft: LibraryDraft): LibraryHintLevel | undefined {
  // Earlier drafts only stored whether the original hint was visible. It is now level 2.
  return draft.hint ? 2 : draft.hintLevel;
}

export function openLibraryHint(item: Pick<LibraryProblem, "hints">, draft: LibraryDraft, level: LibraryHintLevel) {
  return openHintLevel(draft) === level ? item.hints?.[level - 1] : undefined;
}

export function libraryMistakeFeedback(item: Pick<LibraryProblem, "answer" | "mistakeFeedback">, draft: LibraryDraft) {
  const feedback = item.mistakeFeedback;
  if (!feedback || typeof item.answer !== "number" || draft.phase !== "checked" || draft.invalid ||
    typeof draft.value !== "string") return undefined;
  const value = readLibraryInteger(draft.value);
  return value !== item.answer && value === feedback.value ? feedback.text : undefined;
}

export function editLibraryDraft(answer: number | boolean, draft: LibraryDraft, action: Action): LibraryDraft {
  if (action.kind === "retry") return blankLibraryDraft;
  const result = libraryResult(answer, draft);
  if (result === "correct" || result === "revealed") return draft;
  switch (action.kind) {
    case "hint": return { ...draft, hint: !draft.hint };
    case "toggleHint": return {
      ...draft, hint: false, hintLevel: openHintLevel(draft) === action.level ? undefined : action.level,
    };
    case "reveal": return { ...draft, phase: "revealed" };
    case "check": return { ...draft, phase: "checked" };
    case "enter": {
      const entry = typeof action.value === "string"
        ? libraryIntegerEntry(action.value) : { value: action.value, invalid: false };
      return { ...draft, ...entry, phase: "editing" };
    }
  }
}
