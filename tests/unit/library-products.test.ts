import { expect, test } from "vitest";
import { blankLibraryDraft, editLibraryDraft, type LibraryDraft } from "../../src/learning/library";
import { libraryDraftKey, readLibraryDraft } from "../../src/learning/library-answer-edits";
import { blankProfile } from "../../src/storage/learner";
import {
  editLibraryProducts, libraryProductsResult, productsForLibraryProblem, readLibraryProducts,
  type LibraryProductsAction, type LibraryProductsDraft,
} from "../../src/learning/library-products";
import {
  checkLibraryBagList, checkLibraryPrimeList, libraryBagPair, libraryPrimeProduct, readLibraryBagSize,
  type LibraryPrimeChoices,
} from "../../src/math/library-products";

const shuffledSizes = [15, 1, 45, 2, 30, 3, 18, 5, 10, 6, 9];
const reversedTuples: LibraryPrimeChoices[] = Array.from({ length: 24 }, (_, position) => {
  const index = 23 - position;
  return [Math.floor(index / 8), (index >> 2) & 1, (index >> 1) & 1, index & 1];
});

function bags(saved: unknown, ...actions: LibraryProductsAction[]) {
  let draft = readLibraryProducts("bags", saved);
  for (const action of actions) draft = editLibraryProducts("bags", draft, action);
  if (draft.kind !== "bags") throw new Error("Expected bag work");
  return draft;
}

function primes(saved: unknown, ...actions: LibraryProductsAction[]) {
  let draft = readLibraryProducts("primes", saved);
  for (const action of actions) draft = editLibraryProducts("primes", draft, action);
  if (draft.kind !== "primes") throw new Error("Expected prime work");
  return draft;
}

const open = { kind: "open" } as const;
const check = { kind: "check" } as const;
const add = { kind: "add" } as const;
const undo = { kind: "undo" } as const;
const clear = { kind: "clear" } as const;

test("offers independent products work on exactly the two assigned cases", () => {
  expect(productsForLibraryProblem("M064")).toBe("bags");
  expect(productsForLibraryProblem("M072")).toBe("primes");
  expect(productsForLibraryProblem("M003")).toBeUndefined();
  expect(productsForLibraryProblem("M090")).toBeUndefined();
  expect(blankLibraryDraft.products).toBeUndefined();
});

test.each([
  ["", "invalid"], ["-1", "invalid"], ["3.0", "invalid"], ["3e0", "invalid"], ["0x3", "invalid"],
  ["3 0", "invalid"], ["99999999999999999", "invalid"], ["0", "zero"], ["00", "zero"], ["7", "uneven"],
  ["91", "too-large"], ["90", "one-bag"], [" 03 ", 3], ["1", 1], ["45", 45],
] as const)("validates the bag entry %j independently", (input, expected) => {
  expect(readLibraryBagSize(input)).toBe(expected);
  const draft = bags(undefined, open, { kind: "enterSize", value: input }, add);
  if (typeof expected === "number") {
    expect(draft.entries).toEqual([expected]);
    expect(draft.error).toBeNull();
    expect(libraryBagPair(expected).size * libraryBagPair(expected).bags).toBe(90);
  } else {
    expect(draft.entries).toEqual([]);
    expect(draft.error).toBe(expected);
    expect(bags(JSON.parse(JSON.stringify(draft)))).toEqual(draft);
  }
  expect(libraryProductsResult(draft)).toBeUndefined();
});

test("derives 90's factor pairs, checks their size set in any order, and rejects same-length impostors", () => {
  expect(shuffledSizes.map(libraryBagPair)).toEqual([
    { size: 15, bags: 6 }, { size: 1, bags: 90 }, { size: 45, bags: 2 },
    { size: 2, bags: 45 }, { size: 30, bags: 3 }, { size: 3, bags: 30 },
    { size: 18, bags: 5 }, { size: 5, bags: 18 }, { size: 10, bags: 9 },
    { size: 6, bags: 15 }, { size: 9, bags: 10 },
  ]);
  const prefix = shuffledSizes.slice(0, -1);
  expect(checkLibraryBagList([])).toBe("partial");
  expect(checkLibraryBagList(prefix)).toBe("partial");
  expect(checkLibraryBagList(shuffledSizes)).toBe("complete");
  expect(checkLibraryBagList([...prefix, 3])).toBeUndefined();
  expect(checkLibraryBagList([...prefix, 90])).toBeUndefined();
  expect(checkLibraryBagList([...prefix, 7])).toBeUndefined();
  expect(checkLibraryBagList([...prefix, "09"])).toBeUndefined();
});

