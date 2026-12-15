import { loadSharing } from "../src/content/load-sharing.ts";

try {
  const lesson = loadSharing("content");
  console.log(`Validated ${lesson.releaseId} (${lesson.locale}), no lesson routes published.`);
} catch (error) {
  console.error("content/sharing.json:", error.message);
  process.exitCode = 1;
}
