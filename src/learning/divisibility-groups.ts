import type { GroupExercise } from "../content/divisibility-groups";
import { groupFacts } from "../math/divisibility-groups";

export type GroupInput = { loose: string; remove: string; add: string };
export type GroupGrade =
  | { status: "right" }
  | { status: "empty"; field: keyof GroupInput }
  | { status: "format"; field: keyof GroupInput }
  | { status: "tooMany"; field: "loose" }
  | { status: "loose"; field: "loose" }
  | { status: "remove"; field: "remove" }
  | { status: "add"; field: "add" }
  | { status: "smaller"; field: "remove" | "add" }
  | { status: "exact"; field: "remove" | "add" }
  | { status: "swapped"; field: "remove" };

const fields = ["loose", "remove", "add"] as const;
const unsigned = /^(?:0|[1-9][0-9]{0,2})/;

export function gradeGroups(q: GroupExercise, input: GroupInput): GroupGrade {
  for (const field of fields) {
    const text = input[field];
    if (text === "") return { status: "empty", field };
    if (unsigned.exec(text)?.[0] !== text) return { status: "format", field };
  }

  const facts = groupFacts(q.total, q.size);
  const loose = Number(input.loose);
  const remove = Number(input.remove);
  const add = Number(input.add);
  if (loose >= q.size) return { status: "tooMany", field: "loose" };
  if (loose !== facts.loose) return { status: "loose", field: "loose" };
  if (facts.loose === 0 && (remove !== 0 || add !== 0)) return { status: "exact", field: remove !== 0 ? "remove" : "add" };
  if (facts.remove !== facts.add && remove === facts.add && add === facts.remove) return { status: "swapped", field: "remove" };
  if (remove !== facts.remove) {
    const reduced = q.total - remove;
    if (reduced > 0 && groupFacts(reduced, q.size).loose === 0) return { status: "smaller", field: "remove" };
    return { status: "remove", field: "remove" };
  }
  if (add !== facts.add) {
    if (groupFacts(q.total + add, q.size).loose === 0) return { status: "smaller", field: "add" };
    return { status: "add", field: "add" };
  }
  return { status: "right" };
}
