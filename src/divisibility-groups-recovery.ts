import { groupExercise } from "./content/divisibility-groups";
import type { Locale } from "./content/publication";
import { gradeGroups, type GroupInput } from "./learning/divisibility-groups";
import { groupRounds } from "./learning/divisibility-groups-book";
import type { Profile } from "./storage/learner";

export const groupsKey = "divisibility-groups-v1";
export const guidedGroupsKey = "divisibility-path-v1/work/groups";
export type GroupField = {
  caseId: string;
  locale: Locale;
  field: keyof GroupInput;
  value: string;
};
export type GroupEdit = GroupField & { before: string };

export function sameGroupField(a: GroupField, b: GroupField) {
  return a.caseId === b.caseId && a.locale === b.locale && a.field === b.field;
}

export function groupFieldDraft(profile: Profile, caseId: string) {
  const guided = caseId.startsWith("path/");
  const key = guided ? guidedGroupsKey : groupsKey;
  const book = profile.slices[key] as ReturnType<typeof groupRounds.initial> | undefined ?? groupRounds.initial();
  const { seed, index } = book.current;
  const question = groupExercise(seed, index);
  if ((guided ? "path/" + question.id : question.id) !== caseId) return null;
  const draft = groupRounds.read(book);
  if (draft.worked || draft.checked && gradeGroups(question, draft).status === "right") return null;
  return { book, draft, key };
}

export function canReapplyGroupEdit(profile: Profile, edit: GroupEdit) {
  const task = groupFieldDraft(profile, edit.caseId);
  return task !== null && task.draft[edit.field] === edit.before;
}

export function latestGroupEdits(edits: readonly GroupEdit[]) {
  const pending: GroupEdit[] = [];
  for (const edit of edits) {
    const index = pending.findIndex(previous => sameGroupField(previous, edit));
    if (index < 0) pending.push(edit);
    else pending[index] = { ...edit, before: pending[index].before };
  }
  return pending.filter(edit => edit.value !== edit.before);
}
