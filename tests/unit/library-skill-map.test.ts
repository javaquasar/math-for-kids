import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { libraryTopics, type LibraryEdition, type LibraryProblem } from "../../src/content/library";
import { libraryMethodReview } from "../../src/content/library-method-review";
import { explorationForLibraryProblem, hasLibraryJumpModel, modelForLibraryProblem } from "../../src/content/library-models";
import { libraryPaths } from "../../src/content/library-paths";
import { libraryEdition, readLibrary } from "../../src/content/library-publication";
import { isFoundationLibraryProblem, relatedLibraryCase } from "../../src/content/library-related";
import { strategyCardForProblem } from "../../src/content/library-strategy-cards";
import { constructionForLibraryProblem } from "../../src/learning/library-construction";
import { arrangementForLibraryProblem } from "../../src/learning/library-arrangement";
import { productsForLibraryProblem } from "../../src/learning/library-products";
import { balanceForLibraryProblem } from "../../src/learning/library-balance";
import { gameForLibraryProblem } from "../../src/learning/library-game";
import { geometryForLibraryProblem } from "../../src/learning/library-geometry";
import { graphForLibraryProblem } from "../../src/learning/library-graph";
import { probabilityForLibraryProblem } from "../../src/learning/library-probability";
import { libraryLaterOffer } from "../../src/learning/library-later";

const document = readFileSync("docs/library-skill-map.md", "utf8");
const locales = ["en", "uk", "ru"] as const;

