import { expect, type Page } from "@playwright/test";

export async function chooseActivity(page: Page, view: string, label?: string) {
  await page.locator("#dv-activities").press("Enter");
  const button = page.locator("#dv-" + view);
  if (label) await expect(button).toHaveAccessibleName(label);
  await button.press("Enter");
  await expect(page.locator(".lab-picker")).toBeHidden();
}

export async function configureRound(page: Page, change: () => Promise<unknown>) {
  await page.locator("#dv-settings").press("Enter");
  await change();
  await page.locator("#dv-apply").press("Enter");
  await expect(page.locator(".dv-dialog")).toBeHidden();
}
