import type { LibraryProblem } from "../content/library";
import type { Locale } from "../content/publication";
import type { Change, Profile } from "../storage/learner";
import { blankLibraryDraft, editLibraryDraft, type LibraryDraft } from "./library";

export function libraryDraftKey(caseId: string) {
  return "library-v1/case/" + caseId;
}

type AnswerState = Pick<LibraryDraft, "value" | "invalid" | "phase">;
export type LibraryAnswerTarget = { caseId: string; revision: number; locale: Locale; field: "value" };
type LibraryAnswerInput = LibraryAnswerTarget & { input: string };
export type LibraryAnswerEdit = LibraryAnswerInput & { before: AnswerState };
export type ResolveLibraryAnswer = (profile: Profile, edit: LibraryAnswerInput) => {
  before: AnswerState; change: Change;
} | null;

export function libraryAnswerTarget(item: Pick<LibraryProblem, "id" | "answer">, locale: Locale): LibraryAnswerTarget | null {
  // Library revision 1 shares equivalent confirmed numbers across editions.
  if (typeof item.answer !== "number") return null;
  return { caseId: item.id, revision: 1, locale, field: "value" };
}

export function sameLibraryAnswerTarget(a: LibraryAnswerTarget, b: LibraryAnswerTarget) {
  return a.caseId === b.caseId && a.revision === b.revision && a.locale === b.locale && a.field === b.field;
}

export function sameLibraryAnswerState(a: AnswerState, b: AnswerState) {
  // In addition to the value, protect a concurrent check of the same answer.
  return a.value === b.value && a.invalid === b.invalid && a.phase === b.phase;
}

export function readLibraryDraft(profile: Profile, caseId: string): LibraryDraft {
  return profile.slices[libraryDraftKey(caseId)] as LibraryDraft | undefined ?? blankLibraryDraft;
}

export function resolveLibraryAnswer(item: Pick<LibraryProblem, "id" | "answer">, locale: Locale): ResolveLibraryAnswer {
  const target = libraryAnswerTarget(item, locale);
  return (profile, edit) => {
    if (!target || !sameLibraryAnswerTarget(target, edit)) return null;
    const draft = readLibraryDraft(profile, target.caseId);
    const next = editLibraryDraft(item.answer, draft, { kind: "enter", value: edit.input });
    if (next === draft) return null;
    const { value, invalid, phase } = draft;
    return {
      before: { value, invalid, phase },
      change: current => ({
        ...current,
        slices: { ...current.slices, [libraryDraftKey(target.caseId)]: next },
      }),
    };
  };
}

export function latestLibraryAnswerEdits(edits: readonly LibraryAnswerEdit[]) {
  const pending: LibraryAnswerEdit[] = [];
  for (const edit of edits) {
    const index = pending.findIndex(previous => sameLibraryAnswerTarget(previous, edit));
    if (index < 0) pending.push(edit);
    else pending[index] = { ...edit, before: pending[index].before };
  }
  return pending;
}
