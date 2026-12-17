import { createHash } from "node:crypto";
import { copyFileSync, mkdtempDisposableSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { publishInventory, validateInventory } from "../../src/content/inventory";
import { inventorySchema, type Example, type Notes, type Prompt, type Solution } from "../../src/content/inventory-schema";
import { exactFit } from "../../src/math/static";

type Inventory = ReturnType<typeof validateInventory>;
const source = readFileSync("content/inventory.json", "utf8");
const original = inventorySchema.parse(JSON.parse(source));
const expectedPaths = [
  "/learn/sharing/another-round", "/learn/arrays/rows-and-tiles", "/learn/digits/adding-digits",
];
const expectedLanguageCards = ["C01", "C06", "C08", "C11", "C15"];

function example(data: Inventory, id: string, caseId: Example["id"] = "A"): Example {
  const record = data.cards.find((card) => card.id === id)?.cases.find((item) => item.id === caseId);
  if (!record) throw new Error(`Fixture is missing ${id}/${caseId}`);
  return record;
}

function collectPublication() {
  const bytes = new Map<string, string>();
  const publication = publishInventory("content", (path, value) => {
    expect(bytes.has(path), path).toBe(false);
    const body = JSON.stringify(value);
    bytes.set(path, body);
    return { path, sha256: createHash("sha256").update(body).digest("hex") };
  });
  function read<T>({ path, sha256 }: { path: string; sha256: string }): T {
    const body = bytes.get(path);
    if (!body) throw new Error("Missing published resource " + path);
    expect(createHash("sha256").update(body).digest("hex"), path).toBe(sha256);
    return JSON.parse(body);
  }
  return { ...publication, bytes, read };
}

test("publishes the three English notes and 15 stable card entries with separate phase resources", () => {
  const { lessons, cards, bytes, read } = collectPublication();
  expect(lessons.map(({ path }) => path)).toEqual(expectedPaths);
  expect(cards.map(({ path }) => path)).toEqual(original.cards.map(({ id }) => "/review/" + id));
  expect(cards.map(({ id }) => id)).toEqual(Array.from({ length: 15 }, (_, i) => "C" + String(i + 1).padStart(2, "0")));
  expect(new Set(original.cards.map(({ pattern }) => pattern)).size).toBe(7);
  expect(bytes.size).toBe(87);

  const notes = lessons.map(({ notes }) => read<Notes>(notes));
  expect(notes.flatMap(({ terms }) => terms.map(({ name }) => name))).toEqual([
    "Dividend", "Divisor", "Quotient", "Remainder", "Divisible", "Factor", "Factor pair", "Multiple", "Digit", "Digit sum",
  ]);
  expect(notes.flatMap(({ rules }) => rules.map(({ id }) => id))).toEqual(["R1", "R2", "R3", "R4", "R5"]);
  expect(notes[2].scenes).toEqual([
    { kind: "digits", numeral: "105", sum: 6 },
    { kind: "digits", numeral: "115", sum: 7 },
  ]);

  const equivalences = new Set<string>();
  for (const card of cards) {
    expect(card.locale).toBe("en");
    // C04 keeps its existing dedicated release and ordered SVG figures.
    expect(card.cases.map(({ caseId }) => caseId)).toEqual(card.id === "C04" ? [] : ["A", "B"]);
    for (const item of card.cases) {
      const authored = example(original, card.id, item.caseId);
      expect(equivalences.has(item.equivalenceId)).toBe(false);
      equivalences.add(item.equivalenceId);
      const prefix = `steps/${card.id}-${item.caseId}-`;
      expect([item.prompt.path, item.clue.path, item.solution.path]).toEqual([
        prefix + "prompt.json", prefix + "clue.json", prefix + "explanation.json",
      ]);
      expect(read<Prompt>(item.prompt)).toEqual({
        question: authored.question, choices: authored.choices, scenes: authored.scenes,
      });
      expect(read<string>(item.clue)).toBe(authored.clue);
      const solution = read<Solution>(item.solution);
      expect(solution).toMatchObject({
        answer: authored.answer, reason: authored.reason, checkId: card.id + "-check",
        skillId: original.cards.find(({ id }) => id === card.id)?.skill,
        scope: expectedLanguageCards.includes(card.id) ? "language" : "mathematics",
      });
      expect(item).not.toHaveProperty("answer");
      expect(item).not.toHaveProperty("reason");
    }
  }
});

test("keeps C05, C10 and digit prompts distinct from their worked explanations", () => {
  const { cards, read } = collectPublication();
  const resources = (id: string, index = 0) => {
    const item = cards.find((card) => card.id === id)?.cases[index];
    if (!item) throw new Error("Missing publication fixture " + id);
    return { prompt: read<Prompt>(item.prompt), solution: read<Solution>(item.solution) };
  };
  const sharing = resources("C05", 1);
  expect(sharing.prompt.scenes).toEqual([{ kind: "sharing", plates: 4, each: 0, outside: 12 }]);
  expect(sharing.solution).toMatchObject({
    answer: 0, scenes: [{ kind: "sharing", plates: 4, each: 3, outside: 0 }],
    equation: "12 = 4 × 3 + 0",
  });
  const frame = resources("C10");
  expect(frame.prompt.scenes).toEqual([{ kind: "frame", rows: 3, columns: 6, supply: 19 }]);
  expect(frame.solution).toMatchObject({
    answer: { product: 18, optionId: "no" },
    scenes: [{ kind: "array", rows: 3, columns: 6, spare: 1 }],
    equation: "3 × 6 = 18",
  });
  for (const id of ["C12", "C13", "C14"]) {
    for (const index of [0, 1]) {
      const { prompt, solution } = resources(id, index);
      for (const scene of prompt.scenes) {
        expect(scene.kind).toBe("digits");
        expect(scene).not.toHaveProperty("sum");
      }
      expect(solution.scenes.every((scene) => scene.kind === "digits" && scene.sum !== undefined)).toBe(true);
    }
  }
  const recall = resources("C15");
  expect(recall.prompt.scenes).toEqual([{ kind: "digits", numeral: "401", sum: 5 }]);
  expect(JSON.stringify(recall.prompt)).not.toMatch(/digit sum|sum of (?:the )?digits/i);
  expect(recall.solution.answer).toEqual(["digit sum", "sum of digits", "sum of the digits"]);
});

test("rejects unpublished changes before handing resources to the packager", () => {
  using fixture = mkdtempDisposableSync(join(tmpdir(), "workbook-inventory-"));
  copyFileSync("content/inventory-review.json", join(fixture.path, "inventory-review.json"));
  writeFileSync(join(fixture.path, "inventory.json"), source + "\n");
  expect(() => publishInventory(fixture.path, () => {
    throw new Error("An unreviewed resource reached the packager");
  })).toThrow(/inventory\.json differs from its reviewed English edition/);
});

const invalid: [string, (data: Inventory) => void, RegExp][] = [
  ["wrong lesson term", (data) => { data.lessons[0].terms[0].name = "Factor"; }, /Terms and rules for sharing/],
  ["missing second Digits study scene", (data) => { data.lessons[2].scenes.pop(); }, /digits/i],
  ["unknown field in a prompt scene", (data) => { Object.assign(example(data, "C01").scenes[0], { correctRegion: "loose" }); }, /correctRegion/],
  ["duplicate choice IDs", (data) => {
    const [first, second] = example(data, "C02").choices;
    second.id = first.id;
  }, /C02@1\/en\/A.*duplicate choice/],
  ["repeated fresh case", (data) => { example(data, "C03", "B").scenes = example(data, "C03").scenes; }, /C03.*fresh case/],
  ["stale equivalence", (data) => { example(data, "C03", "B").equivalenceId = "C03-A"; }, /C03@1\/en\/B.*equivalence/],
  ["incorrect sharing total", (data) => { example(data, "C03").answer = 12; }, /C03@1\/en\/A.*picture or answer/],
  ["zero answer that needs six oranges per plate", (data) => {
    const item = example(data, "C05", "B");
    item.question = "Share 12 oranges equally among 2 plates. How many are left?";
    item.scenes = [{ kind: "sharing", plates: 2, each: 0, outside: 12 }];
    item.answer = 0;
  }, /C05@1\/en\/B/],
  ["unreviewed term form", (data) => { example(data, "C06").answer = ["remainder", "leftover"]; }, /C06@1\/en\/A.*reviewed English forms/],
  ["disclosed term in a clue", (data) => { example(data, "C06").clue = "Consider the remainder."; }, /C06@1\/en\/A.*discloses the term/],
  ["incorrect factor pair", (data) => { example(data, "C08").answer = [2, 5]; }, /C08@1\/en\/A.*picture or answer/],
  ["incorrect multiplication fact", (data) => {
    example(data, "C09").scenes = [{ kind: "fact", left: 3, right: 7, product: 20 }];
  }, /C09@2\/en\/A.*incorrect product/],
  ["incorrect combined product", (data) => {
    example(data, "C10").answer = { product: 19, optionId: "no" };
  }, /C10@1\/en\/A.*picture or answer/],
  ["incorrect fit with correct product", (data) => {
    example(data, "C10").answer = { product: 18, optionId: "yes" };
  }, /C10@1\/en\/A.*picture or answer/],
  ["sum computed in a C12 prompt", (data) => {
    example(data, "C12").scenes = [{ kind: "digits", numeral: "203", sum: 5 }];
  }, /C12@1\/en\/A.*addition visibility/],
  ["C13 comparison changes the last digit", (data) => {
    example(data, "C13").scenes[1] = { kind: "digits", numeral: "145" };
  }, /C13@1\/en\/A.*picture or answer/],
  ["C15 recall shows an incorrect sum", (data) => {
    example(data, "C15").scenes = [{ kind: "digits", numeral: "401", sum: 6 }];
  }, /C15@1\/en\/A.*incorrect sum/],
];

test.each(invalid)("rejects an invalid inventory with %s", (_, mutate, expected) => {
  const data = structuredClone(original);
  mutate(data);
  expect(() => validateInventory(data)).toThrow(expected);
});

test.each([[17, -1, "no"], [18, 0, "yes"], [19, 1, "no"]] as const)(
  "3 × 6 exact-fit check with %i supplied tiles",
  (supply, difference, optionId) => {
    expect(exactFit(3, 6, supply)).toEqual({ product: 18, difference, optionId });
  },
);
