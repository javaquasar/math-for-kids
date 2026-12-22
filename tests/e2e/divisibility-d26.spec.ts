import { expect, test, type Page } from "@playwright/test";
import { checkLayout, getEvidence, openRegular, openWorkshop, ready, selectTopic, switchLanguage } from "./workshop-controls";

const counterexample = (page: Page) => page.locator("#dw-counterexample");
const worked = (page: Page) => page.locator("#dw-worked");

test.use({ viewport: { width: 360, height: 744 }, hasTouch: true, reducedMotion: "reduce" });

for (const locale of ["en", "uk", "ru"] as const) {
  test(`D26 ${locale} reaches both choices and the counterexample by keyboard and touch`, async ({ page }, testInfo) => {
    await openRegular(page, locale);
    await openWorkshop(page);
    await selectTopic(page, "d26");
    await checkLayout(page, ["dw-always", "dw-sometimes", "dw-check", "dw-hint", "dw-show"]);
    await page.setViewportSize({ width: 320, height: 640 });
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await page.locator("#dw-next").press("Enter");
    await page.locator("#dw-sometimes").tap();
    await expect(counterexample(page)).toBeVisible();
    await expect(counterexample(page)).toHaveAccessibleName(/\S/);
    await page.locator("#dw-hint").press("Enter");
    await expect(worked(page)).toBeHidden();
    await counterexample(page).fill("6");
    await page.locator("#dw-check").press("Enter");
    await expect(worked(page)).toBeVisible();
    await expect(worked(page)).toContainText("6");
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.screenshot({ path: testInfo.outputPath("logic-320-200.png"), fullPage: true });
    await page.locator("#dw-retry").tap();
    await expect(worked(page)).toBeHidden();
  });
}

test("D26 distinguishes missed premises from a satisfied conclusion and restores the counterexample", async ({ page }) => {
  await openRegular(page, "en");
  const regularQuestion = await page.locator("#dv-question").innerText();
  const before = await getEvidence(page);
  await openWorkshop(page);
  await selectTopic(page, "d26");
  for (let step = 0; step < 3; step++) await page.locator("#dw-next").press("Enter");
  await page.locator("#dw-sometimes").press("Enter");
  await page.locator("#dw-hint").press("Enter");
  expect(await page.locator("[data-case=logic-4]").ariaSnapshot()).not.toContain("24");
  await expect(worked(page)).toBeHidden();
  await counterexample(page).fill("12");
  await page.locator("#dw-check").press("Enter");
  await expect(worked(page)).toBeHidden();
  const firstError = await page.locator("#dw-feedback").textContent();
  expect(firstError).toContain("8");
  await counterexample(page).fill("48");
  await page.locator("#dw-check").press("Enter");
  await expect(worked(page)).toBeHidden();
  const confirmsClaim = await page.locator("#dw-feedback").textContent();
  expect(confirmsClaim).toContain("also passes the last test");
  expect(confirmsClaim).not.toBe(firstError);
  await counterexample(page).fill("24");
  const directions = ["en", "uk", "en", "ru", "uk", "ru", "en"] as const;
  for (let index = 1; index < directions.length; index++) {
    await switchLanguage(page, directions[index - 1], directions[index]);
    await expect(counterexample(page)).toHaveValue("24");
  }
  await ready(page);
  await page.reload();
  await expect(counterexample(page)).toHaveValue("24");
  await page.locator("#dw-check").press("Enter");
  await expect(worked(page)).toBeVisible();
  const counter = page.locator("#dw-worked-counterexample");
  await expect(counter).toHaveAttribute("data-example", "24");
  await expect(page.locator("#dw-worked-witness")).toHaveAttribute("data-example", "48");
  await expect(counter.locator(".dv-test > span")).toHaveText(["24 = 4 × 6", "24 = 3 × 8", "24 = 0 × 48 + 24"]);
  await page.locator("#dw-back").press("Enter");
  await expect(page.locator("#dv-question")).toHaveText(regularQuestion);
  expect(await getEvidence(page)).toEqual(before);
});

test("D26 requires a general reason for an always-valid consequence", async ({ page }) => {
  await openRegular(page, "en");
  await openWorkshop(page);
  await selectTopic(page, "d26");
  await page.locator("#dw-next").press("Enter");
  await page.locator("#dw-next").press("Enter");
  await page.locator("#dw-always").press("Enter");
  await page.locator("#dw-check").press("Enter");
  await expect(worked(page)).toBeHidden();
  await page.locator('[data-reason="oneRule"]').press("Enter");
  await page.locator("#dw-check").press("Enter");
  await expect(worked(page)).toBeHidden();
  await page.locator('[data-reason="grouping"]').press("Enter");
  await page.locator("#dw-check").press("Enter");
  await expect(worked(page)).toBeVisible();
  await expect(worked(page)).toContainText("36");
});


const compareWord = { en: "Compare", uk: "Порівняй число", ru: "Сравни число" } as const;

for (const locale of ["en", "uk", "ru"] as const) {
  test(`D26 ${locale} uses the checked counterexample in the proof and reserves the canonical example for reveal`, async ({ page }) => {
    await openRegular(page, locale);
    await openWorkshop(page);
    await selectTopic(page, "d26");
    for (let step = 0; step < 3; step++) await page.locator("#dw-next").press("Enter");
    await expect(page.locator("[data-case=logic-4]")).toBeVisible();

    await page.locator("#dw-sometimes").press("Enter");
    await counterexample(page).fill("72");
    await page.locator("#dw-check").press("Enter");
    const proof = page.locator("#dw-worked-proof");
    const counter = page.locator("#dw-worked-counterexample");
    const witness = page.locator("#dw-worked-witness");
    await expect(proof).toContainText(compareWord[locale] + " 72");
    await expect(proof).toContainText("48");
    await expect(proof).not.toContainText("24");
    await expect(counter).toHaveAttribute("data-example", "72");
    await expect(counter.locator(".dv-test > span")).toHaveText(["72 = 12 × 6", "72 = 9 × 8", "72 = 1 × 48 + 24"]);
    await expect(witness).toHaveAttribute("data-example", "48");

    await page.locator("#dw-retry").press("Enter");
    await expect(worked(page)).toBeHidden();
    await expect(counterexample(page)).toHaveCount(0);
    await page.locator("#dw-show").press("Enter");
    await expect(proof).toContainText(compareWord[locale] + " 24");
    await expect(proof).toContainText("48");
    await expect(proof).not.toContainText("72");
    await expect(counter).toHaveAttribute("data-example", "24");
    await expect(counter.locator(".dv-test > span")).toHaveText(["24 = 4 × 6", "24 = 3 × 8", "24 = 0 × 48 + 24"]);
    await expect(witness).toHaveAttribute("data-example", "48");
  });
}
