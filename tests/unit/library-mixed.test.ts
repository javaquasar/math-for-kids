import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { libraryTopics, type LibraryProblem, type LibraryTopic } from "../../src/content/library";
import { libraryEdition, readLibrary } from "../../src/content/library-publication";
import { editLibraryMixed, libraryMixedAvailable, libraryMixedPreferred, libraryMixedView, parseLibraryMixed, readLibraryMixed,
  type LibraryMixed } from "../../src/learning/library-mixed";

const levels = [2, 1, 1, 2, 3] as const;
const bank = libraryTopics.flatMap((topic, index) => levels.map((level, position) => ({
  id: "M" + String(5 * index + position + 1).padStart(3, "0"), topic, level,
}))).reverse();
const topicOrder = libraryTopics.map(topic => bank.filter(item => item.topic === topic)
  .sort((a, b) => a.level - b.level || a.id.localeCompare(b.id)).map(item => item.id));
const pairs = libraryTopics.flatMap((first, index) => libraryTopics.slice(index + 1).map(second => [first, second]));
const triples = libraryTopics.flatMap((first, index) => libraryTopics.slice(index + 1).flatMap((second, next) =>
  libraryTopics.slice(index + next + 2).map(third => [first, second, third])));
const selections = [...pairs, ...triples];
const idsToTopic = new Map(bank.map(item => [item.id, item.topic]));

function start(topics: readonly LibraryTopic[], problems: readonly Pick<LibraryProblem, "id" | "topic" | "level">[] = bank) {
  const started = editLibraryMixed(null, problems, { kind: "start", topics });
  expect(started).toBeTruthy();
  return started as LibraryMixed;
}

test("all 84 pairs and triples interleave the easiest two from each topic regardless of click or edition order", () => {
  expect(selections).toHaveLength(84);
  for (const topics of selections) {
    const expected = topics.map(topic => topicOrder[libraryTopics.indexOf(topic)][0])
      .concat(topics.map(topic => topicOrder[libraryTopics.indexOf(topic)][1]));
    const current = start(topics.toReversed());
    expect(current).toEqual({ topics, ids: expected, index: 0, view: "overview" });
    expect(current.ids.map(id => idsToTopic.get(id))).toEqual([...topics, ...topics]);
    expect(readLibraryMixed(current, bank.toReversed())).toEqual(current);
    const next = editLibraryMixed(current, bank, { kind: "next-set", from: current.ids });
    expect(next?.ids.map(id => idsToTopic.get(id))).toEqual([...topics, ...topics]);
    expect(next?.ids.some(id => current.ids.includes(id))).toBe(false);
  }
});

test("rotation visits a complete odd-sized pool, wraps steadily and does not apply the same command twice", () => {
  const topics = ["patterns", "numbers", "geometry"] as const;
  const initial = start(topics);
  const combinations = [];
  let round = initial;
  for (let turn = 0; turn < 5; turn++) {
    combinations.push(round.ids);
    const action = { kind: "next-set", from: round.ids } as const;
    const updated = editLibraryMixed(round, bank, action)!;
    expect(updated).toBeTruthy();
    expect(editLibraryMixed(updated, bank, action)).toBeUndefined();
    expect(updated.ids.some(id => round.ids.includes(id))).toBe(false);
    round = updated;
  }
  expect(round).toEqual(initial);
  expect(new Set(combinations.flat().filter(id => idsToTopic.get(id) === "patterns"))).toEqual(new Set(topicOrder[0]));
});

test("case and catalogue transitions preserve the selected place, and the same topic combination leaves it alone", () => {
  const overview = start(["numbers", "logic"]);
  const opened = editLibraryMixed(overview, bank, { kind: "open", id: overview.ids[2] })!;
  expect(opened).toEqual({ ...overview, index: 2, view: "problem" });
  expect(editLibraryMixed(opened, bank, { kind: "open", id: "M999" })).toBeUndefined();
  expect(editLibraryMixed(opened, bank, { kind: "start", topics: ["logic", "numbers"] })).toBeUndefined();
  expect(editLibraryMixed(opened, bank, { kind: "next-set", from: opened.ids })).toBeUndefined();
  const closed = editLibraryMixed(opened, bank, { kind: "leave" });
  expect(closed).toEqual({ ...opened, view: "catalogue" });
  expect(readLibraryMixed(closed, bank)).toEqual(closed);
  expect(editLibraryMixed(closed, bank, { kind: "overview" })).toEqual({ ...opened, view: "overview" });
  expect(editLibraryMixed(closed, bank, { kind: "start", topics: ["counting", "motion"] }))
    .toEqual(start(["counting", "motion"]));
});

