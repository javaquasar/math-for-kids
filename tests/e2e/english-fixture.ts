import { test as base, type Page } from "@playwright/test";

export { expect } from "@playwright/test";
export type { Locator, Page, Response } from "@playwright/test";

export const test = base.extend({
  page: async ({ page }, use) => {
    await page.addInitScript(() => {
      if (location.protocol === "http:" || location.protocol === "https:") {
        localStorage.setItem("math-for-kids.language", "en");
      }
    });
    await use(page);
  },
});

export async function tabPastLanguage(page: Page, direction: "Tab" | "Shift+Tab" = "Tab") {
  await page.keyboard.press(direction);
  const language = page.getByRole("button", { name: "Change language, English", exact: true });
  if (await language.and(page.locator(":focus")).count()) {
    await page.keyboard.press(direction);
  }
}
