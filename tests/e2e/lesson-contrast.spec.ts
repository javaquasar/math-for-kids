import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 360, height: 744 }, hasTouch: true, reducedMotion: "reduce" });

for (const locale of ["en", "uk", "ru"]) {
  for (const [lesson, route, choices] of [
    ["sharing", "sharing/another-round", [0, 1, 1, 2]],
    ["arrays", "arrays/rows-and-tiles", [0, 1, 2]],
    ["digits", "digits/adding-digits", [1, 1, 3, 0]],
  ] as const) {
    test(`${lesson} predictions change the picture without a score in ${locale}`, async ({ page }) => {
      await page.addInitScript(active => localStorage.setItem("math-for-kids.language", active), locale);
      await page.goto("learn/" + route + "/");
      const box = page.locator(".contrast");
      const toggle = box.locator(".contrast-toggle");
      const tabs = box.locator(".contrast-cases button");
      const buttons = box.locator(".contrast-choices:not(.stop-choice) button");
      const decision = box.locator(".stop-choice button");
      await toggle.tap();
      await expect(tabs).toHaveCount(choices.length);
      for (const [i, response] of choices.entries()) {
        await tabs.nth(i).press("Enter");
        const report = box.locator(".contrast-report");
        await expect(report).toHaveCount(0);
        const board = box.getByTestId("division-board");
        if (lesson === "sharing") {
          await expect(board).toHaveAttribute("data-loose", String([3, 4, 5, 8][i]));
          await expect(buttons).toHaveCount(0);
          await decision.nth(response === 0 ? 0 : 1).tap();
          await expect(report).toHaveCount(0);
          await expect(buttons).toHaveText(["0", "1", "2"]);
          await expect(box.locator(".practice-equation")).toHaveCount(0);
        }
        if (lesson === "arrays") await expect(box.locator('[data-scene="frame"]')).toBeVisible();
        if (lesson === "digits") await expect(box.locator(".card-diagram-equation strong")).toHaveText(i ? ["?", "?"] : ["?"]);
        await buttons.nth(response).tap();
        await expect(report.locator("strong")).toHaveText({
          en: "You predicted it!", uk: "Твій прогноз справдився!", ru: "Твой прогноз сбылся!",
        }[locale]!);
        if (lesson === "sharing") {
          await expect(board).toHaveAttribute("data-loose", String([3, 0, 1, 0][i]));
          await expect(board.locator('[data-count="' + (4 + response) + '"]')).toHaveCount(4);
        } else if (lesson === "arrays") {
          await expect(box.locator(".card-diagram-tile")).toHaveCount(7 + i);
          await expect(box.locator(".card-diagram-cell")).toHaveCount(i === 0 ? 1 : 0);
        } else {
          await expect(box.locator(".card-diagram-equation strong")).toHaveText([["14"], ["9", "12"], ["10", "11"], ["9", "10"]][i]);
        }
        await box.locator('[data-variant="quiet"]').press("Enter");
        await expect((lesson === "sharing" ? decision : buttons).first()).toBeFocused();
        await expect(report).toHaveCount(0);
      }

      await page.setViewportSize({ width: 320, height: 640 });
      await page.addStyleTag({ content: "html {font-size: 200% !important}" });
      if (lesson === "sharing") await decision.last().press("Space");
      await buttons.last().press("Space");
      await expect(box.locator(".contrast-report")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      await expect(page.locator('[data-save-state="ready"]')).toBeVisible();
      await page.reload();
      await expect(buttons.last()).toHaveAttribute("aria-pressed", "true");
      expect(await page.evaluate(() => new Promise<number>((resolve, reject) => {
        const request = indexedDB.open("math-for-kids");
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const db = request.result;
          const count = db.transaction("attempts").objectStore("attempts").count();
          count.onsuccess = () => { db.close(); resolve(count.result); };
          count.onerror = () => reject(count.error);
        };
      }))).toBe(0);
    });
  }
}
