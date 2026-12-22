import { expect, type Page } from "@playwright/test";
import { ready, type Locale } from "./workshop-controls";

export const puzzlePath = "practice/puzzles/";
export const puzzleNode = (page: Page, id: string) => page.locator("#" + id);
export const puzzlePress = (page: Page, id: string) => puzzleNode(page, id).press("Enter");
export const puzzleAsset = (url: URL) => /\/assets\/puzzles-[\w-]{8}\.js$/.test(url.pathname);

export async function startLocale(page: Page, locale: Locale) {
  await page.addInitScript(active => {
    if (!localStorage.getItem("math-for-kids.language")) localStorage.setItem("math-for-kids.language", active);
  }, locale);
}

export async function openPuzzles(page: Page, locale: Locale) {
  await startLocale(page, locale);
  expect((await page.goto(puzzlePath))?.status()).toBe(200);
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  await ready(page);
  await expect(puzzleNode(page, "puzzles-heading")).toBeVisible();
}
