import { expect, test, type Page } from "@playwright/test";
import { checkLayout, getEvidence, openRegular, openWorkshop, ready, selectTopic, switchLanguage } from "./workshop-controls";

const node = (page: Page, id: string) => page.locator("#dw-" + id);
const press = (page: Page, id: string) => node(page, id).press("Enter");
const worked = (page: Page) => node(page, "worked");
const assertResult = (page: Page, result: string) => expect(node(page, "feedback")).toHaveAttribute("data-result", result);
const directions = ["en", "uk", "en", "ru", "uk", "ru", "en"] as const;
const recall = /\b(?:remainders?|factors?|digit sums?|sums? of (?:the )?digits)\b|остач[а-яіїє]*|множник[а-яіїє]*|сум[а-яіїє]* цифр|остат(?:ок|к[а-я]*)|множител[а-я]*|сумм[а-я]* цифр/i;

async function checkCues(page: Page) {
  const panel = page.locator(".dw");
  expect(await panel.innerText()).not.toMatch(recall);
  expect(await panel.ariaSnapshot()).not.toMatch(recall);
}

test.use({ viewport: { width: 360, height: 744 }, hasTouch: true, reducedMotion: "reduce" });

const labels = {
  en: "Count before packing again",
  uk: "Кількість фішок перед новою розкладкою",
  ru: "Число фишек перед новой раскладкой",
};

for (const locale of ["en", "uk", "ru"] as const) {
  test(`D28 ${locale} regroups a sum of the two loose counts`, async ({ page }, testInfo) => {
    await openRegular(page, locale);
    await openWorkshop(page);
    await selectTopic(page, "d28");
    await expect(node(page, "intermediate")).toHaveAccessibleName(labels[locale]);
    await checkLayout(page, ["dw-intermediate", "dw-outside", "dw-check", "dw-hint", "dw-show"]);
    await page.setViewportSize({ width: 944, height: 720 });
    await page.screenshot({ path: testInfo.outputPath("operations-944.png"), fullPage: true });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await node(page, "check").press("Tab");
    await expect(node(page, "hint")).toBeFocused();
    expect(await node(page, "hint").evaluate(el => el.matches(":focus-visible"))).toBe(true);
    await node(page, "hint").tap();
    await expect(worked(page)).toBeHidden();
    expect(await page.locator("[data-case=operations-1]").ariaSnapshot()).not.toMatch(/4 \+ 2 = 6|10 \+ 14 = 24/);
    await checkCues(page);
    await expect(page.locator("figure[data-total='10'] .dw-loose i")).toHaveCount(4);
    await expect(page.locator("figure[data-total='14'] .dw-loose i")).toHaveCount(2);
    await node(page, "intermediate").fill("6");
    await press(page, "check");
    await assertResult(page, "blank");
    await node(page, "outside").fill("6");
    await press(page, "check");
    await assertResult(page, "canGroup");
    await expect(node(page, "outside")).toHaveValue("6");
    await node(page, "retry").tap();
    await expect(node(page, "question")).toBeFocused();
    await node(page, "hint").tap();
    await node(page, "intermediate").fill("6");
    await node(page, "outside").fill("0");
    await press(page, "check");
    await assertResult(page, "right");
    await expect(worked(page)).toContainText("6 = 6 × 1 + 0");
    await expect(worked(page)).toContainText("24 = 6 × 4 + 0");
    await checkCues(page);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.screenshot({ path: testInfo.outputPath("operations-320-200.png"), fullPage: true });
    await press(page, "next");
    await press(page, "next");
    await checkLayout(page, ["dw-choice-0", "dw-choice-5", "dw-none"]);
  });
}

test("D28 checks product and complete sets, restoring the hinted selection in all six switch directions", async ({ page }) => {
  await openRegular(page, "en");
  const regularQuestion = await page.locator("#dv-question").innerText();
  const before = await getEvidence(page);
  await openWorkshop(page);
  await selectTopic(page, "d28");
  await press(page, "next");
  await node(page, "intermediate").fill("140");
  await node(page, "outside").fill("2");
  await press(page, "check");
  await assertResult(page, "intermediate");
  await node(page, "intermediate").fill("8");
  await press(page, "check");
  await assertResult(page, "right");
  await expect(worked(page)).toContainText("8 = 6 × 1 + 2");
  await expect(worked(page)).toContainText("140 = 6 × 23 + 2");

  await press(page, "next");
  await press(page, "choice-4");
  await press(page, "hint");
  await press(page, "check");
  await assertResult(page, "missing");
  for (let index = 1; index < directions.length; index++) {
    await switchLanguage(page, directions[index - 1], directions[index]);
    await expect(page.locator("[data-case=operations-3]")).toHaveAttribute("data-phase", "checked");
    await expect(node(page, "choice-4")).toHaveAttribute("aria-pressed", "true");
    await expect(node(page, "hint-text")).toBeVisible();
  }
  await press(page, "next");
  await press(page, "check");
  await assertResult(page, "blank");
  await press(page, "none");
  await press(page, "check");
  await assertResult(page, "right");
  await expect(worked(page).locator("[data-solution]")).toHaveCount(0);
  await press(page, "prev");
  await ready(page);
  await page.reload();
  await assertResult(page, "missing");
  await expect(node(page, "choice-4")).toHaveAttribute("aria-pressed", "true");
  await press(page, "choice-0");
  await press(page, "check");
  await assertResult(page, "extra");
  await expect(node(page, "feedback")).toContainText("2 × 0 = 0");
  await press(page, "choice-0");
  await press(page, "choice-1");
  await press(page, "check");
  await assertResult(page, "right");
  await expect(worked(page).locator("[data-solution]")).toHaveText(["1", "4"]);
  await press(page, "next");
  await press(page, "next");
  await press(page, "show");
  await assertResult(page, "worked");
  await checkCues(page);
  await press(page, "retry");
  await press(page, "choice-0");
  await press(page, "check");
  await assertResult(page, "right");
  await expect(worked(page).locator("[data-solution]")).toHaveText(["0"]);
  await press(page, "back");
  await expect(page.locator("#dv-question")).toHaveText(regularQuestion);
  expect(await getEvidence(page)).toEqual(before);
});
