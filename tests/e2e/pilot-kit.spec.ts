import { expect, test } from "@playwright/test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

test.use({ viewport: { width: 320, height: 640 }, reducedMotion: "reduce", offline: true });

for (const language of ["uk", "ru", "en"]) {
  test(`private guide in ${language} works offline, one prompt at a time, and prints both visits`, async ({ page }) => {
    const requests: string[] = [];
    const errors: string[] = [];
    page.on("request", request => requests.push(request.url()));
    page.on("pageerror", error => errors.push(error.message));
    const guide = pathToFileURL(resolve("tools/pilot", language + ".html"));
    await page.goto(guide.href);
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    await expect(page.locator("input, textarea, form, [contenteditable], iframe")).toHaveCount(0);
    await page.addStyleTag({ content: "html { font-size: 200% !important }" });

    const active = page.locator("[data-prompt]:visible");
    const prompts = page.locator(".prompt-question");
    const fits = async () => {
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    };
    for (const visit of [1, 2]) {
      await page.locator(`#open-visit-${visit}`).press("Enter");
      const cards = page.locator(`#visit-${visit} [data-prompt]`);
      await expect(cards).toHaveCount(5);
      for (let i = 0; i < 5; i++) {
        if (i > 0) await page.locator("#next").press("Enter");
        await expect(active).toHaveCount(1);
        await expect(cards.nth(i).locator(".prompt-question")).toBeVisible();
        await expect(page.locator("#previous")).toHaveJSProperty("disabled", i === 0);
        await expect(page.locator("#next")).toHaveJSProperty("disabled", i === 4);
        await expect(active.locator(":focus")).toHaveCount(1);
        await fits();
      }
      await page.locator("#previous").press("Space");
      await expect(cards.nth(3)).toBeVisible();
      await page.locator("#stop").press("Enter");
      await expect(active).toHaveCount(0);
      await expect(page.locator("#stopped")).toBeFocused();
      await fits();
      await page.locator("#resume").press("Enter");
      await expect(cards.nth(3)).toBeVisible();
    }

    await page.goto(guide.href + "#visit-2");
    await page.reload();
    await expect(page.locator("#visit-2 [data-prompt]").first()).toBeVisible();
    await page.locator("#stop").press("Enter");
    await page.emulateMedia({ media: "print" });
    await expect(page.locator(".prompt-question:visible")).toHaveCount(10);
    await expect(page.locator("#stopped")).toBeHidden();
    await expect(page.locator(".note-line:visible")).toHaveCount(20);
    await expect(page.getByRole("button")).toHaveCount(0);
    expect(new Set(await prompts.allTextContents()).size).toBe(10);
    expect(await page.evaluate(async () => [
      localStorage.length, sessionStorage.length, (await indexedDB.databases()).length,
    ])).toEqual([0, 0, 0]);
    expect(requests.filter(url => !url.startsWith("file:"))).toEqual([]);
    expect(errors).toEqual([]);
  });
}
