import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { output } from "../site.mjs";
import {
  buildInventory, fontLicense, inspectClient, publicationInventory,
  recoveryPage, revisionMarker, scanClient, snapshotBuild,
} from "./artifact.mjs";

const { routeEntries, mediaEntries, generatedMedia, stepEntries, directories } = publicationInventory();
const revision = revisionMarker();
const entries = await scanClient(directories);
const originalBuild = await snapshotBuild(entries);

for (const key of routeEntries) {
  const destination = join(output, key);
  await mkdir(dirname(destination), { recursive: true });
  await copyFile(join(output, "index.html"), destination);
}
for (const key of mediaEntries) {
  const destination = join(output, key);
  await mkdir(dirname(destination), { recursive: true });
  if (Object.hasOwn(generatedMedia, key)) await writeFile(destination, generatedMedia[key]);
  else await copyFile(join("content", key), destination);
}

for (const [key, bytes] of stepEntries) {
  const destination = join(output, key);
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, bytes);
}

await copyFile(fontLicense, join(output, "nunito-license.txt"));
await writeFile(join(output, "revision.txt"), revision);
await writeFile(join(output, "404.html"), recoveryPage);
await writeFile(buildInventory, originalBuild);
await inspectClient();
