import type { StoryExercise } from "../content/divisibility-stories";
import { matchingPlans, storyFacts, type StoryDirection } from "../math/divisibility-stories";

export type StoryInput = { selected: number[]; direction: StoryDirection | null; change: string; total: string };
export type StoryGrade = { status: "right" } | {
  status: "plans" | "direction" | "blank" | "format" | "range" | "swapped" | "arithmetic" | "onePlan" | "neither" | "closer";
  field: keyof StoryInput;
};

const unsigned = /^[0-9]{1,3}/;

export function gradeStory(q: StoryExercise, input: StoryInput): StoryGrade {
  if (input.selected.length !== q.sizes.length || q.sizes.some(size => !input.selected.includes(size))) {
    return { status: "plans", field: "selected" };
  }
  if (input.direction !== q.direction) return { status: "direction", field: "direction" };
  for (const field of ["change", "total"] as const) {
    const text = input[field];
    if (text === "") return { status: "blank", field };
    if (unsigned.exec(text)?.[0] !== text) return { status: "format", field };
  }

  const change = Number(input.change);
  const total = Number(input.total);
  const facts = storyFacts(q.start, q.sizes, q.direction);
  if (change === facts.total && total === facts.change) return { status: "swapped", field: "change" };
  const adjusted = q.direction === "add" ? q.start + change : q.start - change;
  if (adjusted < 1 || adjusted > 999) return { status: "range", field: "change" };
  if (total < 1) return { status: "range", field: "total" };
  if (adjusted !== total) return { status: "arithmetic", field: "total" };
  const passes = matchingPlans(total, q.sizes);
  if (passes === 1) return { status: "onePlan", field: "total" };
  if (passes === 0) return { status: "neither", field: "total" };
  if (change !== facts.change) return { status: "closer", field: "change" };
  return { status: "right" };
}
