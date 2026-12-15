import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { sharingSchema } from "../../src/content/sharing-schema";

test("decodes all six original figures without publishing lesson files", async ({ page, request }) => {
  const pkg = sharingSchema.parse(JSON.parse(await readFile("content/sharing.json", "utf8")));
  expect(pkg.assets).toHaveLength(6);
  for (const asset of pkg.assets) {
    await test.step(asset.relativePath, async () => {
      const bytes = await readFile("content/" + asset.relativePath);
      const size = await page.evaluate(async src => {
        const image = new Image();
        image.src = src;
        await image.decode();
        return [image.naturalWidth, image.naturalHeight];
      }, "data:image/svg+xml;base64," + bytes.toString("base64"));
      expect(size).toEqual([asset.width, asset.height]);
      expect((await request.get(asset.relativePath)).status()).toBe(404);
    });
  }
  expect((await request.get("content/sharing.json")).status()).toBe(404);
});
