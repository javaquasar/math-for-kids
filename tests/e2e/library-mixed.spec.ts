import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, switchLanguage, type Locale } from "./workshop-controls";

const path = "practice/library/";
const first = ["M001", "M007", "M084", "M102"];
const second = ["M027", "M005", "M097", "M049"];
const third = ["M104", "M100", "M001", "M101"];
const triple = ["M001", "M012", "M007", "M084", "M015", "M102"];
const mixedKey = "library-v1/mixed";
type SavedSet = { topics: string[]; ids: string[]; index: number; view: string };
const el = (page: Page, id: string) => page.locator("#library-" + id);
const mx = (page: Page, id: string) => el(page, "mixed-" + id);
const topic = (page: Page, value: string) => mx(page, "chooser").locator('input[name="library-mixed-topic"][value="' + value + '"]');
const step = (page: Page, id: string) => mx(page, "step-" + id);
const solution = (page: Page) => el(page, "solution-heading");
const answer = (page: Page) => el(page, "answer");
const catalogueReturn = (page: Page) => page.locator(".library-list-return");

async function enter(page: Page, locale: Locale = "en") {
  await startLocale(page, locale);
  expect((await page.goto(path))?.status()).toBe(200);
  await ready(page);
  await expect(el(page, "search")).toBeVisible();
}
async function setTopics(page: Page, topics: string[]) {
  for (const option of await mx(page, "chooser").getByRole("checkbox").all()) {
    const value = await option.getAttribute("value");
    if (await option.isChecked() && !topics.includes(value ?? "")) await option.press("Space");
  }
  for (const value of topics) {
    const option = topic(page, value);
    if (!await option.isChecked()) await option.press("Space");
  }
  await mx(page, "start").press("Enter");
  await expect(mx(page, "overview")).toBeVisible();
}
async function selectCase(page: Page, id: string) {
  await el(page, "search").fill(id);
  await el(page, "item-" + id).press("Enter");
  await expect(el(page, "question")).toContainText(id);
  await expect(el(page, "question")).toBeFocused();
}
async function openStep(page: Page, id: string) {
  await step(page, id).press("Enter");
  await expect(el(page, "question")).toContainText(id);
  await expect(el(page, "question")).toBeFocused();
}
async function ids(page: Page) {
  const buttons = await mx(page, "steps").getByRole("button").all();
  return Promise.all(buttons.map(async button => (await button.getAttribute("id") ?? "").replace("library-mixed-step-", "")));
}
async function expectSet(page: Page, expected: string[], active = expected[0]) {
  await expect(mx(page, "steps").getByRole("button")).toHaveCount(expected.length);
  expect(await ids(page)).toEqual(expected);
  await expect(mx(page, "steps").locator('[aria-current="step"]')).toHaveCount(1);
  await expect(step(page, active)).toHaveAttribute("aria-current", "step");
  await expect(mx(page, "overview").locator("figure,input,textarea,#library-feedback,#library-solution-heading")).toHaveCount(0);
}
async function saved(page: Page, patch?: unknown): Promise<SavedSet | undefined> {
  await ready(page);
  return page.evaluate(({ patch, key }) => new Promise((resolve, reject) => {
    const open = indexedDB.open("math-for-kids");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction("state", patch === undefined ? "readonly" : "readwrite");
      const store = tx.objectStore("state");
      const get = store.get("profile");
      if (patch !== undefined) get.onsuccess = () => {
        if (!get.result?.slices) {
          tx.abort();
          return;
        }
        const profile = get.result;
        store.put({ ...profile, revision: profile.revision + 1, slices: { ...profile.slices, [key]: patch } });
      };
      tx.oncomplete = () => { db.close(); resolve(get.result?.slices?.[key]); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  }), { patch, key: mixedKey });
}

test.use({ reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The optional problem library is absent.");

test("W32 limits the choice, uses the whole library and rotates explicitly in exact order", async ({ page }) => {
  await enter(page);
  await el(page, "search").fill("no W32 catalogue match 54876");
  await expect(page.locator(".library-results li")).toHaveCount(0);
  expect(await saved(page)).toBeUndefined();
  await mx(page, "entry").press("Enter");
  await expect(mx(page, "heading")).toBeFocused();
  await expect(mx(page, "chooser").getByRole("checkbox")).toHaveCount(8);
  await expect(mx(page, "start")).toBeDisabled();
  await topic(page, "geometry").press("Space");
  await expect(mx(page, "start")).toBeDisabled();
  await topic(page, "numbers").press("Space");
  await topic(page, "patterns").press("Space");
  await expect(mx(page, "start")).toBeEnabled();
  await expect(topic(page, "logic")).toBeDisabled();
  await topic(page, "logic").evaluate((control: HTMLInputElement) => control.click());
  await expect(topic(page, "logic")).not.toBeChecked();
  await mx(page, "start").press("Enter");
  await expectSet(page, triple);
  await expect(mx(page, "heading")).toBeFocused();

  await mx(page, "change").press("Enter");
  await topic(page, "numbers").press("Space");
  await mx(page, "cancel").press("Enter");
  await expectSet(page, triple);
  await mx(page, "change").press("Enter");
  await setTopics(page, ["geometry", "patterns"]);
  await expectSet(page, first);
  await mx(page, "next-set").press("Enter");
  await expectSet(page, second);
  await mx(page, "next-set").press("Enter");
  await expectSet(page, third);
  await mx(page, "catalogue").press("Enter");
  await expect(mx(page, "entry")).toBeFocused();
  await expect(el(page, "search")).toHaveValue("no W32 catalogue match 54876");
  await expect(page.locator(".library-results li")).toHaveCount(0);
});

for (const locale of ["en", "uk", "ru"] as const) {
  test("W32 keeps illustrated drafts, solutions and position in " + locale, async ({ page }) => {
    await enter(page, locale);
    const copy = libraryWords(locale);
    const evidence = await getEvidence(page);
    await selectCase(page, "M102");
    const art = page.locator(".library-model-original .library-figure");
    const imageName = await art.getAttribute("aria-label");
    expect(imageName).toBeTruthy();
    await answer(page).fill("09");
    await page.locator(".library-help").getByRole("button", { name: copy.hint, exact: true }).press("Enter");
    await expect(el(page, "hint")).toBeVisible();
    await catalogueReturn(page).press("Enter");
    await mx(page, "entry").press("Enter");
    await setTopics(page, ["patterns", "geometry"]);
    await openStep(page, "M001");
    await expect(mx(page, "previous")).toBeDisabled();
    await expect(mx(page, "overview-end")).toHaveCount(0);
    await mx(page, "next").press("Enter");
    await expect(el(page, "question")).toContainText("M007");
    await expect(el(page, "question")).toBeFocused();
    await mx(page, "overview-back").press("Enter");
    await expect(step(page, "M007")).toBeFocused();
    await expectSet(page, first, "M007");
    await openStep(page, "M102");
    await expect(mx(page, "next")).toBeDisabled();
    await expect(mx(page, "overview-end")).toBeVisible();
    expect(await mx(page, "overview-end").evaluate(control => {
      const problem = document.querySelector(".library-case");
      return Boolean(problem && problem.compareDocumentPosition(control) & Node.DOCUMENT_POSITION_FOLLOWING);
    })).toBe(true);
    await mx(page, "overview-end").press("Enter");
    await expect(step(page, "M102")).toBeFocused();
    await openStep(page, "M102");
    await page.locator(".library-model-original summary").press("Enter");
    await expect(art).toBeVisible();
    await expect(art).toHaveAttribute("aria-label", imageName ?? "");
    await expect(answer(page)).toHaveValue("09");
    await expect(el(page, "hint")).toBeVisible();
    await ready(page);
    await page.reload();
    await expect(el(page, "question")).toContainText("M102");
    await expect(answer(page)).toHaveValue("09");
    await mx(page, "catalogue").press("Enter");
    await expect(el(page, "search")).toHaveValue("M102");
    await expect(mx(page, "entry")).toBeFocused();
    await ready(page);
    await page.reload();
    await expect(el(page, "search")).toBeVisible();
    await mx(page, "entry").press("Enter");
    await expectSet(page, first, "M102");
    await expect(mx(page, "resume")).toHaveAccessibleName(/M102/);
    await mx(page, "resume").press("Enter");
    await expect(el(page, "question")).toContainText("M102");
    await expect(el(page, "question")).toBeFocused();
    await page.locator(".library-help").getByRole("button", { name: copy.reveal, exact: true }).press("Enter");
    await expect(solution(page)).toBeVisible();
    await expect(mx(page, "solution-note")).toBeVisible();
    await mx(page, "catalogue").press("Enter");
    await selectCase(page, "M102");
    await expect(solution(page)).toBeVisible();
    await expect(mx(page, "solution-note")).toHaveCount(0);
    expect(await getEvidence(page)).toEqual(evidence);
  });
}

test("W32 keeps the active set and ID while switching among all three languages", async ({ page }) => {
  await enter(page);
  await mx(page, "entry").press("Enter");
  await setTopics(page, ["geometry", "patterns"]);
  await openStep(page, "M102");
  const art = page.locator(".library-model-original .library-figure");
  const prior = await art.getAttribute("aria-label");
  await switchLanguage(page, "en", "uk");
  await expect(el(page, "question")).toContainText("M102");
  await expect(art).not.toHaveAttribute("aria-label", prior ?? "");
  await mx(page, "overview-back").press("Enter");
  await expectSet(page, first, "M102");
  await switchLanguage(page, "uk", "ru");
  await expectSet(page, first, "M102");
  await openStep(page, "M102");
  await switchLanguage(page, "ru", "en");
  await expect(art).toHaveAttribute("aria-label", prior ?? "");
  expect(await saved(page)).toEqual({ topics: ["patterns", "geometry"], ids: first, index: 3, view: "problem" });
});

test("W32 rejects incompatible saved metadata and returns to a safe choice", async ({ page }) => {
  await enter(page);
  await el(page, "search").fill("seed valid profile before recovery");
  await saved(page, { topics: ["patterns", "geometry"], ids: ["M001", "M012", "M084", "M102"], index: 3, view: "problem" });
  await page.reload();
  await expect(mx(page, "chooser")).toBeVisible();
  await expect(mx(page, "recovery")).toBeVisible();
  await expect(el(page, "question")).toHaveCount(0);
  await setTopics(page, ["geometry", "patterns"]);
  await expectSet(page, first);
});

test("W32 retries the same failed replacement without rotating again", async ({ page }) => {
  await enter(page);
  const evidence = await getEvidence(page);
  await mx(page, "entry").press("Enter");
  await setTopics(page, ["patterns", "geometry"]);
  expect((await saved(page))?.ids).toEqual(first);
  await page.evaluate(key => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      const request = put.apply(this, args);
      if (this.name === "state" && args[0]?.slices?.[key]?.ids?.[0] === "M027") {
        IDBObjectStore.prototype.put = put;
        const transaction = this.transaction;
        request.addEventListener("success", () => transaction.abort(), { once: true });
      }
      return request;
    };
  }, mixedKey);
  await mx(page, "next-set").press("Enter");
  await expect(page.locator('[data-save-state="draftFailed"]')).toBeVisible();
  await expectSet(page, second);
  await page.locator("#retry-save").press("Enter");
  expect((await saved(page))?.ids).toEqual(second);
  await page.reload();
  await expectSet(page, second);
  expect(await getEvidence(page)).toEqual(evidence);
});

test.describe("W32 narrow screen and touch", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 660 } });
  for (const locale of ["en", "uk", "ru"] as const) {
    test("keeps the picker, overview and case reachable at 320px 200% in " + locale, async ({ page }) => {
      const controls = async (group: ReturnType<typeof mx>) => {
        for (const control of await group.locator("button,label").all()) {
          const box = await control.boundingBox();
          expect(box?.width).toBeGreaterThanOrEqual(44);
          expect(box?.height).toBeGreaterThanOrEqual(44);
        }
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      };
      await enter(page, locale);
      await page.addStyleTag({ content: "html { font-size: 200% !important }" });
      await mx(page, "entry").tap();
      await controls(mx(page, "chooser"));
      await topic(page, "patterns").locator("..").tap();
      await topic(page, "geometry").locator("..").tap();
      await mx(page, "start").tap();
      await expectSet(page, first);
      await controls(mx(page, "overview"));
      await step(page, "M102").tap();
      await expect(el(page, "question")).toBeFocused();
      await expect(page.locator(".library-case").getByRole("img").first()).toBeVisible();
      await controls(page.locator(".library-case-shell"));
      await mx(page, "overview-back").tap();
      await expect(step(page, "M102")).toBeFocused();
    });
  }
});




