import { libraryTopics, type LibraryProblem, type LibraryTopic } from "../content/library";

export const libraryMixedKey = "library-v1/mixed";

export type LibraryMixedView = "catalogue" | "overview" | "problem";
export type LibraryMixed = { topics: LibraryTopic[]; ids: string[]; index: number; view: LibraryMixedView };
export type LibraryMixedAction =
  | { kind: "start"; topics: readonly LibraryTopic[] }
  | { kind: "next-set"; from: readonly string[] }
  | { kind: "open"; id: string }
  | { kind: "overview" | "leave" };

type MixedProblem = Pick<LibraryProblem, "id" | "level" | "topic">;

function record(value: unknown): Record<string, unknown> | undefined {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return undefined;
  return value as Record<string, unknown>;
}

export function libraryMixedView(value: unknown): LibraryMixedView | undefined {
  const view = record(value)?.view;
  return view === "catalogue" || view === "overview" || view === "problem" ? view : undefined;
}

function pools(problems: readonly MixedProblem[]) {
  const sorted = [...problems].sort((a, b) => a.level - b.level || a.id.localeCompare(b.id, "en"));
  return libraryTopics.map(topic => ({ topic, ids: sorted.filter(problem => problem.topic === topic).map(problem => problem.id) }));
}

export function libraryMixedAvailable(problems: readonly MixedProblem[]) {
  return pools(problems).filter(pool => pool.ids.length >= 2).map(pool => pool.topic);
}

export function libraryMixedPreferred(value: unknown, available: readonly LibraryTopic[]) {
  const topics = record(value)?.topics;
  return Array.isArray(topics) ? available.filter(topic => topics.includes(topic)).slice(0, 3) : [];
}

function same<T>(first: readonly T[], second: readonly T[]) {
  return first.length === second.length && first.every((value, index) => value === second[index]);
}

export function parseLibraryMixed(value: unknown): LibraryMixed | undefined {
  const raw = record(value);
  const view = libraryMixedView(raw);
  if (!raw || !view || !Array.isArray(raw.topics) || !Array.isArray(raw.ids) || typeof raw.index !== "number") return undefined;
  const topics = libraryTopics.filter(topic => (raw.topics as unknown[]).includes(topic));
  if (topics.length < 2 || topics.length > 3 || !same(topics, raw.topics)) return undefined;
  if (raw.ids.length !== topics.length * 2 || new Set(raw.ids).size !== raw.ids.length ||
      !Number.isInteger(raw.index) || raw.index < 0 || raw.index >= raw.ids.length) return undefined;
  const ids = raw.ids.filter((id): id is string => typeof id === "string");
  if (ids.length !== raw.ids.length) return undefined;
  return { topics, ids, index: raw.index, view };
}

export function readLibraryMixed(value: unknown, problems: readonly MixedProblem[]): LibraryMixed | undefined {
  const series = parseLibraryMixed(value);
  if (!series) return undefined;
  const byId = new Map(problems.map(problem => [problem.id, problem.topic]));
  return series.ids.every((id, index) => byId.get(id) === series.topics[index % series.topics.length]) ? series : undefined;
}

function newMixed(problems: readonly MixedProblem[], requested: readonly LibraryTopic[], previous?: LibraryMixed) {
  const topics = libraryTopics.filter(topic => requested.includes(topic));
  if (topics.length < 2 || topics.length > 3 || topics.length !== requested.length) return undefined;
  const selected = pools(problems).filter(pool => topics.includes(pool.topic));
  const pairs = [];
  for (const [index, { ids }] of selected.entries()) {
    if (ids.length < (previous ? 4 : 2)) return undefined;
    if (!previous) {
      pairs.push(ids.slice(0, 2));
      continue;
    }
    const last = previous.ids[index + topics.length];
    const start = ids.indexOf(last) + 1;
    const rotated = ids.slice(start).concat(ids.slice(0, start));
    pairs.push(rotated.filter(id => !previous.ids.includes(id)).slice(0, 2));
  }
  const ids = pairs.map(pair => pair[0]).concat(pairs.map(pair => pair[1]));
  return { topics, ids, index: 0, view: "overview" } satisfies LibraryMixed;
}

export function editLibraryMixed(
  value: unknown, problems: readonly MixedProblem[], action: LibraryMixedAction,
): LibraryMixed | null | undefined {
  const current = readLibraryMixed(value, problems);
  switch (action.kind) {
    case "start":
      return current && same(current.topics, libraryTopics.filter(topic => action.topics.includes(topic)))
        ? undefined : newMixed(problems, action.topics);
    case "next-set":
      return current?.view === "overview" && same(action.from, current.ids)
        ? newMixed(problems, current.topics, current) : undefined;
    case "open": {
      if (!current) return undefined;
      const index = current.ids.indexOf(action.id);
      if (index < 0 || current.view === "problem" && current.index === index) return undefined;
      return { ...current, index, view: "problem" };
    }
    case "overview":
      return current && current.view !== "overview" ? { ...current, view: "overview" } : undefined;
    case "leave":
      if (current) return current.view !== "catalogue" ? { ...current, view: "catalogue" } : undefined;
      return value != null && libraryMixedView(value) !== "catalogue" ? null : undefined;
  }
}
