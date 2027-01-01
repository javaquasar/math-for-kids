import { expect, type Page } from "@playwright/test";

export const restartButton = (page: Page) => page.locator("#library-restart");
export const restartDialog = (page: Page) => page.getByRole("dialog").and(page.locator("#library-restart-dialog"));
export const keepWork = (page: Page) => restartDialog(page).locator("#library-restart-keep");
export const confirmRestart = (page: Page) => restartDialog(page).locator("#library-restart-confirm");

export async function restartProblem(page: Page, expected: "direct" | "confirm") {
  await restartButton(page).press("Enter");
  if (expected === "confirm") {
    await expect(restartDialog(page)).toBeVisible();
    await expect(keepWork(page)).toBeFocused();
    await confirmRestart(page).press("Enter");
  }
  await expect(restartDialog(page)).toHaveCount(0);
}
