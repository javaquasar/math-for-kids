import { createHash } from "node:crypto";
import { expect, test } from "vitest";
import { publicationInventory } from "../../scripts/artifact.mjs";
import { editions, type Edition } from "../../src/content/editions";
import { packLabel } from "../../src/content/problem-art";
import { problemRoutes, trayExpected, trayReason, validateProblemFigures } from "../../src/content/problem-publication";
import { problemCatalogueSchema, problemPromptSchema, problemSolutionSchema, type ProblemBlock } from "../../src/content/problem-schema";
import type { Locale } from "../../src/content/publication";
import type { Resource } from "../../src/content/read-step";
import { finishSeedRound, splitSeedPacks, tray } from "../../src/math/problems";

const release = editions();
const all = publicationInventory(release);
const locales = ["en", "uk", "ru"] as const;

function read(ref: Resource) {
  const bytes = release.steps[ref.path];
  expect(all.stepEntries.has(ref.path)).toBe(true);
  expect(createHash("sha256").update(bytes).digest("hex")).toBe(ref.sha256);
  return JSON.parse(bytes) as unknown;
}

function view(locale: Locale) {
  const edition = read(release.resources[locale]) as Edition;
  const catalogue = problemCatalogueSchema.parse(read(edition.problems));
  return { edition, catalogue };
}

function figures(blocks: ProblemBlock[]) {
  return blocks.flatMap(block => block.kind === "figure" ? [block.figure] : []);
}

test("publishes the six W12 entry routes and separates answers from the searchable catalogue", () => {
  for (const route of problemRoutes) expect(all.routeEntries.has(route.slice(1) + "/index.html")).toBe(true);
  for (const locale of locales) {
    const { catalogue } = view(locale);
    expect(catalogue.locale).toBe(locale);
    expect(catalogue.collection.entries.map(entry => entry.problemId)).toEqual(["P01", "P02", "P03"]);
    expect(catalogue.problems.filter(problem => problem.challenge).map(problem => problem.id)).toEqual(["P02", "P03"]);
    for (const item of catalogue.problems) {
      expect(item.hasPictures).toBe(true);
      for (const variant of item.cases) {
        const prompt = problemPromptSchema.parse(read(variant.prompt));
        const solution = problemSolutionSchema.parse(read(variant.solution));
        expect(prompt.blocks.length).toBeGreaterThan(1);
        expect(solution.expected.kind).toBe(item.method);
        expect(JSON.stringify(prompt)).not.toMatch(/"(expected|equation|criteria|reason)":/);
        expect(item.searchText).not.toContain(solution.reason);
        expect(problemPromptSchema.parse(read(catalogue.rule)).question).not.toBe(prompt.question);
        expect((read(variant.hints) as string[]).length).toBe(2);
      }
    }
  }
  const { catalogue } = view("en");
  expect(catalogue.problems.filter(problem => problem.searchText.includes("seeds")).map(problem => problem.id)).toEqual(["P01", "P02"]);
});

test.each(locales)("%s preserves owned, phase-bound, ordered figures and a direct shared context", locale => {
  const { catalogue } = view(locale);
  const [p01, p02, p03] = catalogue.problems;
  const getPrompt = (resource: Resource) => problemPromptSchema.parse(read(resource));
  const first = getPrompt(p01.cases[0].prompt);
  const [packs, pots] = figures(first.blocks);
  expect(first.blocks.map(block => block.id)).toEqual(["get-both-packs", "seed-packs", "share-the-seeds", "empty-pots"]);
  expect(packs).toMatchObject({
    relativePath: `media/p01-a-packs-${locale}.svg`, locale, position: 1, asset: { locale },
    owner: { kind: "problem", id: "P01", revision: 1, caseId: "A", phase: "prompt", step: "read" },
  });
  const packBytes = release.generatedMedia[packs.relativePath];
  expect(packBytes).toContain(">" + packLabel[locale] + "</text>");
  expect(packBytes).toContain(">9</text>");
  expect(packBytes).toContain(">8</text>");
  expect(pots).toMatchObject({ relativePath: "media/p01-a-pots.svg", position: 3, asset: { locale: "neutral" } });
  const potsBytes = release.generatedMedia[pots.relativePath];
  expect(potsBytes.match(/data-pot=""/g)).toHaveLength(5);
  expect(potsBytes).not.toContain('use href="#seed"');
  expect(p01.cases.map(item => problemSolutionSchema.parse(read(item.solution)).expected)).toEqual([
    { kind: "number", count: 2, perPot: 3 },
    { kind: "number", count: 0, perPot: 3 },
  ]);

  for (const problem of [p02, p03]) {
    const cases = problem.cases.map(item => getPrompt(item.prompt));
    const contexts = cases.flatMap(item => figures(item.blocks).filter(figure => figure.role === "context"));
    expect(contexts).toHaveLength(2);
    expect(contexts[0]).toEqual(contexts[1]);
    expect(contexts[0]).toMatchObject({
      relativePath: "media/garden-placements.svg", locale, position: 0,
      owner: { kind: "context", id: "garden-placements", revision: 1, phase: "prompt" },
    });
  }
  expect(figures(getPrompt(p02.cases[0].prompt).blocks)[0]).toEqual(figures(getPrompt(p03.cases[0].prompt).blocks)[0]);
  for (const item of p02.cases) {
    const rubric = problemSolutionSchema.parse(read(item.solution));
    expect(rubric.criteria).toHaveLength(2);
    expect(rubric.expected).toEqual({ kind: "self-assessment" });
    expect(figures(rubric.blocks)[0].owner).toMatchObject({ phase: "solution", step: "explain" });
  }
});

