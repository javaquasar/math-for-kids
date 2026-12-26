import { editions } from "../src/content/editions.ts";
import { geometryCases } from "../src/content/puzzle-geometry.ts";
import { logicGridCases } from "../src/content/puzzle-logic-grid.ts";
import { findConstruction } from "../src/math/puzzle-geometry.ts";
import { validateLogicGrid } from "../src/math/puzzle-logic-grid.ts";

try {
  for (const puzzle of geometryCases) {
    if (!findConstruction(puzzle.source, puzzle.target)) {
      throw new Error(puzzle.id + ": no valid construction");
    }
  }
  for (const puzzle of logicGridCases) {
    try {
      validateLogicGrid(puzzle);
    } catch (error) {
      throw new Error(puzzle.id + ": " + error.message, { cause: error });
    }
  }
  const { routes, media, workbook, resources, steps } = editions();
  const { workbook: english, problems } = JSON.parse(steps[resources.en.path]);
  const garden = JSON.parse(steps[problems.path]);
  const problemCases = garden.problems.reduce((total, problem) => total + problem.cases.length, 0);
  const cases = english.prompts.length + english.inventory.cards.reduce((count, card) => count + card.cases.length, 0);
  const library = steps["steps/library-en.json"];
  if (library) console.log(`Validated ${JSON.parse(library).problems.length} library problems in all three languages.`);
  console.log(`Validated ${workbook.inventory.cards.length} cards in ${Object.keys(resources).length} languages (${cases} cases per language), ${problemCases} Garden club cases per language, ${routes.length} entries and ${media.length} public illustrations.`);
} catch (error) {
  console.error("Content validation:", error.message);
  process.exitCode = 1;
}
