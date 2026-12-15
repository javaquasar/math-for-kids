import { publication } from "../src/content/publication.ts";

try {
  const { routes, media, workbook } = publication();
  console.log(`Validated ${workbook.inventory.cards.length} cards, ${routes.length} entries and ${media.length} public illustrations.`);
} catch (error) {
  console.error("Content validation:", error.message);
  process.exitCode = 1;
}
