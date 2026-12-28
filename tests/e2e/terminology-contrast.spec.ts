import { expect, test, type Page } from "@playwright/test";
import { startLocale } from "./puzzle-controls";
import { studySnapshot } from "./workbook-study";
import { getEvidence, ready, switchLanguage } from "./workshop-controls";
import type { Profile } from "../../src/storage/learner";

const path = "practice/terminology/";
const key = "terminology-v1/en";
const part = (page: Page, id: string) => page.locator("#terminology-" + id);
const value = (page: Page, slot: string) => part(page, "equation").locator('[data-slot="' + slot + '"]');

const questions = [
  ["name", "first", 4, 13, 17], ["number", "second", 7, 11, 18],
  ["name", "result", 3, 15, 18], ["number", "first", 6, 12, 18],
  ["name", "second", 8, 11, 19], ["number", "result", 5, 16, 21],
] as const;
const legacy = {
  scope: "addition", choosing: false,
  run: {
    round: {
      scope: "addition", sequence: 0,
      questions: questions.map(([mode, slot, first, second, result], index) => ({
        family: "addition", id: "addition-" + index, mode, slot,
        equation: [
          { kind: "number", slot: "first", value: first }, { kind: "symbol", text: "+" },
          { kind: "number", slot: "second", value: second }, { kind: "symbol", text: "=" },
          { kind: "number", slot: "result", value: result },
        ],
      })),
    },
    index: 2, complete: false, entry: { answer: "su", result: null, clue: true },
  },
};

async function readProfile(page: Page) {
  const [profiles] = await studySnapshot(page);
  return (profiles as Profile[])[0];
}

async function seed(page: Page) {
  await page.evaluate(({ state, sliceId }) => new Promise<void>((complete, fail) => {
    const open = indexedDB.open("math-for-kids");
    open.onerror = () => fail(open.error);
    open.onsuccess = () => {
      const connection = open.result;
      const tx = connection.transaction("state", "readwrite");
      const store = tx.objectStore("state");
      const request = store.get("profile");
      request.onsuccess = () => {
        const profile = request.result as Profile | undefined;
        if (!profile) { tx.abort(); return; }
        store.put({ ...profile, revision: profile.revision + 1, slices: { ...profile.slices, [sliceId]: state } });
      };
      tx.oncomplete = () => { connection.close(); complete(); };
      tx.onabort = () => { connection.close(); fail(tx.error ?? new Error("Cannot seed a valid profile")); };
    };
  }), { state: legacy, sliceId: key });
}

test("W39 preserves a complete saved W38 equation round and only generates v2 on Start", async ({ page }) => {
  await startLocale(page, "en");
  await page.goto(path);
  await part(page, "scope").selectOption("addition");
  await ready(page);
  await expect.poll(async () => (await readProfile(page))?.slices[key]).toMatchObject({ scope: "addition" });
  const evidence = await getEvidence(page);
  await seed(page);
  await page.reload();
  await expect(part(page, "progress")).toHaveText(/3 of 6/u);
  await expect(value(page, "first")).toHaveText("3");
  await expect(value(page, "second")).toHaveText("15");
  await expect(part(page, "answer")).toHaveValue("su");
  await expect(part(page, "clue")).toHaveAttribute("aria-expanded", "true");
  await expect(part(page, "clue-text")).toContainText("everything in the two groups together");
  await switchLanguage(page, "en", "uk");
  await expect(part(page, "scope")).toBeVisible();
  await expect(part(page, "answer")).toHaveCount(0);
  await switchLanguage(page, "uk", "en");
  await expect(part(page, "answer")).toHaveValue("su");
  expect((await readProfile(page)).slices[key]).toEqual(legacy);
  await part(page, "change").press("Enter");
  await part(page, "resume").press("Enter");
  await expect(part(page, "answer")).toHaveValue("su");
  expect((await readProfile(page)).slices[key]).toEqual(legacy);
  await part(page, "change").press("Enter");
  await part(page, "start").press("Enter");
  await expect(part(page, "answer")).toHaveValue("");
  await expect(part(page, "clue")).toHaveAttribute("aria-expanded", "false");
  await expect.poll(async () => (await readProfile(page)).slices[key]).toMatchObject({
    run: { index: 0, round: { questions: expect.arrayContaining([expect.objectContaining({ id: "terminology-v2/addition-6" })]) } },
  });
  expect(await getEvidence(page)).toEqual(evidence);
});

test("W39 the visible numeral 13 occupies both addend roles without changing the learner record", async ({ page }) => {
  await startLocale(page, "en");
  await page.goto(path);
  const evidence = await getEvidence(page);
  await part(page, "scope").selectOption("addition");
  await part(page, "start").press("Enter");
  await expect(value(page, "first")).toContainText("13");
  await expect(value(page, "first")).toHaveAttribute("data-highlighted", "true");
  await expect(value(page, "second")).toHaveText("4");
  await part(page, "answer").fill("first addend");
  await part(page, "check").press("Enter");
  await expect(part(page, "feedback")).toHaveAttribute("data-result", "correct");
  await part(page, "next").press("Enter");
  for (let i = 0; i < 3; i++) {
    await part(page, "reveal").press("Enter");
    await part(page, "next").press("Enter");
  }
  await expect(value(page, "first")).toHaveText("4");
  await expect(value(page, "second")).toContainText("13");
  await expect(value(page, "second")).toHaveAttribute("data-highlighted", "true");
  await part(page, "answer").fill("first addend");
  await part(page, "check").press("Enter");
  await expect(part(page, "feedback")).toHaveAttribute("data-result", "retry");
  await part(page, "answer").fill("second addend");
  await part(page, "check").press("Enter");
  await expect(part(page, "feedback")).toHaveAttribute("data-result", "correct");
  expect(await getEvidence(page)).toEqual(evidence);
});
