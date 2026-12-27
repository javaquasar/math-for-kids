import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, switchLanguage, type Locale } from "./workshop-controls";

const pairs = [
  ["M013", "M119"], ["M050", "M120"], ["M046", "M121"], ["M094", "M122"], ["M024", "M123"],
] as const;
const element = (page: Page, id: string) => page.locator("#library-" + id);
const later = (page: Page, id: string) => element(page, "later-" + id);
const returnToList = (page: Page) => page.locator(".library-list-return");

async function enter(page: Page, locale: Locale = "en") {
  await startLocale(page, locale);
  expect((await page.goto("practice/library/"))?.status()).toBe(200);
  await ready(page);
  await expect(element(page, "search")).toBeVisible();
}

async function chooseCase(page: Page, id: string) {
  await element(page, "search").fill(id);
  await element(page, "item-" + id).press("Enter");
  await expect(element(page, "question")).toContainText(id);
  await expect(element(page, "question")).toBeFocused();
}

async function savedTarget(page: Page) {
  await ready(page);
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const open = indexedDB.open("math-for-kids");
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    try {
      return await new Promise<string | null | undefined>((resolve, reject) => {
        const get = db.transaction("state").objectStore("state").get("profile");
        get.onsuccess = () => resolve(get.result?.slices?.["library-v1/later"]);
        get.onerror = () => reject(get.error);
      });
    } finally { db.close(); }
  });
}

test.use({ reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The optional problem library is absent.");

for (const [source, target] of pairs) {
  test("W26 saves both directions for " + source + " and " + target + ", including comparison", async ({ page }) => {
    await enter(page);
    const evidence = await getEvidence(page);
    await expect(later(page, "card")).toHaveCount(0);
    expect(await savedTarget(page)).toBeUndefined();
    await chooseCase(page, source);
    await expect(later(page, "save")).toHaveAccessibleName("Save " + target + " for next time");
    await expect(later(page, "case-cue")).toHaveCount(0);
    expect(await savedTarget(page)).toBeUndefined();
    await later(page, "save").press("Enter");
    await expect(later(page, "case-remove")).toBeFocused();
    expect(await savedTarget(page)).toBe(target);
    const forwardCue = await later(page, "case-cue").textContent();
    expect(forwardCue?.trim()).toBeTruthy();
    await element(page, "related-open").press("Enter");
    await expect(element(page, "question")).toContainText(target);
    expect(await savedTarget(page)).toBe(target);
    await expect(later(page, "replace")).toHaveAccessibleName(new RegExp(`replace ${target} with ${source}`, "i"));
    await later(page, "replace").press("Enter");
    expect(await savedTarget(page)).toBe(source);
    const reverseCue = await later(page, "case-cue").textContent();
    expect(reverseCue?.trim()).toBeTruthy();
    expect(reverseCue).not.toEqual(forwardCue);
    await returnToList(page).press("Enter");
    await expect(later(page, "card")).toBeVisible();
    await expect(later(page, "open")).toHaveAccessibleName(new RegExp(source));
    await expect(later(page, "cue")).toHaveText(reverseCue ?? "");
    await later(page, "remove").press("Enter");
    await expect(element(page, "list-heading")).toBeFocused();
    await expect(later(page, "card")).toHaveCount(0);
    expect(await savedTarget(page)).toBeNull();
    expect(await getEvidence(page)).toEqual(evidence);
  });
}

test("W26 opens an excluded saved case next visit and restores its existing draft", async ({ page }) => {
  await enter(page);
  await chooseCase(page, "M123");
  await page.getByRole("radio", { name: "No", exact: true }).check();
  await returnToList(page).press("Enter");
  await chooseCase(page, "M024");
  await later(page, "save").press("Enter");
  await returnToList(page).press("Enter");
  await ready(page);
  const base = page.url();
  await page.goto("../");
  await page.goto(base);
  await expect(element(page, "search")).toHaveValue("M024");
  await expect(later(page, "open")).toHaveAccessibleName(/M123/);
  await switchLanguage(page, "en", "ru");
  await expect(later(page, "open")).toHaveAccessibleName(/M123/);
  await switchLanguage(page, "ru", "en");
  await later(page, "open").press("Enter");
  await expect(element(page, "question")).toContainText("M123");
  await expect(element(page, "question")).toBeFocused();
  await expect(page.getByRole("radio", { name: "No", exact: true })).toBeChecked();
  await expect(element(page, "hint")).toHaveCount(0);
  await expect(element(page, "solution-heading")).toHaveCount(0);
  await returnToList(page).press("Enter");
  await expect(later(page, "open")).toBeFocused();
  await expect(element(page, "search")).toHaveValue("M024");
  expect(await savedTarget(page)).toBe("M123");
});

test("W26 retries a failed preference write and persists one target", async ({ page }) => {
  await enter(page);
  const evidence = await getEvidence(page);
  await chooseCase(page, "M013");
  await ready(page);
  await page.evaluate(() => {
    const original = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      const result = original.apply(this, args);
      if (this.name === "state" && args[0]?.id === "profile" && args[0].slices?.["library-v1/later"] === "M119") {
        IDBObjectStore.prototype.put = original;
        const transaction = this.transaction;
        result.addEventListener("success", () => transaction.abort(), { once: true });
      }
      return result;
    };
  });
  await later(page, "save").press("Enter");
  await expect(page.locator('[data-save-state="draftFailed"]')).toBeVisible();
  await expect(later(page, "case-status")).not.toContainText(/saved for next time/i);
  await page.locator("#retry-save").press("Enter");
  expect(await savedTarget(page)).toBe("M119");
  await returnToList(page).press("Enter");
  await ready(page);
  await page.reload();
  await expect(later(page, "card")).toHaveCount(1);
  expect(await savedTarget(page)).toBe("M119");
  expect(await getEvidence(page)).toEqual(evidence);
});

test.describe("W26 narrow touch with enlarged text", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 640 } });
  for (const locale of ["en", "uk", "ru"] as const) {
    test("keeps save and remove reachable in " + locale, async ({ page }) => {
      await enter(page, locale);
      await page.addStyleTag({ content: "html { font-size: 200% !important }" });
      await chooseCase(page, "M046");
      const save = later(page, "save");
      const box = await save.boundingBox();
      expect(box?.width).toBeGreaterThanOrEqual(44);
      expect(box?.height).toBeGreaterThanOrEqual(44);
      await save.tap();
      await returnToList(page).tap();
      await expect(later(page, "open")).toHaveAccessibleName(/M121/);
      const remove = later(page, "remove");
      const removalBox = await remove.boundingBox();
      expect(removalBox?.width).toBeGreaterThanOrEqual(44);
      expect(removalBox?.height).toBeGreaterThanOrEqual(44);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await remove.tap();
      await expect(later(page, "card")).toHaveCount(0);
    });
  }
});
