import { expect, test, type Page } from "@playwright/test";
import { chooseActivity } from "./workbook-controls";

const activities = ["practice", "combine", "build", "reason", "mixed", "groups", "solutions", "stories"];
const sizes = [[360, 744, 100], [944, 720, 100], [1280, 800, 100], [320, 640, 200]] as const;

async function start(page: Page, locale: string) {
  await page.addInitScript(active => localStorage.setItem("math-for-kids.language", active), locale);
  await page.goto("practice/divisibility/");
  await expect(page.locator("#dv-question")).toBeVisible();
}

async function measure(page: Page) {
  await expect(page.locator('[data-save-state="ready"]')).toBeVisible();
  return page.locator(".dv").evaluate(async panel => {
    await document.fonts.ready;
    window.scrollTo({ top: 0, behavior: "instant" });
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const controls = Array.from(panel.querySelectorAll("button, select, input, a"))
      .filter(el => el.getClientRects().length);
    const question = panel.querySelector("h2")!;
    const answer = controls.find(el => question.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)!;
    const small = controls.filter(el => {
      const rect = el.getBoundingClientRect();
      return rect.width < 44 || rect.height < 44;
    }).map(el => el.id || el.className);
    return {
      overflow: document.documentElement.scrollWidth > innerWidth, small,
      bottom: Math.round(answer.getBoundingClientRect().bottom),
    };
  });
}

test.use({ viewport: { width: 360, height: 744 }, hasTouch: true, reducedMotion: "reduce" });

for (const locale of ["en", "uk", "ru"]) {
  test(`D12 ${locale} keeps the first question reachable across eight activities and four sizes`, async ({ page }) => {
    await start(page, locale);
    for (const [width, height, text] of sizes) {
      await page.setViewportSize({ width, height });
      if (text === 200) await page.addStyleTag({ content: "html { font-size: 200% !important }" });
      let visible = 0;
      for (const view of activities) {
        if (width !== 360 || view !== "practice") await chooseActivity(page, view);
        const result = await measure(page);
        expect(result.overflow, view + " at " + width).toBe(false);
        expect(result.small, view + " at " + width).toEqual([]);
        if (result.bottom <= height) visible++;
        if (view === "practice" && text === 100) expect(result.bottom).toBeLessThanOrEqual(height);
        if (text === 200) {
          await page.locator("#dv-jump").press("Enter");
          await expect(page.locator(".dv h2")).toBeFocused();
          await expect(page.locator(".dv h2")).toBeInViewport();
        }
      }
      if (width === 360) expect(visible).toBeGreaterThanOrEqual(6);
    }
  });

  test(`D12 ${locale} cancels and applies round settings without losing an answer`, async ({ page }) => {
    await start(page, locale);
    const menu = page.locator("#dv-menu");
    await menu.tap();
    await expect(page.locator("#workbook-nav a")).toHaveCount(5);
    await page.locator("#learn").press("Escape");
    await expect(menu).toBeFocused();
    await expect(page.locator("#workbook-nav")).toBeHidden();

    const answer = page.locator(".dv-choices button").first();
    await answer.tap();
    const number = await page.locator(".dv-numeral").textContent();
    const picker = page.locator("#dv-activities");
    await picker.press("Enter");
    await expect(page.locator(".lab-picker button")).toHaveCount(8);
    await page.keyboard.press("Escape");
    await expect(picker).toBeFocused();
    const settings = page.locator("#dv-settings");
    await page.addStyleTag({ content: "html { font-size: 200% !important }" });
    await settings.tap();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.locator("#dv-level").selectOption("3");
    await page.locator("#dv-cancel").tap();
    await expect(settings).toBeFocused();
    await expect(answer).toHaveAttribute("aria-pressed", "true");
    for (const level of ["3", "1"]) {
      await settings.press("Enter");
      await expect(page.locator("#dv-level")).toHaveValue(level === "3" ? "1" : "3");
      await page.locator("#dv-level").selectOption(level);
      await page.locator("#dv-apply").press("Enter");
      await expect(settings).toBeFocused();
      await expect(answer).toHaveAttribute("aria-pressed", level === "3" ? "false" : "true");
    }
    expect(await page.locator(".dv-numeral").textContent()).toBe(number);
  });
}

test("D12 touch navigation and round dialogs return to the same question", async ({ page }) => {
  await start(page, "uk");
  for (const view of activities) {
    await page.locator("#dv-activities").tap();
    const picker = page.locator(".lab-picker");
    await expect(picker.locator("button")).toHaveCount(8);
    await page.locator("#dv-" + view).tap();
    await expect(picker).toBeHidden();
    await expect(page.locator(".dv h2")).toBeVisible();
    if (view === "combine" || view === "build") {
      const first = page.locator(".dv-lab .dv-task button:enabled").first();
      await first.tap();
      const task = page.locator(".dv-lab .dv-task");
      const prior = await task.ariaSnapshot();
      const settings = page.locator("#dv-settings");
      const level = page.locator("#lab-level");
      await settings.tap();
      await level.selectOption("2");
      await page.keyboard.press("Escape");
      await expect(settings).toBeFocused();
      expect(await task.ariaSnapshot()).toBe(prior);
      await settings.tap();
      await expect(level).toHaveValue("1");
      await level.selectOption("2");
      await page.locator("#dv-apply").tap();
      await settings.tap();
      await expect(level).toHaveValue("2");
      await level.selectOption("1");
      await page.locator("#dv-apply").tap();
      await expect(settings).toBeFocused();
      expect(await task.ariaSnapshot()).toBe(prior);
    }
  }
});
