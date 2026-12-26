import { readLibraryInteger } from "../math/library";
import type { LibraryModelDraft } from "./library-model";

export type LibraryDraft = {
  value: string | boolean | null;
  phase: "editing" | "checked" | "revealed";
  invalid: boolean;
  hint: boolean;
  model?: LibraryModelDraft;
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

export function editLibraryDraft(answer: number | boolean, draft: LibraryDraft, action: Action): LibraryDraft {
  if (action.kind === "retry") return blankLibraryDraft;
  const result = libraryResult(answer, draft);
  if (result === "correct" || result === "revealed") return draft;
  switch (action.kind) {
    case "hint": return { ...draft, hint: !draft.hint };
    case "reveal": return { ...draft, phase: "revealed" };
    case "check": return { ...draft, phase: "checked" };
    case "enter": {
      const entry = typeof action.value === "string"
        ? libraryIntegerEntry(action.value) : { value: action.value, invalid: false };
      return { ...draft, ...entry, phase: "editing" };
    }
  }
}
