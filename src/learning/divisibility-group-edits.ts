import type { Locale } from "../content/publication";
import type { GroupInput } from "./divisibility-groups";
import type { Change, Profile } from "../storage/learner";

export type GroupField = {
  caseId: string;
  locale: Locale;
  field: keyof GroupInput;
  value: string;
};
export type GroupEdit = GroupField & { before: string };
export type ResolveGroupField = (profile: Profile, edit: GroupField) => { before: string; change: Change } | null;

export function sameGroupField(a: GroupField, b: GroupField) {
  return a.caseId === b.caseId && a.locale === b.locale && a.field === b.field;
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
