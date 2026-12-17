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
      const spaces = box.locator("[data-fit=spaces] button");
      const tiles = box.locator("[data-fit=tiles] button");
      const showChoices = box.locator("[data-show-choices]");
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
        if (lesson === "arrays") {
          await expect(box.locator('[data-scene="frame"]')).toBeVisible();
          await spaces.nth(i === 0 ? 1 : 0).tap();
          await expect(report).toHaveCount(0);
          await expect(box.locator("[data-fit-counts]")).toHaveCount(0);
          await tiles.nth(i === 2 ? 1 : 0).press("Enter");
        } else {
          if (lesson === "digits") {
            await expect(box.locator(".card-diagram-equation strong")).toHaveText(i ? ["?", "?"] : ["?"]);
            if (i) {
              await expect(buttons.first()).toBeHidden();
              await showChoices.press("Enter");
              await expect(buttons.first()).toBeFocused();
              await expect(box.locator(".card-diagram-equation strong")).toHaveText(["?", "?"]);
              await expect(report).toHaveCount(0);
            }
          }
          await buttons.nth(response).tap();
        }
        await expect(report.locator("strong")).toHaveText({
          en: "You predicted it!", uk: "Твій прогноз справдився!", ru: "Твой прогноз сбылся!",
        }[locale]!);
        if (lesson === "sharing") {
          await expect(board).toHaveAttribute("data-loose", String([3, 0, 1, 0][i]));
          await expect(board.locator('[data-count="' + (4 + response) + '"]')).toHaveCount(4);
          const steps = box.locator("[data-round-step]");
          await expect(steps).toHaveCount(response + 1);
          if (response > 0) {
            for (const step of [0, ...Array.from({ length: response }, (_, n) => n + 1), 0, response]) {
              const control = box.locator(`[data-round-step="${step}"]`);
              await control.press("Enter");
              await expect(board).toHaveAttribute("data-loose", String([3, 4, 5, 8][i] - step * 4));
              await expect(board.locator(`[data-count="${4 + step}"]`)).toHaveCount(4);
              await expect(box.locator("[data-round-reason]")).toContainText("4");
              await expect(box.locator("[data-round-reason]")).toContainText(String([3, 4, 5, 8][i] - step * 4));
            }
          }
        } else if (lesson === "arrays") {
          await expect(box.locator(".card-diagram-tile")).toHaveCount(7 + i);
          await expect(box.locator(".card-diagram-cell")).toHaveCount(i === 0 ? 1 : 0);
          await expect(box.locator("[data-fit-counts] [data-empty]")).toHaveAttribute("data-empty", i === 0 ? "1" : "0");
          await expect(box.locator("[data-fit-counts] [data-spare]")).toHaveAttribute("data-spare", i === 2 ? "1" : "0");
        } else {
          await expect(box.locator(".card-diagram-equation strong")).toHaveText([["14"], ["9", "12"], ["10", "11"], ["9", "10"]][i]);
        }
        await box.locator('[data-variant="quiet"]:visible').press("Enter");
        const first = lesson === "sharing" ? decision.first() : lesson === "arrays" ? spaces.first()
          : i > 0 ? showChoices : buttons.first();
        await expect(first).toBeFocused();
        await expect(report).toHaveCount(0);
      }

      await page.setViewportSize({ width: 320, height: 640 });
      await page.addStyleTag({ content: "html {font-size: 200% !important}" });
      if (lesson === "arrays") {
        await spaces.first().press("Space");
        await expect(box.locator(".contrast-report")).toHaveCount(0);
        await tiles.last().press("Space");
      } else {
        if (lesson === "sharing") await decision.last().press("Space");
        else await showChoices.press("Space");
        await buttons.last().press("Space");
      }
      await expect(box.locator(".contrast-report")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      await expect(page.locator('[data-save-state="ready"]')).toBeVisible();
      await page.reload();
      await expect((lesson === "arrays" ? tiles : buttons).last()).toHaveAttribute("aria-pressed", "true");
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

test("an M2 Arrays prediction stays a single saved choice until it is reset", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("math-for-kids.language", "en"));
  await page.goto("revision.txt");
  await page.evaluate(() => new Promise<void>((resolve, reject) => {
    const open = indexedDB.open("math-for-kids", 10);
    open.onupgradeneeded = () => {
      const db = open.result;
      db.createObjectStore("state", { keyPath: "id" }).put({
        id: "profile", revision: 1, places: {},
        review: { skills: {}, evidence: {}, cues: {}, cueEvents: {}, events: {}, order: 0, round: null },
        slices: { "contrast/arrays/en": { open: true, index: 0, choice: 0 } },
      });
      db.createObjectStore("attempts", { keyPath: "eventId" });
      db.createObjectStore("pending", { keyPath: "eventId" });
    };
    open.onerror = () => reject(open.error);
    open.onsuccess = () => { open.result.close(); resolve(); };
  }));
  await page.goto("learn/arrays/rows-and-tiles/");
  const box = page.locator(".contrast");
  const report = box.locator(".contrast-report");
  const spaces = box.locator("[data-fit=spaces] button");
  const tiles = box.locator("[data-fit=tiles] button");
  await expect(report).toContainText("You predicted it!");
  await expect(box.locator(".card-diagram-tile")).toHaveCount(7);
  await expect(box.locator(".card-diagram-cell")).toHaveCount(1);
  await expect(spaces).toHaveCount(0);
  await expect(tiles).toHaveCount(0);
  await box.locator('[data-variant="quiet"]:visible').press("Enter");
  await expect(spaces.first()).toBeFocused();
  await expect(report).toHaveCount(0);
  await expect(box.locator('[data-fit] [aria-pressed="true"]')).toHaveCount(0);
  await spaces.last().press("Enter");
  await expect(report).toHaveCount(0);
  await tiles.first().press("Enter");
  await expect(report).toContainText("You predicted it!");
  await expect(page.locator('[data-save-state="ready"]')).toBeVisible();
  expect(await page.evaluate(() => new Promise<unknown>((resolve, reject) => {
    const open = indexedDB.open("math-for-kids");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction(["state", "attempts"]);
      const profile = tx.objectStore("state").get("profile");
      const count = tx.objectStore("attempts").count();
      tx.oncomplete = () => {
        db.close();
        resolve({ attempts: count.result, order: profile.result.review.order, round: profile.result.review.round });
      };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  }))).toEqual({ attempts: 0, order: 0, round: null });
});
