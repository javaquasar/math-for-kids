import { editions } from "../src/content/editions.ts";

try {
  const { routes, media, workbook, resources, steps } = editions();
  const english = JSON.parse(steps[resources.en.path]).workbook;
  const cases = english.prompts.length + english.inventory.cards.reduce((count, card) => count + card.cases.length, 0);
  console.log(`Validated ${workbook.inventory.cards.length} cards in ${Object.keys(resources).length} languages (${cases} cases per language), ${routes.length} entries and ${media.length} public illustrations.`);
} catch (error) {
  console.error("Content validation:", error.message);
  process.exitCode = 1;
}
