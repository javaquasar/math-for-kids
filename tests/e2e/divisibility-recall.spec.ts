import { expect, test } from "@playwright/test";
import { inspectStudy, studySnapshot } from "./workbook-study";

test.use({ viewport: { width: 320, height: 640 }, hasTouch: true, reducedMotion: "reduce" });
const hidden = /[×*+]|\b17\b|multiply|помнож|умнож/i;

for (const [locale, term] of [["en", "C06"], ["uk", "C11"], ["ru", "C15"]] as const) {
  test(`D22 ${locale} retrieves before disclosure and protects a ${term} draft`, async ({ page }) => {
    await page.addInitScript(active => localStorage.setItem("math-for-kids.language", active), locale);
    const press = (id: string) => page.locator("#" + id).press("Enter");
    const study = page.locator(".rc-study");
    const readiness = page.locator('[data-save-state="ready"]');
    const card = "review/" + term + "/";
    await page.goto(card);
    await page.getByRole("textbox").fill("abc");
    await expect(readiness).toBeVisible();
    await page.goto("practice/divisibility/");
    const answer = page.locator(".dv-choices button").last();
    await answer.tap();
    await expect(answer).toHaveAttribute("aria-pressed", "true");
    const before = await studySnapshot(page);
    await press("dv-recall");
    await expect(page.locator("#rc-heading")).toBeFocused();
    await page.addStyleTag({ content: "html { font-size: 200% !important }" });
    await inspectStudy(page, locale);
    await expect(page.locator(".dv-proof, .dv-rule, .rc-equation, .dv-task")).toHaveCount(0);
    expect(await study.innerText()).not.toMatch(hidden);
    expect(await study.ariaSnapshot()).not.toMatch(hidden);
    await press("rc-check");
    await expect(study.locator(".rc-error")).not.toBeEmpty();
    const signs = async (a: string, b: string) => {
      await page.locator("#rc-sign-1").fill(a);
      await page.locator("#rc-sign-2").fill(b);
      await press("rc-check");
    };
    await signs("+", "×");
    await expect(study.locator(".rc-error")).not.toBeEmpty();
    await expect(page.locator(".rc-equation")).toHaveCount(0);
    await page.locator("#rc-help").tap();
    await expect(study.locator(".rc-help")).toBeVisible();
    await page.locator("#rc-sign-1").tap();
    await page.getByRole("button", { name: "×", exact: true }).tap();
    await page.getByRole("button", { name: "+", exact: true }).tap();
    await expect(page.locator("#rc-sign-1")).toHaveValue("×");
    await expect(page.locator("#rc-sign-2")).toHaveValue("+");
    await press("rc-show");
    await expect(study.locator(".rc-equation")).toHaveText("3 × 5 + 2 = 17");
    await inspectStudy(page, locale);
    await press("rc-apply");
    if (locale === "en") await expect(study).toContainText("1 loose pencil.");
    const total = page.locator("#rc-total");
    await expect(total).toHaveValue("");
    await press("rc-confirm");
    await expect(study.locator(".rc-error")).not.toBeEmpty();
    await total.fill("24");
    await press("rc-confirm");
    await expect(study.locator(".rc-error")).not.toBeEmpty();
    await total.fill("25");
    await press("rc-confirm");
    await expect(study.locator(".rc-equation")).toHaveText("4 × 6 + 1 = 25");
    await press("rc-retry");
    await expect(page.locator("#rc-sign-1")).toHaveValue("");
    await expect(study.locator(".rc-help")).toBeVisible();
    await signs("*", "+");
    await press("rc-apply");
    await press("rc-show");
    await expect(study.locator(".rc-equation")).toHaveText("2 × 7 + 4 = 18");
    await page.locator("#rc-subject").selectOption("12");
    await expect(study.locator(".rc-equation")).toHaveCount(0);
    expect(await study.locator(".rc-turn").ariaSnapshot()).not.toMatch(/\b[34]\b|132/);
    await press("rc-check");
    await expect(study.locator(".rc-equation")).toContainText(/3.*4/);
    await press("rc-apply");
    await expect(study.locator("h3")).toContainText("132");
    await press("rc-no");
    await expect(study.locator(".rc-calculation")).toHaveCount(2);
    await expect(study.locator(".rc-equation p")).toHaveCount(2);
    await inspectStudy(page, locale);
    await press("rc-retry");
    await press("rc-show");
    await press("rc-apply");
    await expect(study.locator("h3")).toContainText("138");
    await press("rc-no");
    await inspectStudy(page, locale);
    await page.locator("#rc-subject").selectOption("groups");
    await expect(study.locator(".rc-help")).toBeVisible();
    await expect(study.locator(".rc-equation")).toHaveCount(0);
    if (locale === "en") {
      const picker = page.getByRole("dialog");
      for (const [name, apply] of [["Українська", "Apply"], ["English", "Застосувати"]]) {
        await press("language");
        await picker.getByRole("radio", { name, exact: true }).press("Space");
        await picker.getByRole("button", { name: apply, exact: true }).press("Enter");
        await expect(picker).toBeHidden();
        await expect(study.locator(".rc-help")).toBeVisible();
        await expect(study.locator(".rc-equation")).toHaveCount(0);
      }
    }
    await press("rc-return");
    await expect(page.locator("#dv-start")).toBeFocused();
    await expect(answer).toHaveAttribute("aria-pressed", "true");
    expect(await studySnapshot(page)).toEqual(before);
    await page.goto(card);
    await expect(page.getByRole("textbox")).toHaveValue("abc");
  });
}