test("checks bags explicitly and clears stale feedback when typing, correcting, removing and undoing", () => {
  let draft = shuffledSizes.slice(0, -1).reduce((work, size) =>
    bags(work, { kind: "enterSize", value: String(size) }, add), bags(undefined, open));
  expect(libraryProductsResult(bags(draft, check))).toBe("partial");
  draft = bags(draft, { kind: "enterSize", value: "03" }, add);
  expect(draft.error).toBe("duplicate");
  expect(draft.entries).toEqual(shuffledSizes.slice(0, -1));

  draft = bags(draft, { kind: "enterSize", value: "9" });
  expect(draft.error).toBeNull();
  draft = bags(draft, add);
  expect(libraryProductsResult(draft)).toBeUndefined();
  draft = bags(draft, check);
  expect(libraryProductsResult(draft)).toBe("complete");

  const editing = bags(draft, { kind: "edit", position: 0 }, { kind: "enterSize", value: "1" }, add);
  expect(editing.entries).toEqual(shuffledSizes);
  expect(editing.error).toBe("duplicate");
  expect(libraryProductsResult(editing)).toBeUndefined();
  const cancelled = bags(editing, { kind: "cancelEdit" });
  expect(cancelled).toMatchObject({ editing: null, input: "", error: null });

  draft = bags(cancelled, { kind: "remove", position: 4 });
  expect(libraryProductsResult(bags(draft, check))).toBe("partial");
  draft = bags(draft, { kind: "edit", position: 0 }, { kind: "enterSize", value: "30" }, add);
  expect(draft.entries[0]).toBe(30);
  expect(draft.entries).not.toContain(15);
  expect(bags(draft, undo).entries[0]).toBe(15);
  const restored = bags(draft, undo, undo);
  expect(restored.entries).toEqual(shuffledSizes);
  expect(libraryProductsResult(restored)).toBeUndefined();
  expect(libraryProductsResult(bags(restored, check))).toBe("complete");
});

test("adjusts an active edit when an earlier bag row is removed", () => {
  let draft = bags(undefined, open,
    { kind: "enterSize", value: "3" }, add, { kind: "enterSize", value: "5" }, add,
    { kind: "edit", position: 1 }, { kind: "enterSize", value: "6" }, { kind: "remove", position: 0 });
  expect(draft).toMatchObject({ input: "6", editing: 0, entries: [5] });
  draft = bags(draft, add);
  expect(draft.entries).toEqual([6]);
  expect(bags(draft, undo, undo)).toMatchObject({ input: "6", editing: 1, entries: [3, 5] });
});

test("checks prime choices as full tuples including the empty and maximum product", () => {
  expect(libraryPrimeProduct([0, 0, 0, 0])).toBe("1");
  expect(libraryPrimeProduct([2, 0, 1, 0])).toBe("A × A × C");
  expect(libraryPrimeProduct([2, 1, 1, 1])).toBe("A × A × B × C × D");
  expect(new Set(reversedTuples.map(libraryPrimeProduct)).size).toBe(24);
  const prefix = reversedTuples.slice(0, -1);
  expect(checkLibraryPrimeList([])).toBe("partial");
  expect(checkLibraryPrimeList(prefix)).toBe("partial");
  expect(checkLibraryPrimeList(reversedTuples)).toBe("complete");
  expect(checkLibraryPrimeList([...prefix, [2, 1, 1, 1]])).toBeUndefined();
  expect(checkLibraryPrimeList([...prefix, [0, 2, 0, 0]])).toBeUndefined();
  expect(checkLibraryPrimeList([...prefix, [0, 0, 0]])).toBeUndefined();
});

