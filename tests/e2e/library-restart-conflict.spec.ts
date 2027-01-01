import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import type { Profile } from "../../src/storage/learner";
import { startLocale } from "./puzzle-controls";
import { ready } from "./workshop-controls";

function savedProfile(page: Page) {
  return page.evaluate(() => new Promise<Profile>((resolve, reject) => {
    const open = indexedDB.open("math-for-kids");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const connection = open.result;
      const tx = connection.transaction("state");
      const profile = tx.objectStore("state").get("profile");
      tx.oncomplete = () => {
        connection.close();
        resolve(profile.result);
      };
      tx.onabort = () => {
        connection.close();
        reject(tx.error);
      };
    };
  }));
}

test.use({ reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The optional problem library is absent.");

test("W61 retains an M068 example when a competing C05 save rejects the restart", async ({ page, context }) => {
  await startLocale(page, "en");
  await page.goto("practice/library/");
  await ready(page);
  await page.locator("#library-search").fill("M068");
  await page.locator("#library-item-M068").press("Enter");
  await expect(page.locator("#library-question")).toHaveText("Problem M068");
  await page.getByRole("button", { name: "Show solution", exact: true }).press("Enter");
  const solution = page.locator("#library-solution-heading");
  await expect(solution).toBeVisible();
  await ready(page);
  const before = await savedProfile(page);

  await page.locator("#library-variants-toggle").press("Enter");
  const example = page.locator("#library-variant-answer");
  await example.fill("731");
  expect(await savedProfile(page)).toEqual(before);
  const opener = page.locator("#library-restart");
  await opener.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("button", { name: "Keep my work", exact: true })).toBeFocused();

  const other = await context.newPage();
  await other.goto("review/C05/");
  await ready(other);
  const previous = await savedProfile(other);
  await other.getByRole("textbox", { name: "Oranges left", exact: true }).fill("2");
  await ready(other);
  const winner = await savedProfile(other);
  const libraryDraft = "library-v1/case/M068";
  expect(winner.revision).toBe(previous.revision + 1);
  expect(winner.slices[libraryDraft]).toEqual(before.slices[libraryDraft]);

  await dialog.getByRole("button", { name: "Start this problem over", exact: true }).press("Enter");
  await expect(page.locator('[data-save-state="stale"]')).toBeVisible();
  await expect(dialog).toHaveCount(0);
  await expect(solution).toBeVisible();
  await expect(example).toHaveValue("731");
  await expect(opener).toBeFocused();
  expect(await savedProfile(page)).toEqual(winner);
});
