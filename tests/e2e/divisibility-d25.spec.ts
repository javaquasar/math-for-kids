import { expect, test, type Page } from "@playwright/test";
import { checkLayout, getEvidence, openRegular, openWorkshop, ready, selectTopic, switchLanguage } from "./workshop-controls";

const digit = (page: Page, n: number) => page.locator("#dw-constructor-digit-" + n);
const worked = (page: Page) => page.locator("#dw-worked");
async function build(page: Page, digits: readonly number[]) {
  for (const n of digits) await digit(page, n).press("Enter");
}

test.use({ viewport: { width: 360, height: 744 }, hasTouch: true, reducedMotion: "reduce" });

for (const locale of ["en", "uk", "ru"] as const) {
  test(`D25 ${locale} reaches construction controls by keyboard and touch and keeps the answer behind disclosure`, async ({ page }, testInfo) => {
    await openRegular(page, locale);
    await openWorkshop(page);
    await selectTopic(page, "d25");
    await checkLayout(page, ["dw-constructor-digit-0", "dw-constructor-digit-2", "dw-constructor-digit-4", "dw-check", "dw-hint", "dw-show"]);
    await page.setViewportSize({ width: 320, height: 640 });
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await page.locator("#dw-hint").tap();
    await expect(worked(page)).toBeHidden();
    expect(await page.locator("[data-case=constructor-1]").ariaSnapshot()).not.toContain("200");
    await digit(page, 2).tap();
    await digit(page, 0).press("Enter");
    await digit(page, 0).press("Enter");
    await page.locator("#dw-check").press("Enter");
    await expect(worked(page)).toBeVisible();
    await expect(worked(page).locator("[data-extreme=true]")).toHaveText("200");
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.screenshot({ path: testInfo.outputPath("constructor-320-200.png"), fullPage: true });
    await page.locator("#dw-retry").tap();
    await expect(worked(page)).toBeHidden();
  });
}

test("D25 distinguishes an admissible number from an extreme and requires the complete list", async ({ page }) => {
  await openRegular(page, "en");
  const regularQuestion = await page.locator("#dv-question").innerText();
  const before = await getEvidence(page);
  await openWorkshop(page);
  await selectTopic(page, "d25");
  await build(page, [2, 2, 4]);
  await page.locator("#dw-check").press("Enter");
  await expect(worked(page)).toBeHidden();
  await page.locator("#dw-retry").press("Enter");
  await build(page, [2, 0]);
  const preview = await page.locator("#dw-number").ariaSnapshot();
  const directions = ["en", "uk", "en", "ru", "uk", "ru", "en"] as const;
  for (let index = 1; index < directions.length; index++) {
    await switchLanguage(page, directions[index - 1], directions[index]);
    await expect(page.locator("#dw-number")).toHaveAccessibleName(/20$/);
  }
  await ready(page);
  await page.reload();
  expect(await page.locator("#dw-number").ariaSnapshot()).toBe(preview);
  await digit(page, 0).press("Enter");
  await page.locator("#dw-check").press("Enter");
  await expect(worked(page)).toBeVisible();

  await page.locator("#dw-next").press("Enter");
  await build(page, [6, 6, 6, 0]);
  await page.locator("#dw-check").press("Enter");
  await expect(worked(page)).toBeVisible();
  await expect(worked(page).locator("[data-extreme=true]")).toHaveText("6660");

  await page.locator("#dw-next").press("Enter");
  for (const digits of [[5, 5, 5], [2, 5, 5], [5, 2, 5]]) {
    await build(page, digits);
    await page.locator("#dw-add").press("Enter");
  }
  await page.locator("#dw-check").press("Enter");
  await expect(worked(page)).toBeHidden();
  await build(page, [2, 2, 5]);
  await page.locator("#dw-add").press("Enter");
  await page.locator("#dw-check").press("Enter");
  await expect(worked(page)).toBeVisible();
  await expect(worked(page).locator("[data-solution]")).toHaveText(["225", "255", "525", "555"]);
  await page.locator("#dw-back").press("Enter");
  await expect(page.locator("#dv-question")).toHaveText(regularQuestion);
  expect(await getEvidence(page)).toEqual(before);
});

const rejectionCopy = {
  en: { required: "must include 5", fails5: "does not divide evenly by 5", fails3: "does not divide evenly by 3" },
  uk: { required: "цифри: 5", fails5: "не ділиться на 5", fails3: "не ділиться на 3" },
  ru: { required: "цифры: 5", fails5: "не делится на 5", fails3: "не делится на 3" },
} as const;

for (const locale of ["en", "uk", "ru"] as const) {
  test(`D25 ${locale} explains each rejected saved number and keeps the list editable`, async ({ page }) => {
    await openRegular(page, locale);
    await openWorkshop(page);
    await selectTopic(page, "d25");
    for (let step = 0; step < 2; step++) await page.locator("#dw-next").press("Enter");
    await expect(page.locator("[data-case=constructor-3]")).toBeVisible();

    for (const digits of [[2, 2, 2], [2, 5, 0], [5, 5, 5]]) {
      await build(page, digits);
      await page.locator("#dw-add").press("Enter");
    }
    await page.locator("#dw-check").press("Enter");
    await expect(worked(page)).toBeHidden();

    const feedback = page.locator("#dw-feedback");
    const wrong222 = feedback.locator('[data-rejected-number="222"]');
    const wrong250 = feedback.locator('[data-rejected-number="250"]');
    await expect(feedback.locator("[data-rejected-number]")).toHaveCount(2);
    await expect(wrong222).toContainText("222");
    await expect(wrong222).toContainText(rejectionCopy[locale].required);
    await expect(wrong222).toContainText(rejectionCopy[locale].fails5);
    await expect(wrong222).not.toContainText(rejectionCopy[locale].fails3);
    await expect(wrong250).toContainText("250");
    await expect(wrong250).toContainText(rejectionCopy[locale].fails3);
    await expect(wrong250).not.toContainText(rejectionCopy[locale].required);
    await expect(wrong250).not.toContainText(rejectionCopy[locale].fails5);

    const list = page.locator("#dw-answer-list");
    for (const n of [222, 250]) {
      const row = list.locator(`[data-answer="${n}"]`);
      await expect(row).toBeEnabled();
      await row.press("Enter");
      await expect(row).toHaveCount(0);
    }
    await expect(list.locator("[data-answer]")).toContainText(["555"]);
    for (const digits of [[2, 2, 5], [2, 5, 5], [5, 2, 5]]) {
      await build(page, digits);
      await page.locator("#dw-add").press("Enter");
    }
    await page.locator("#dw-check").press("Enter");
    await expect(worked(page).locator("[data-solution]")).toHaveText(["225", "255", "525", "555"]);
  });
}
