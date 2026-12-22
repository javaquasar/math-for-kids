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

const labels = { en: "Number to add", uk: "Число, яке додаєш", ru: "Число для добавления" };
const input = (page: Page) => node(page, "condition-number");

async function add(page: Page, ...values: number[]) {
  for (const value of values) {
    await input(page).fill(String(value));
    await input(page).press("Enter");
  }
}

for (const locale of ["en", "uk", "ru"] as const) {
  test(`D29 ${locale} checks both divisors and retains an editable wrong answer`, async ({ page }, testInfo) => {
    await openRegular(page, locale);
    await openWorkshop(page);
    await selectTopic(page, "d29");
    await expect(input(page)).toHaveAccessibleName(labels[locale]);
    await checkLayout(page, ["dw-condition-number", "dw-add-number", "dw-none", "dw-check", "dw-hint", "dw-show"]);
    await page.setViewportSize({ width: 944, height: 720 });
    await page.screenshot({ path: testInfo.outputPath("conditions-944.png"), fullPage: true });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await node(page, "check").press("Tab");
    await expect(node(page, "hint")).toBeFocused();
    expect(await node(page, "hint").evaluate(el => el.matches(":focus-visible"))).toBe(true);
    await node(page, "hint").tap();
    await expect(worked(page)).toBeHidden();
    expect(await page.locator("[data-case=conditions-1]").ariaSnapshot()).not.toMatch(/12 = 6|18 = 6/);
    await checkCues(page);
    await input(page).fill("4");
    await node(page, "add-number").tap();
    await press(page, "check");
    await assertResult(page, "extra");
    await expect(node(page, "feedback")).toContainText("12 = 4 × 3 + 0");
    await expect(node(page, "feedback")).toContainText("18 = 4 × 4 + 2");
    await expect(page.locator("[data-answer='4']")).toBeVisible();
    await press(page, "retry");
    await expect(node(page, "question")).toBeFocused();
    await add(page, 6, 3, 2, 1);
    await press(page, "check");
    await assertResult(page, "right");
    await expect(worked(page).locator("[data-solution]")).toHaveText(["1", "2", "3", "6"]);
    await worked(page).locator("summary").press("Enter");
    await expect(worked(page).locator("[data-value]")).toHaveCount(12);
    await checkCues(page);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.screenshot({ path: testInfo.outputPath("conditions-320-200.png"), fullPage: true });
  });
}

test("D29 checks multiples, unequal offsets and inclusive extremes and restores a partial list without recording progress", async ({ page }) => {
  await openRegular(page, "en");
  const regularQuestion = await page.locator("#dv-question").innerText();
  const before = await getEvidence(page);
  await openWorkshop(page);
  await selectTopic(page, "d29");
  await press(page, "next");
  await add(page, 0, 72);
  await press(page, "check");
  await assertResult(page, "extra");
  await page.locator("[data-answer='0']").press("Enter");
  await expect(node(page, "answer-heading")).toBeFocused();
  await input(page).fill("36");
  await press(page, "hint");
  await press(page, "check");
  await assertResult(page, "pending");
  for (let index = 1; index < directions.length; index++) {
    await switchLanguage(page, directions[index - 1], directions[index]);
    await expect(page.locator("[data-case=conditions-2]")).toHaveAttribute("data-phase", "checked");
    await expect(input(page)).toHaveValue("36");
    await expect(node(page, "hint-text")).toBeVisible();
    await expect(page.locator("[data-answer]")).toHaveCount(1);
  }
  await press(page, "next");
  await expect(input(page)).toHaveValue("");
  await add(page, 74, 2, 38, 38);
  await expect(node(page, "add-notice")).toContainText("already");
  await expect(input(page)).toHaveValue("38");
  await expect(page.locator("[data-answer]")).toHaveCount(3);
  await press(page, "check");
  await assertResult(page, "pending");
  await input(page).clear();
  await press(page, "check");
  await assertResult(page, "right");
  await expect(worked(page).locator("[data-solution]")).toHaveText(["2", "38", "74"]);
  await press(page, "prev");
  await ready(page);
  await page.reload();
  await assertResult(page, "pending");
  await expect(input(page)).toHaveValue("36");
  await input(page).press("Enter");
  await press(page, "check");
  await assertResult(page, "right");
  await expect(worked(page).locator("[data-solution]")).toHaveText(["36", "72"]);

  await press(page, "next");
  await press(page, "next");
  await press(page, "check");
  await assertResult(page, "blank");
  await press(page, "none");
  await press(page, "check");
  await assertResult(page, "right");
  await expect(worked(page)).toContainText(/even.*odd/);
  await expect(worked(page).locator("[data-solution]")).toHaveCount(0);

  await press(page, "next");
  await press(page, "show");
  await assertResult(page, "worked");
  await expect(worked(page).locator("[data-solution]")).toHaveText(["31", "66"]);
  await checkCues(page);
  await press(page, "retry");
  await press(page, "next");
  await input(page).fill("72");
  await press(page, "check");
  await assertResult(page, "extreme");
  await input(page).fill("48");
  await press(page, "check");
  await assertResult(page, "right");
  await expect(worked(page).locator("[data-solution]")).toHaveText(["48"]);
  await press(page, "next");
  await input(page).fill("72");
  await press(page, "check");
  await assertResult(page, "right");
  await expect(worked(page).locator("[data-solution]")).toHaveText(["72"]);
  await press(page, "back");
  await expect(page.locator("#dv-question")).toHaveText(regularQuestion);
  expect(await getEvidence(page)).toEqual(before);
});

for (const locale of ["en", "uk", "ru"] as const) {
  test(`D29 ${locale} reaches all six workshop topics in order with visible keyboard focus`, async ({ page }, testInfo) => {
    await openRegular(page, locale);
    await openWorkshop(page);
    const topics = ["d24", "d25", "d26", "d27", "d28", "d29"].map(id => "dw-topic-" + id);
    const navigation = page.locator(".dw-topics");
    await expect(navigation.getByRole("button")).toHaveCount(6);
    await checkLayout(page, topics);
    await page.setViewportSize({ width: 320, height: 640 });
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await page.locator("#" + topics[0]).press("Tab");
    await page.keyboard.press("Shift+Tab");
    for (const [index, id] of topics.entries()) {
      if (index > 0) await page.keyboard.press("Tab");
      const button = page.locator("#" + id);
      await expect(button).toBeFocused();
      await expect(button).toHaveAccessibleName(/\S/);
      expect(await button.evaluate(el => el.matches(":focus-visible"))).toBe(true);
      const box = await button.boundingBox();
      expect(box?.x ?? -1).toBeGreaterThanOrEqual(0);
      expect((box?.x ?? 321) + (box?.width ?? 0)).toBeLessThanOrEqual(320);
    }
    await page.keyboard.press("Enter");
    await expect(page.locator("#dw-topic-d29")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("[data-case=conditions-1]")).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.screenshot({ path: testInfo.outputPath("six-topics-320-200.png"), fullPage: true });
    await page.keyboard.press("Tab");
    await expect(node(page, "back")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#dv-question")).toBeVisible();
  });
}