test("incomplete topics can stay available for a first set but cannot cause a repeated or undersized replacement", () => {
  const incomplete = bank.filter(item => item.topic !== "patterns" || Number(item.id.slice(1)) < 4)
    .filter(item => item.topic !== "motion" || item.id === "M036");
  expect(libraryMixedAvailable(incomplete)).toContain("patterns");
  expect(libraryMixedAvailable(incomplete)).not.toContain("motion");
  expect(editLibraryMixed(null, incomplete, { kind: "start", topics: ["motion", "numbers"] })).toBeUndefined();
  const series = start(["patterns", "numbers"], incomplete);
  expect(series.ids).toHaveLength(4);
  expect(editLibraryMixed(series, incomplete, { kind: "next-set", from: series.ids })).toBeUndefined();
  expect(editLibraryMixed(null, bank, { kind: "start", topics: ["patterns"] })).toBeUndefined();
  expect(editLibraryMixed(null, bank, { kind: "start", topics: ["patterns", "patterns"] })).toBeUndefined();
});

test("old or damaged metadata never opens a wrong item, and reselecting or leaving is explicit", () => {
  const fresh = start(["patterns", "numbers"]);
  const gone = { ...fresh, view: "problem", ids: [...fresh.ids.slice(0, 3), "M999"] };
  expect(libraryMixedView(gone)).toBe("problem");
  for (const stale of [
    gone,
    { ...fresh, index: 22 },
    { ...fresh, topics: fresh.topics.toReversed() },
    { ...fresh, ids: fresh.ids.toReversed() },
    { ...fresh, ids: [fresh.ids[0], ...fresh.ids.slice(0, 3)] },
    { ...fresh, index: "2" },
    { ...fresh, view: "foreign" },
  ]) expect(readLibraryMixed(stale, bank)).toBeUndefined();
  expect(libraryMixedPreferred(gone, libraryMixedAvailable(bank))).toEqual(["patterns", "numbers"]);
  expect(editLibraryMixed(gone, bank, { kind: "open", id: "M999" })).toBeUndefined();
  expect(editLibraryMixed(gone, bank, { kind: "leave" })).toBeNull();
  expect(editLibraryMixed(gone, bank, { kind: "start", topics: fresh.topics })).toEqual(fresh);
  expect(editLibraryMixed({ ...fresh, text: "obsolete" }, bank, { kind: "open", id: fresh.ids[0] }))
    .toEqual({ ...fresh, view: "problem" });
});

test("structural validation never treats an unknown or mismatched member as confirmed in an edition", () => {
  const valid = start(["numbers", "geometry"]);
  expect(parseLibraryMixed(valid)).toEqual(valid);
  for (const malformed of [
    { ...valid, index: -1 }, { ...valid, index: 0.1 }, { ...valid, view: "other" },
    { ...valid, topics: ["numbers", "numbers"] }, { ...valid, ids: [...valid.ids.slice(1), valid.ids[1]] },
    { ...valid, ids: [...valid.ids.slice(1), 123] },
  ]) expect(parseLibraryMixed(malformed)).toBeUndefined();
  for (const changed of [
    { ...valid, ids: [...valid.ids.slice(0, -1), "M999"] },
    { ...valid, ids: valid.ids.toReversed() },
  ]) {
    expect(parseLibraryMixed(changed)).toEqual(changed);
    expect(readLibraryMixed(changed, bank)).toBeUndefined();
  }
});

test.runIf(existsSync("content/library.json"))("all actual mixed topic combinations select identical semantic IDs in all editions", () => {
  const cases = readLibrary("content")!;
  const [en, uk, ru] = (["en", "uk", "ru"] as const).map(locale => libraryEdition(cases, locale));
  for (const topics of selections) {
    const first = start(topics, en.problems);
    for (const edition of [uk, ru]) {
      expect(start(topics, edition.problems)).toEqual(first);
      expect(readLibraryMixed(first, edition.problems)).toEqual(first);
      expect(editLibraryMixed(first, edition.problems, { kind: "next-set", from: first.ids })?.ids)
        .toEqual(editLibraryMixed(first, en.problems, { kind: "next-set", from: first.ids })?.ids);
    }
  }
});
