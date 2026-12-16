import { editions } from "../src/content/editions.ts";

try {
  const { routes, media, workbook, resources } = editions();
  console.log(`Validated ${workbook.inventory.cards.length} cards in ${Object.keys(resources).length} languages (45 variants), ${routes.length} entries and ${media.length} public illustrations.`);
} catch (error) {
  console.error("Content validation:", error.message);
  process.exitCode = 1;
}
