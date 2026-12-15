import { chromium } from "@playwright/test";
import { appendFile } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";
import assert from "node:assert/strict";
import { base } from "../site.mjs";

const { SITE_URL, GITHUB_SHA, GITHUB_STEP_SUMMARY } = process.env;
assert.ok(SITE_URL && GITHUB_SHA, "Provide SITE_URL and GITHUB_SHA");
const site = new URL(SITE_URL.endsWith("/") ? SITE_URL : SITE_URL + "/");
assert.equal(site.pathname, base);

const browser = await chromium.launch();
try {
  for (let attempt = 1; attempt <= 5; attempt++) {
    const page = await browser.newPage();
    try {
      const marker = new URL("revision.txt", site);
      marker.searchParams.set("check", Date.now().toString());
      const response = await page.request.get(marker.href, { timeout: 10000 });
      assert.equal(response.status(), 200);
      const served = (await response.text()).trim();
      assert.equal(served, GITHUB_SHA);
      const errors = [];
      page.on("pageerror", e => errors.push(e.message));
      page.on("response", r => {
        if (r.status() >= 400 || !r.url().startsWith(site.href)) errors.push(r.url());
      });
      const root = await page.goto(site.href, { timeout: 15000 });
      assert.equal(root?.status(), 200);
      await page.getByRole("heading", { name: "Math for Kids", level: 1 }).waitFor({ timeout: 10000 });
      await page.getByRole("button", { name: "Preview topics" }).click({ timeout: 5000 });
      await page.getByRole("button", { name: "Hide topics" }).waitFor({ timeout: 5000 });
      await page.locator("main img").evaluate(image => image.decode());
      assert.equal(await page.evaluate(() => globalThis.document.styleSheets.length > 0), true);
      await page.getByRole("button", { name: "Try the workbook" }).click({ timeout: 5000 });
      await page.getByRole("heading", { name: "Make a pattern" }).waitFor({ timeout: 5000 });
      await page.getByText("Triangle", { exact: true }).click({ timeout: 5000 });
      assert.ok(await page.getByRole("radio", { name: "Triangle" }).isChecked());
      await page.getByRole("button", { name: "Back to cover" }).click({ timeout: 5000 });
      await page.getByRole("button", { name: "Try the workbook" }).waitFor({ timeout: 5000 });
      assert.deepEqual(errors, []);
      const missing = await page.request.get(new URL("media/missing-picture.png", site).href);
      assert.equal(missing.status(), 404);
      const message = "Verified " + served + " at " + site.href + " on " + new Date().toISOString();
      console.log(message);
      if (GITHUB_STEP_SUMMARY) await appendFile(GITHUB_STEP_SUMMARY, message + "\n");
      break;
    } catch (error) {
      if (attempt === 5) throw error;
      console.warn("Waiting for Pages propagation:", error.message);
      await sleep(30000);
    } finally {
      await page.close();
    }
  }
} finally {
  await browser.close();
}
