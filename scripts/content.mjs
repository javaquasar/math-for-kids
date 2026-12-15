import { publication } from "../src/content/publication.ts";

try {
  const { routes, media } = publication();
  console.log(`Validated Sharing preview, ${routes.length} entries and ${media.length} public illustrations.`);
} catch (error) {
  console.error("content/sharing.json:", error.message);
  process.exitCode = 1;
}
