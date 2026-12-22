import { groupExercise } from "./content/divisibility-groups";
import { gradeGroups } from "./learning/divisibility-groups";
import { groupRounds } from "./learning/divisibility-groups-book";
import type { Profile } from "./storage/learner";
import type { GroupEdit, ResolveGroupField } from "./learning/divisibility-group-edits";

export const groupsKey = "divisibility-groups-v1";
export const guidedGroupsKey = "divisibility-path-v1/work/groups";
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

export const resolveGroupField: ResolveGroupField = (profile, edit) => {
  const task = groupFieldDraft(profile, edit.caseId);
  return task ? {
    before: task.draft[edit.field],
    change: current => ({
      ...current,
      slices: { ...current.slices, [task.key]: groupRounds.edit(task.book, { [edit.field]: edit.value }) },
    }),
  } : null;
};
