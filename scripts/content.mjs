import { editions } from "../src/content/editions.ts";

try {
  const { routes, media, workbook, resources, steps } = editions();
  const { workbook: english, problems } = JSON.parse(steps[resources.en.path]);
  const garden = JSON.parse(steps[problems.path]);
  const problemCases = garden.problems.reduce((total, problem) => total + problem.cases.length, 0);
  const cases = english.prompts.length + english.inventory.cards.reduce((count, card) => count + card.cases.length, 0);
  console.log(`Validated ${workbook.inventory.cards.length} cards in ${Object.keys(resources).length} languages (${cases} cases per language), ${problemCases} Garden club cases per language, ${routes.length} entries and ${media.length} public illustrations.`);
} catch (error) {
  console.error("Content validation:", error.message);
  process.exitCode = 1;
}