test("rejects a missing, shifted, wrong-language or mismatched asset without borrowing a nearby figure", () => {
  const { catalogue } = view("uk");
  const { blocks } = problemPromptSchema.parse(read(catalogue.problems[0].cases[0].prompt));
  const place = { id: "P01", caseId: "A" } as const;
  const media = release.generatedMedia;
  const validate = (candidate: ProblemBlock[], pictures = media) =>
    validateProblemFigures("uk", place, "prompt", candidate, pictures);
  expect(() => validate(blocks)).not.toThrow();
  expect(() => validate(blocks.filter(block => block.id !== "empty-pots"))).toThrow(/P01\/A\/uk\/prompt\/ordered-roles/);
  expect(() => validate([blocks[0], blocks[3], blocks[2], blocks[1]])).toThrow(/empty-pots/);
  const shifted = structuredClone(blocks);
  const pots = figures(shifted)[1];
  pots.relativePath = "media/p01-b-pots.svg";
  expect(() => validate(shifted)).toThrow(/empty-pots/);

  const changed = structuredClone(blocks);
  const packs = figures(changed)[0];
  const wrongLanguageBytes = media[packs.relativePath].replace(">Насіння</text>", ">Seeds</text>");
  packs.sha256 = createHash("sha256").update(wrongLanguageBytes).digest("hex");
  expect(() => validate(changed, { ...media, [packs.relativePath]: wrongLanguageBytes })).toThrow(/seed-packs/);
  expect(() => validate(blocks, { ...media, "media/p01-a-pots.svg": "" })).toThrow(/empty-pots/);

  const problem = catalogue.problems[2];
  const prompt = problemPromptSchema.parse(read(problem.cases[0].prompt));
  expect(() => validateProblemFigures("uk", { id: "P03", caseId: "A" }, "prompt", prompt.blocks,
    { ...media, "media/garden-placements.svg": "" })).toThrow(/placements/);
});

test.each(locales)("%s keeps P03's two stable evidence groups shared with C10", locale => {
  const { edition, catalogue } = view(locale);
  const sourceCard = edition.workbook.inventory.cards.find(card => card.id === "C10");
  const task = catalogue.problems[2];
  expect(task.skillId).toBe("factors.verify-pair");
  expect(task.cases.map(item => item.equivalenceId)).toEqual(sourceCard?.cases.slice(0, 2).map(item => item.equivalenceId));
  expect(task.cases.map(item => problemSolutionSchema.parse(read(item.solution)).expected)).toEqual([
    { kind: "combined", capacity: 18, fit: "no" },
    { kind: "combined", capacity: 20, fit: "yes" },
  ]);
});

test.each([
  [17, "no", 1, 0],
  [18, "yes", 0, 0],
  [19, "no", 0, 1],
] as const)("checks the 3 × 6 boundary with %i seedlings in every edition", (supply, fit, missing, spare) => {
  const result = tray(supply, 3, 6);
  expect(trayExpected(result)).toEqual({ kind: "combined", capacity: 18, fit });
  expect(result).toMatchObject({ missing, spare });
  for (const locale of locales) expect(trayReason(locale, result)).toContain("18");
});

test("uses the same arithmetic for answers, diagrams and the separate visual rule", () => {
  expect(splitSeedPacks([9, 8], 5)).toEqual({ plates: 5, total: 17, each: 3, outside: 2 });
  expect(splitSeedPacks([8, 7], 5)).toEqual({ plates: 5, total: 15, each: 3, outside: 0 });
  expect(() => splitSeedPacks([9, 0], 5)).toThrow(/positive whole/);
  expect(finishSeedRound(4, 2, 6)).toEqual({ plates: 4, total: 14, each: 3, outside: 2 });
  expect(() => finishSeedRound(4, 2, 3)).toThrow(/exactly one more/);
  const { catalogue } = view("en");
  const rule = problemPromptSchema.parse(read(catalogue.rule));
  const [example] = figures(rule.blocks);
  const bytes = release.generatedMedia[example.relativePath];
  expect(bytes.match(/data-pot=""/g)).toHaveLength(3);
  expect(bytes.match(/<use href="#seed"/g)).toHaveLength(10);
});