function rowsIn(heading: string) {
  const section = document.split(/^## /mu).find(part => part.split(/\r?\n/u)[0] === heading);
  if (!section) throw new Error("Missing skill map section " + heading);
  return section.split(/\r?\n/u)
    .filter(line => line.startsWith("| "))
    .slice(2)
    .map(line => line.slice(1, -1).split("|").map(cell => cell.trim()));
}

const inventory = libraryTopics.flatMap(topic =>
  rowsIn(topic[0].toUpperCase() + topic.slice(1)).map(cells => ({ topic, cells })),
);
const ids = inventory.map(({ cells }) => cells[0]);

const figureLabels = { grid: "Grid", diagram: "Diagram" };
const boardLabels = {
  moves: "Tile moves board", mosaic: "Mosaic board", lights: "Lights board",
  snapshots: "Snapshot board", tray: "Tray board",
};
const checkLabels = { list: "List check", expression: "Expression check", counterexample: "Counterexample check" };
const arrangementLabels = { square: "Magic square", letters: "Letter puzzle" };
const productsLabels = { bags: "Factor pairs", primes: "Prime choices" };
const geometryLabels = { assembly: "Piece assembly", centre: "Centre cuts" };

function existingSupport(problem: LibraryProblem, edition: LibraryEdition) {
  const { id } = problem;
  const { locale } = edition;
  const board = modelForLibraryProblem(problem) ?? explorationForLibraryProblem(problem);
  const construction = constructionForLibraryProblem(id);
  const arrangement = arrangementForLibraryProblem(id);
  const products = productsForLibraryProblem(id);
  const geometry = geometryForLibraryProblem(problem);
  const trails = libraryPaths(locale).filter(trail => trail.steps.some(step => step.id === id));
  const supports = [
    problem.figure && figureLabels[problem.figure.kind],
    board && boardLabels[board.kind],
    hasLibraryJumpModel(problem) && "Jump model",
    construction && checkLabels[construction],
    arrangement && arrangementLabels[arrangement],
    products && productsLabels[products],
    balanceForLibraryProblem(id) && "Weighing plan",
    geometry && geometryLabels[geometry],
    gameForLibraryProblem(id) && "Game strategy",
    graphForLibraryProblem(id) && "Path network",
    probabilityForLibraryProblem(problem) && "Probability experiment",
    problem.hints && "Extra hints",
    problem.mistakeFeedback && "Targeted feedback",
    problem.firstSteps && "Method choices",
    problem.workedReasoning && "Worked walk-through",
    problem.variants && "Related examples",
    libraryMethodReview(problem, locale) && "Method review",
    ...trails.map(trail => "Trail " + trail.id),
    strategyCardForProblem(id, locale) && "Strategy card",
    relatedLibraryCase(id, locale) && "Related case",
    libraryLaterOffer(id, edition) && "Save for later",
    isFoundationLibraryProblem(id) && "Starter",
  ].filter(Boolean);
  return supports.length ? supports.join(", ") : "Base only";
}

test.runIf(existsSync("content/library.json")).each(locales)(
  "maps the exact library inventory and current support in %s",
  locale => {
    const edition = libraryEdition(readLibrary("content")!, locale);
    const byId = new Map(edition.problems.map(problem => [problem.id, problem]));
    expect(ids).toHaveLength(123);
    expect([...ids].sort()).toEqual([...byId.keys()].sort());

    for (const { topic, cells } of inventory) {
      expect(cells).toHaveLength(6);
      const [id, level, action, prerequisiteIdeas, answer, support] = cells;
      const problem = byId.get(id)!;
      expect(topic, id).toBe(problem.topic);
      expect(level, id).toMatch(new RegExp("^L" + problem.level + " · \\S", "u"));
      expect(action, id).not.toBe("");
      expect(prerequisiteIdeas, id).not.toBe("");
      expect(answer, id).not.toBe("");
      if (typeof problem.answer === "boolean") {
        expect(answer, id).toMatch(/^Yes\/No · .+\?$/u);
      } else {
        expect(answer, id).not.toMatch(/Yes\/No|\?$/u);
      }
      expect(support, id).toBe(existingSupport(problem, edition));
    }
  },
);

const links = rowsIn("Typed links").map(([from, to, type, source, reason]) => ({ from, to, type, source, reason }));

test.each(locales)("maps the six ordered trails and five related pairs in %s", locale => {
  const trails = libraryPaths(locale);
  const enteredTrails = rowsIn("Published trails");
  expect(trails).toHaveLength(6);
  expect(enteredTrails.map(([id, , stops]) => [id, stops.split(" → ")]))
    .toEqual(trails.map(trail => [trail.id, trail.steps.map(step => step.id)]));
  if (locale === "en") {
    expect(enteredTrails.map(([, title]) => title)).toEqual(trails.map(trail => trail.title));
  }

  const tracedLinks = links.filter(link => link.source.startsWith("Trail "))
    .map(({ from, to, source }) => [from, to, source]);
  expect(tracedLinks).toEqual(trails.flatMap(trail =>
    trail.steps.slice(1).map((step, index) => [trail.steps[index].id, step.id, "Trail " + trail.id]),
  ));

  const pairs = links.filter(link => link.source === "Pair");
  expect(pairs).toHaveLength(5);
  const unordered = ({ from, to }: { from: string; to: string }) => [from, to].sort().join(" ");
  const actual = [...new Set(ids.flatMap(from => {
    const related = relatedLibraryCase(from, locale);
    return related ? [unordered({ from, to: related.id })] : [];
  }))].sort();
  expect(pairs.map(unordered).sort()).toEqual(actual);
  for (const { from, to, type } of pairs) {
    const outward = relatedLibraryCase(from, locale);
    expect(outward?.id).toBe(to);
    expect(relatedLibraryCase(to, locale)?.id).toBe(from);
    if (outward?.kind === "foundation") {
      expect(outward.direction).toBe("challenge");
      expect(type).toBe("Simpler entry");
    } else {
      expect(type).toBe("Changed constraint");
    }
  }
});

function checkTypedLinks(candidate: typeof links) {
  const types = ["Simpler entry", "Changed constraint", "Shared strategy", "Optional practice"];
  const sources = ["Pair", "Editorial", ...libraryPaths("en").map(trail => "Trail " + trail.id)];
  const directedPairs = candidate.map(link => link.from + " " + link.to);
  expect(new Set(directedPairs).size, "Typed links: duplicate directed edge").toBe(candidate.length);
  for (const { from, to, type, source, reason } of candidate) {
    const edge = from + " → " + to;
    expect(ids, edge + " source ID").toContain(from);
    expect(ids, edge + " target ID").toContain(to);
    expect(from).not.toBe(to);
    expect(types).toContain(type);
    expect(sources).toContain(source);
    expect(reason?.trim()).toBeTruthy();
  }

  const simpler = candidate.filter(link => link.type === "Simpler entry");
  function reaches(current: string, target: string, visited: Set<string>): boolean {
    if (current === target) return true;
    if (visited.has(current)) return false;
    visited.add(current);
    return simpler.some(link => link.from === current && reaches(link.to, target, visited));
  }

  for (const { from, to } of simpler) {
    expect(reaches(to, from, new Set()), from + " → " + to + " simpler-entry cycle").toBe(false);
  }
}

test("keeps the approved map grounded and allows a reversible contrast", () => {
  checkTypedLinks(links);
  const contrast = links.find(link => link.from === "M050" && link.to === "M120")!;
  checkTypedLinks([...links, { ...contrast, from: contrast.to, to: contrast.from }]);
});

test("rejects a broken map edge with the owner and missing target", () => {
  const edge = links[0];
  expect(() => checkTypedLinks([{ ...edge, to: "M124" }, ...links.slice(1)]))
    .toThrow(new RegExp(edge.from + " → M124 target ID", "u"));
});

test("rejects a reverse prerequisite that creates a simpler-entry cycle", () => {
  const entry = links.find(link => link.from === "M121" && link.to === "M046")!;
  expect(() => checkTypedLinks([...links, { ...entry, from: entry.to, to: entry.from }]))
    .toThrow(/M121 → M046 simpler-entry cycle/u);
});

type AnswerRecord = Pick<LibraryProblem, "id" | "answer">;

function checkReviewedAnswers(cases: readonly AnswerRecord[]) {
  const ledger = readFileSync("docs/library-audit-register.md", "utf8");
  const reviewed = [...ledger.matchAll(/^\| (M\d{3}) \| [^|]+ \| (\d+|Yes|No) \|/gmu)]
    .map(([, id, answer]) => ({ id, answer: answer === "Yes" ? true : answer === "No" ? false : Number(answer) }));
  expect(reviewed, "W44 reviewed answer keys").toHaveLength(123);
  expect(cases.map(item => item.id)).toEqual(reviewed.map(row => row.id));
  for (const [index, row] of reviewed.entries()) {
    expect(cases[index].answer, row.id + " answer in W44 ledger").toBe(row.answer);
  }
}

test.runIf(existsSync("content/library.json"))("checks base answer keys against the W44 audit ledger", () => {
  checkReviewedAnswers(readLibrary("content")!);
});

test.runIf(existsSync("content/library.json")).each([["M020", 7], ["M005", true]] as const)(
  "rejects a changed %s key with the audited case ID",
  (id, answer) => {
    const cases = readLibrary("content")!.map(item => item.id === id ? { ...item, answer } : item);
    expect(() => checkReviewedAnswers(cases)).toThrow(id + " answer in W44 ledger");
  },
);