test("matches the symbolic products to independently enumerated divisors of 420", () => {
  const values = new Map([["1", 1], ["A", 2], ["B", 3], ["C", 5], ["D", 7]]);
  const products = reversedTuples.map(tuple =>
    libraryPrimeProduct(tuple).split(" × ").reduce((product, symbol) => product * (values.get(symbol) ?? NaN), 1),
  );
  const divisors = Array.from({ length: 420 }, (_, index) => index + 1).filter(value => 420 % value === 0);
  expect(products).toContain(1);
  expect(products).toContain(420);
  expect(products.sort((left, right) => left - right)).toEqual(divisors);
});

test("collects prime tuples in reverse order with editable controls and an explicit set check", () => {
  let draft = primes(undefined, open);
  const choose = (choices: LibraryPrimeChoices) => choices.map((value, position) =>
    ({ kind: "chooseCopies", position, value }) as const);
  for (const tuple of reversedTuples.slice(0, -1)) draft = primes(draft, ...choose(tuple), add);
  expect(libraryProductsResult(primes(draft, check))).toBe("partial");
  const duplicate = primes(draft, add);
  expect(duplicate.error).toBe("duplicate");
  expect(duplicate.entries).toHaveLength(23);

  expect(primes(draft, { kind: "chooseCopies", position: 1, value: 2 })).toEqual(draft);
  expect(primes(draft, { kind: "chooseCopies", position: 0, value: 3 })).toEqual(draft);
  expect(primes(draft, { kind: "chooseCopies", position: 4, value: 0 })).toEqual(draft);
  expect(primes(draft, { kind: "chooseCopies", position: 0, value: -1 })).toEqual(draft);

  draft = primes(duplicate, ...choose([0, 0, 0, 0]), add);
  expect(draft.entries).toEqual(reversedTuples);
  expect(draft.error).toBeNull();
  expect(libraryProductsResult(draft)).toBeUndefined();
  draft = primes(draft, check);
  expect(libraryProductsResult(draft)).toBe("complete");
  expect(libraryProductsResult(primes(draft, { kind: "chooseCopies", position: 1, value: 1 }))).toBeUndefined();
  draft = primes(draft, { kind: "remove", position: 8 });
  expect(libraryProductsResult(primes(draft, check))).toBe("partial");
  expect(primes(draft, undo).entries).toEqual(reversedTuples);
});

test("round-trips an open trial, pending edit and undo without changing the ordinary draft", () => {
  const ordinary: LibraryDraft = { value: "12", phase: "checked", invalid: false, hint: false, hintLevel: 1 };
  let products = bags(undefined, open, { kind: "enterSize", value: "3" }, add,
    { kind: "edit", position: 0 }, { kind: "enterSize", value: "03" }, check);
  const saved = JSON.parse(JSON.stringify({ ...ordinary, products })) as LibraryDraft;
  expect(readLibraryProducts("bags", saved.products)).toEqual(products);
  expect(libraryProductsResult(products)).toBe("partial");
  products = bags(products, { kind: "close" });
  expect(libraryProductsResult(products)).toBeUndefined();
  expect(libraryProductsResult(bags(products, open))).toBe("partial");
  products = bags(saved.products, clear, undo);
  expect(products).toMatchObject({ input: "03", editing: 0, entries: [3], checked: false });
  expect({ ...saved, products: undefined }).toEqual({ ...ordinary, products: undefined });
  expect(editLibraryDraft(11, saved, { kind: "enter", value: "7" }).products).toEqual(saved.products);
  expect(editLibraryDraft(11, saved, { kind: "retry" })).toEqual(blankLibraryDraft);
});

test("bounds undo after reload and restores clearing in both trials", () => {
  let products: LibraryProductsDraft = primes(undefined, open, add);
  for (let step = 0; step < 24; step++) {
    products = step % 2 === 0 ? primes(products, clear) : primes(products, add);
  }
  const restored = primes(JSON.parse(JSON.stringify(products)));
  expect(restored.undo).toHaveLength(20);
  expect(primes(restored, undo).entries).toEqual([]);
  expect(primes(restored, undo, undo).entries).toEqual([[0, 0, 0, 0]]);
  expect(primes(restored, clear, undo).entries).toEqual(restored.entries);
});

