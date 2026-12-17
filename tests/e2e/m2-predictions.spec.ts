import { expect, test, type Page } from "@playwright/test";

test.use({ viewport: { width: 360, height: 744 }, hasTouch: true, reducedMotion: "reduce" });

async function record(page: Page) {
  await expect(page.locator('[data-save-state="ready"]')).toBeVisible();
  return page.evaluate(() => new Promise<{ count: number; review: unknown }>((resolve, reject) => {
    const open = indexedDB.open("math-for-kids");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction(["attempts", "state"]);
      const profile = tx.objectStore("state").get("profile");
      const receipts = tx.objectStore("attempts").count();
      tx.oncomplete = () => {
        db.close();
        resolve({ count: receipts.result, review: profile.result.review });
      };
      tx.onerror = () => reject(tx.error);
    };
  }));
}

for (const locale of ["en", "uk", "ru"]) {
  test("a true conclusion needs a reason and a counterexample in " + locale, async ({ page }) => {
    await page.addInitScript(active => localStorage.setItem("math-for-kids.language", active), locale);
    await page.goto("review/C14/");
    const extra = page.locator(".contrast");
    await expect(extra).toHaveCount(0);
    await page.locator('input[value="left"]').check();
    await page.locator("#check").click();
    await extra.locator(".contrast-toggle").tap();
    const previous = await record(page);
    expect(previous.count).toBe(1);
    const groups = extra.locator(".contrast-choices");
    await expect(groups).toHaveCount(1);
    await groups.first().locator("button").nth(1).press("Enter");
    await expect(extra.locator(".contrast-report")).toHaveCount(0);
    await groups.last().getByRole("button", { name: "163" }).tap();
    await expect(extra.locator(".contrast-report strong")).toHaveText({
      en: "You predicted it!", uk: "Твій прогноз справдився!", ru: "Твой прогноз сбылся!",
    }[locale]!);
    await expect(extra.locator(".contrast-report p")).toContainText("163");
    expect(await record(page)).toEqual(previous);
    await page.reload();
    await expect(extra.locator(".contrast-report")).toBeVisible();
  });

  test("a shortage requires the capacity and a reasoned decision in " + locale, async ({ page }) => {
    await page.addInitScript(active => localStorage.setItem("math-for-kids.language", active), locale);
    await page.goto("problems/P03/");
    await page.locator("#problem-text").fill("18");
    await page.locator("#fit-no").check();
    await page.locator("#problem-check").click();
    const extra = page.locator(".contrast");
    await extra.locator(".contrast-toggle").tap();
    const previous = await record(page);
    expect(previous.count).toBe(1);
    const figure = extra.getByRole("img");
    await expect(figure).toHaveAccessibleName(/5.*6.*29/);
    await expect(figure.locator("[data-space]")).toHaveCount(30);
    await expect(figure.locator("[data-seedling]")).toHaveCount(29);
    const check = extra.locator('button[type="submit"]');
    await extra.getByRole("textbox").fill("30");
    await expect(check).toBeDisabled();
    await expect(extra.locator(".practice-equation")).toHaveCount(0);
    await extra.locator(".contrast-choices button").last().press("Space");
    await check.press("Enter");
    await expect(check).toBeFocused();
    await expect(check).toHaveAttribute("aria-disabled", "true");
    await expect(extra.locator(".contrast-report strong")).toHaveText({
      en: "You predicted it!", uk: "Твій прогноз справдився!", ru: "Твой прогноз сбылся!",
    }[locale]!);
    await expect(figure).toHaveAccessibleName(/29.*1.*0/);
    await expect(figure.locator("[data-space] use")).toHaveCount(29);
    await expect(figure.locator("[data-seedling]")).toHaveCount(0);
    await expect(extra.locator(".practice-equation")).toHaveText("5 × 6 = 30");
    expect(await record(page)).toEqual(previous);
    await page.reload();
    await expect(extra.locator(".contrast-report")).toBeVisible();
    await page.setViewportSize({ width: 320, height: 640 });
    await page.addStyleTag({ content: "html {font-size: 200% !important}" });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
}

for (const route of ["review/C04/", "problems/P02/"]) {
  test("always continuing fails the valid stop after " + route, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("math-for-kids.language", "en"));
    await page.goto(route);
    const extra = page.locator(".contrast");
    await expect(extra).toHaveCount(0);
    if (route.includes("C04")) {
      await page.locator("#hint").click();
      await page.locator("#reveal").click();
    } else {
      await page.locator("#problem-paper").check();
      await page.locator("#problem-compare").click();
      await expect(extra).toHaveCount(0);
      await page.locator("#rating-independent").check();
      await page.locator("#problem-save").click();
    }
    await extra.locator(".contrast-toggle").click();
    const previous = await record(page);
    await extra.getByRole("button", { name: "No, keep sharing" }).click();
    await expect(extra.locator(".contrast-report")).toHaveCount(0);
    await extra.getByRole("button", { name: "0", exact: true }).click();
    await expect(extra.locator(".contrast-report strong")).toHaveText("Compare your prediction with the picture.");
    await expect(extra.locator(".contrast-report")).toContainText("Stop now.");
    expect(await record(page)).toEqual(previous);
  });
}
