import type { StoryInput } from "./divisibility-stories";
import { workbookRounds } from "./divisibility-workbook";

export type StoryDraft = StoryInput & { checked: boolean; worked: boolean };

export const blankStory: StoryDraft = {
  selected: [], direction: null, change: "", total: "", checked: false, worked: false,
};
export const storyRounds = workbookRounds(blankStory);