test("saves only numerical bag work and marks unsupported text without accepting its digits", () => {
  const ordinary: LibraryDraft = { ...blankLibraryDraft, value: "12", hint: true };
  const draft = bags(undefined, open, { kind: "enterSize", value: " 03 булочки" }, add);
  expect(draft).toMatchObject({ input: " 03 ???????", entries: [], error: "invalid" });

  const saved = JSON.parse(JSON.stringify({ ...ordinary, products: bags(draft, clear) })) as LibraryDraft;
  expect(saved).toMatchObject(ordinary);
  expect(bags(saved.products, undo)).toMatchObject({ input: " 03 ???????", entries: [] });

  const corrected = bags(saved.products, undo, { kind: "enterSize", value: " 03 " }, add);
  expect(corrected.entries).toEqual([3]);
});

test("rejects contradictory saved bag feedback while preserving the ordinary answer and hint", () => {
  const ordinary: LibraryDraft = { ...blankLibraryDraft, value: "12", hint: true };
  const entry = bags(undefined, open, { kind: "enterSize", value: "3" });
  const duplicate = bags(entry, add, { kind: "enterSize", value: "03" }, add);
  expect(duplicate.error).toBe("duplicate");
  expect(bags(JSON.parse(JSON.stringify(duplicate)))).toEqual(duplicate);

  for (const products of [
    { ...entry, error: "one-bag" },
    { ...entry, error: "duplicate" },
    { ...duplicate, editing: 0 },
    { ...duplicate, checked: true },
  ]) {
    const profile = { ...blankProfile(), slices: { [libraryDraftKey("M064")]: { ...ordinary, products } } };
    const restored = readLibraryDraft(JSON.parse(JSON.stringify(profile)), "M064");
    expect(bags(restored.products)).toEqual(bags(undefined));
    expect(restored).toMatchObject(ordinary);
  }
});

test("restores a genuine prime duplicate and rejects saved feedback that the chosen product cannot cause", () => {
  const duplicate = primes(undefined, open, add, add);
  expect(duplicate.error).toBe("duplicate");
  expect(primes(JSON.parse(JSON.stringify(duplicate)))).toEqual(duplicate);

  for (const corrupt of [
    { ...duplicate, entries: [] },
    { ...duplicate, input: [1, 0, 0, 0] },
    { ...duplicate, checked: true },
  ]) expect(primes(JSON.parse(JSON.stringify(corrupt)))).toEqual(primes(undefined));
});

test("recovers safely from malformed, sparse or oversize trials and histories", () => {
  const draft = bags(undefined, open, { kind: "enterSize", value: "1" }, add);
  const base = bags(undefined);
  for (const corrupt of [
    { ...draft, kind: "primes" },
    { ...draft, open: "yes" },
    { ...draft, input: "3 " + " ".repeat(63) },
    { ...draft, input: "3 rolls" },
    { ...draft, editing: 1 },
    { ...draft, entries: [1, 1] },
    { ...draft, entries: [0] },
    { ...draft, entries: Array(12).fill(1) },
    { ...draft, undo: Array(21).fill(draft.undo[0]) },
    { ...draft, undo: Array(1) },
    { ...draft, undo: [{ entries: [], input: "", editing: 0 }] },
    { ...draft, undo: [{ entries: [], input: "3 rolls", editing: null }] },
  ]) expect(bags(corrupt)).toEqual(base);

  const injected = bags({ ...draft, undo: [{ ...draft.undo[0], kind: "primes", open: false }] }, undo);
  expect(injected).toMatchObject({ kind: "bags", open: true, entries: [] });

  const prime = primes(undefined, open, add);
  for (const corrupt of [
    { ...prime, input: [3, 0, 0, 0] },
    { ...prime, input: Array(4) },
    { ...prime, entries: [[0, 0, 0, 0], [0, 0, 0, 0]] },
    { ...prime, entries: Array(25).fill([0, 0, 0, 0]) },
    { ...prime, undo: [{ input: [0, 0, 0, 0], entries: [null] }] },
  ]) expect(primes(corrupt)).toEqual(primes(undefined));

  const oversizeInput = bags(draft, { kind: "enterSize", value: "3" + " ".repeat(65) + "x" });
  expect(oversizeInput.input.length).toBeLessThan(67);
  expect(bags(oversizeInput, add)).toMatchObject({ entries: [1], error: "invalid" });
});
