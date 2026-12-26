import { expect, test } from "vitest";
import { libraryPaths } from "../../src/content/library-paths";
import { strategyCardForPath, strategyCardForProblem } from "../../src/content/library-strategy-cards";

const locales = ["en", "uk", "ru"] as const;
const pathsWithCards = {
  reverse: ["M012", "M014", "M034"],
  pairs: ["M051", "M052", "M058", "M009"],
  always: ["M065", "M066", "M067", "M075"],
} as const;

test.each(locales)("W22 resolves the same card from its path and all 11 existing cases in %s", locale => {
  const trails = libraryPaths(locale);
  const related = Object.entries(pathsWithCards);
  const ids = Array.from({ length: 123 }, (_, index) => "M" + String(index + 1).padStart(3, "0"));
  expect(related.flatMap(([, members]) => [...members])).toHaveLength(11);
  for (const trail of trails) {
    const membership = related.find(([pathId]) => pathId === trail.id);
    const card = strategyCardForPath(trail.id, locale);
    if (!membership) {
      expect(card).toBeUndefined();
      continue;
    }
    expect(card?.id).toBe(trail.id);
    expect(trail.steps.map(step => step.id)).toEqual(membership[1]);
  }

  for (const id of ids) {
    const expected = related.find(([, members]) => members.some(member => member === id));
    const card = strategyCardForProblem(id, locale);
    expect(card).toEqual(expected ? strategyCardForPath(expected[0], locale) : undefined);
  }
  expect(strategyCardForPath("M012", locale)).toBeUndefined();
  expect(strategyCardForPath("constructor", locale)).toBeUndefined();
  expect(strategyCardForProblem("M124", locale)).toBeUndefined();
});

test.each(locales)("W22 completes every localized card and keeps the new explanation separate in %s", locale => {
  const prose = locale === "en" ? /[a-z]/i : /\p{Script=Cyrillic}/u;
  const otherScript = locale === "en" ? /\p{Script=Cyrillic}/u : /[a-z]/i;
  for (const pathId of Object.keys(pathsWithCards)) {
    const card = strategyCardForPath(pathId, locale)!;
    expect(card.example.figure.kind).toBe(card.id);
    const text = [
      card.title, card.guide, card.example.prompt, card.example.explanation, card.example.figure.description,
      card.transfer.prompt, card.transfer.explanation,
    ];
    if (card.example.figure.kind === "always") text.push(...Object.values(card.example.figure.labels));

    for (const line of text) {
      expect(line).toMatch(prose);
      expect(line).not.toMatch(otherScript);
      expect(line).not.toMatch(/\bM\d{3}\b|\bremainders?\b|остач|остат/iu);
    }
    expect(new Set(text).size).toBe(text.length);
    expect(Object.keys(card.transfer).sort()).toEqual(["explanation", "prompt"]);
    expect(card.example).not.toHaveProperty("answer");
    expect(card.transfer).not.toHaveProperty("answer");
  }
});

test.each(Object.keys(pathsWithCards))("W22 provides distinct en, uk and ru wording for %s", pathId => {
  const editions = locales.map(locale => strategyCardForPath(pathId, locale)!);
  const texts = editions.map(card => [
    card.title, card.guide, card.example.prompt, card.example.explanation, card.example.figure.description,
    card.transfer.prompt, card.transfer.explanation,
  ]);
  for (const [index] of texts[0].entries()) expect(new Set(texts.map(lines => lines[index])).size).toBe(3);
});

test.each(locales)("W22 backwards example matches the diagram and changes the order in the transfer for %s", locale => {
  const { example, transfer } = strategyCardForPath("reverse", locale)!;
  const figure = example.figure;
  if (figure.kind !== "reverse") throw new Error("Expected the undo diagram.");
  const [end, intermediate, start] = figure.numbers;
  expect(figure.numbers).toEqual([23, 18, 9]);
  expect(figure.operations).toEqual(["− 5", "÷ 2"]);
  expect(start * 2 + 5).toBe(end);
  expect(end - 5).toBe(intermediate);
  expect(intermediate / 2).toBe(start);
  for (const number of [end, intermediate, start, 5, 2]) {
    expect(figure.description).toMatch(new RegExp("\\b" + number + "\\b"));
    expect(example.explanation).toMatch(new RegExp("\\b" + number + "\\b"));
  }

  const transferStart = 28 / 2 - 3;
  expect(transferStart).toBe(11);
  expect((transferStart + 3) * 2).toBe(28);
  expect(transfer.prompt).toContain("28");
  expect(transfer.prompt).not.toContain(String(transferStart));
  expect(transfer.explanation).toMatch(/28.*14.*11/);
});

test.each(locales)("W22 shows every unordered pair exactly once and counts new star pairs in %s", locale => {
  const { example, transfer } = strategyCardForPath("pairs", locale)!;
  const figure = example.figure;
  if (figure.kind !== "pairs") throw new Error("Expected the pairs diagram.");
  const shapes = ["circle", "square", "triangle"];
  const expected = shapes.flatMap((shape, index) => shapes.slice(index + 1).map(other => shape + "-" + other));
  const rendered = figure.pairs.map(pair => [...pair].sort().join("-")).sort();
  expect(rendered).toEqual(expected);
  expect(example.explanation).toContain(String(expected.length));

  const newPairs = shapes.map(shape => [shape, "star"]);
  expect([...expected, ...newPairs].length).toBe(6);
  const withoutOrder = { en: "order does not matter", uk: "порядок фігур у парі не важливий", ru: "порядок не важен" };
  expect(transfer.prompt).toContain(withoutOrder[locale]);
  expect(transfer.prompt).not.toContain("6");
  expect(transfer.explanation).toMatch(/6.*3.*3/);
});

test.each(locales)("W22 groups conserve every counter and distinguish a counterexample from a general reason in %s", locale => {
  const { example, transfer } = strategyCardForPath("always", locale)!;
  const figure = example.figure;
  if (figure.kind !== "always") throw new Error("Expected the grouping diagram.");
  const [fits, counterexample] = figure.rows;
  expect([fits.total, counterexample.total]).toEqual([6, 8]);
  for (const row of figure.rows) {
    expect(row.pairs.every(size => size === 2)).toBe(true);
    expect(row.threes.every(size => size === 3)).toBe(true);
    expect(row.pairs.reduce((sum, size) => sum + size, 0)).toBe(row.total);
    expect(row.threes.reduce((sum, size) => sum + size, 0) + row.loose).toBe(row.total);
    expect(row.loose).toBe(row.total % 3);
    expect(figure.description).toContain(row.pairs.join(" + "));
    expect(figure.description).toContain(row.threes.join(" + "));
  }
  expect([fits.loose, counterexample.loose]).toEqual([0, 2]);
  expect(example.explanation).toMatch(/6.*8.*2/);
  const universalReason = {
    en: /[Ss]plit each group of six into two groups of three/,
    uk: /[Пп]оділи кожну групу із шести фішок на дві групи по три/,
    ru: /[Рр]аздели каждую группу из шести фишек на две группы по три/,
  };
  expect(transfer.prompt).not.toMatch(universalReason[locale]);
  expect(transfer.explanation).toMatch(universalReason[locale]);
});
