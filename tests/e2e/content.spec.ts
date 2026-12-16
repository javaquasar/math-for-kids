import { test, expect } from "./english-fixture";
import { readFile } from "node:fs/promises";
import { sharingSchema } from "../../src/content/sharing-schema";

test("publishes only the five approved Sharing figures and excludes the source packages", async ({ page, request }) => {
  const pkg = sharingSchema.parse(JSON.parse(await readFile("content/sharing.json", "utf8")));
  const publicAssets = ["media/s.svg", "media/a.svg", "media/a-final.svg", "media/b.svg", "media/b-final.svg"];
  expect(pkg.assets.map((asset) => asset.relativePath)).toEqual(expect.arrayContaining(publicAssets));
  await page.goto("./");
  for (const asset of pkg.assets) {
    await test.step(asset.relativePath, async () => {
      const bytes = await readFile("content/" + asset.relativePath);
      const response = await request.get(asset.relativePath);
      const published = publicAssets.includes(asset.relativePath);
      if (published) {
        expect(response.status()).toBe(200);
        expect(response.headers()["content-type"]).toMatch(/^image\/svg\+xml\b/);
        expect(await response.body()).toEqual(bytes);
      } else {
        expect(response.status()).toBe(404);
      }
      const size = await page.evaluate(async src => {
        const image = new Image();
        image.src = src;
        await image.decode();
        return [image.naturalWidth, image.naturalHeight];
      }, published ? response.url() : "data:image/svg+xml;base64," + bytes.toString("base64"));
      expect(size).toEqual([asset.width, asset.height]);
    });
  }
  for (const path of ["sharing.json", "review.json", "content/sharing.json", "content/review.json"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});
