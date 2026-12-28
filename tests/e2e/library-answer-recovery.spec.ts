import { existsSync } from "node:fs";
import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import type { Profile } from "../../src/storage/learner";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, switchLanguage, type Locale } from "./workshop-controls";

const route = "practice/library/";
const questionHeading = "#library-question";
const answer = (page: Page) => page.locator("#library-answer");
const panel = (page: Page) => page.locator("#library-answer-recovery");
const saved = (page: Page) => panel(page).locator("[data-confirmed-answer]");
const rejected = (page: Page) => panel(page).locator("[data-rejected-answer]");
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const saveState = (page: Page, state: string) => page.locator('[data-save-state="' + state + '"]');
const en = {
  reapply: "Use my unsaved answer", keep: "Keep the saved answer", enter: "Type a new answer",
};
const wording = {
  en: { saved: "Saved answer", rejected: "Your unsaved answer", keep: en.keep, enter: en.enter },
  uk: { saved: "Збережена відповідь", rejected: "Твоя незбережена відповідь", keep: "Залишити збережену відповідь", enter: "Ввести нову відповідь" },
  ru: { saved: "Сохранённый ответ", rejected: "Твой несохранённый ответ", keep: "Оставить сохранённый ответ", enter: "Ввести новый ответ" },
} as const;

// Wait for both the restored learner session and the loaded library case.
function waitForLibraryCase(page: Page) {
  return saveState(page, "ready").locator(questionHeading).waitFor();
}

async function openPair(a: Page, context: BrowserContext, locale: Locale, id = "M045") {
  await startLocale(a, locale);
  await a.goto(route);
  await saveState(a, "ready").locator("#library-search").fill(id);
  await a.locator("#library-item-" + id).press("Enter");
  await expect(a.locator(questionHeading)).toHaveText(libraryWords(locale).problem + " " + id);
  await ready(a);
  const b = await context.newPage();
  await b.goto(route);
  await waitForLibraryCase(b);
  await expect(b.locator(questionHeading)).toHaveText(libraryWords(locale).problem + " " + id);
  return b;
}

function durable(page: Page) {
  return page.evaluate(() => new Promise<{
    profile: Profile; pending: { eventId: string }[]; attempts: { eventId: string }[];
  }>((resolve, reject) => {
    const open = indexedDB.open("math-for-kids");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const connection = open.result;
      const tx = connection.transaction(["state", "attempts", "pending"]);
      const profile = tx.objectStore("state").get("profile");
      const attempts = tx.objectStore("attempts").getAll();
      const pending = tx.objectStore("pending").getAll();
      tx.oncomplete = () => {
        connection.close();
        resolve({ profile: profile.result, attempts: attempts.result, pending: pending.result });
      };
      tx.onabort = () => { connection.close(); reject(tx.error); };
    };
  }));
}

async function abortNextWrite(page: Page, table: "state" | "attempts") {
  await page.evaluate(table => {
    const prototype = IDBObjectStore.prototype;
    const method = table === "state" ? "put" : "add";
    const original = prototype[method];
    prototype[method] = function (...args) {
      const request = original.apply(this, args);
      if (this.name === table) {
        prototype[method] = original;
        const transaction = this.transaction;
        request.addEventListener("success", () => transaction.abort(), { once: true });
      }
      return request;
    };
  }, table);
}

async function holdConflictRead(page: Page) {
  await page.evaluate(() => {
    const prototype = IDBObjectStore.prototype;
    const get = prototype.get;
    prototype.get = function (...args) {
      const request = get.apply(this, args);
      if (this.name !== "state" || this.transaction.mode !== "readonly") return request;
      prototype.get = get;
      const store = this.transaction.objectStore("state");
      function keepReading() {
        if (sessionStorage.getItem("w35-release-conflict-read") === "yes") return;
        store.get("profile").addEventListener("success", keepReading, { once: true });
      }
      request.addEventListener("success", () => {
        sessionStorage.setItem("w35-hold-conflict-read", "yes");
        keepReading();
      }, { once: true });
      return request;
    };
  });
}

async function saveHint(page: Page, level: 1 | 2 | 3 = 2) {
  await button(page, libraryWords("en").hintLevels[level]).press("Enter");
  await expect(page.locator("#library-hint-step")).toBeVisible();
  await ready(page);
}

test.use({ reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The authorised W15 package is optional and its source file is absent.");

for (const locale of ["en", "uk", "ru"] as const) {
  test("W35 distinguishes the competing M045 numbers in " + locale, async ({ page: a, context }) => {
    const b = await openPair(a, context, locale);
    const before = await getEvidence(a);
    await answer(a).fill("17");
    await ready(a);
    const confirmed = await durable(a);
    await expect(answer(b)).toHaveValue("");
    await answer(b).fill("28");

    await expect(saveState(b, "stale")).toBeVisible();
    await expect(answer(b)).toHaveValue("17");
    await expect(saved(b)).toHaveText("17");
    await expect(rejected(b)).toHaveText("28");
    await expect(panel(b)).toContainText(wording[locale].saved);
    await expect(panel(b)).toContainText(wording[locale].rejected);
    await expect(panel(b).getByRole("button")).toHaveCount(2);
    await expect(b.locator("#library-answer-recovery-title")).toBeFocused();
    expect(await durable(a)).toEqual(confirmed);

    await button(b, wording[locale].enter).press("Enter");
    await expect(answer(b)).toBeFocused();
    expect(await answer(b).evaluate(input => {
      if (!(input instanceof HTMLInputElement)) throw new Error("Missing answer field");
      return [input.selectionStart, input.selectionEnd];
    })).toEqual([0, 2]);
    expect(await durable(a)).toEqual(confirmed);
    if (locale === "en") {
      await b.keyboard.type("28");
      await ready(b);
    } else {
      await button(b, wording[locale].keep).press("Enter");
    }
    await expect(panel(b)).toHaveCount(0);
    await b.reload();
    await waitForLibraryCase(b);
    await expect(answer(b)).toHaveValue(locale === "en" ? "28" : "17");
    await expect(panel(b)).toHaveCount(0);
    expect(await getEvidence(b)).toEqual(before);
  });
}

test("W35 a rejected answer stays in its edition and disappears on reload", async ({ page: a, context }) => {
  const b = await openPair(a, context, "en");
  await answer(a).fill("17");
  await ready(a);
  await answer(b).fill("28");
  await expect(rejected(b)).toHaveText("28");

  await switchLanguage(b, "en", "uk");
  await expect(answer(b)).toHaveValue("17");
  await expect(panel(b)).toHaveCount(0);
  await switchLanguage(b, "uk", "en");
  await expect(rejected(b)).toHaveText("28");
  await b.reload();
  await waitForLibraryCase(b);
  await expect(answer(b)).toHaveValue("17");
  await expect(panel(b)).toHaveCount(0);
});

test("W35 reapplies just the answer and drops a queued library check", async ({ page: a, context }) => {
  const b = await openPair(a, context, "en");
  const before = await getEvidence(a);
  await saveHint(a);
  const hint = await a.locator("#library-hint-step").innerText();

  // Enter and submit in one browser task so the check queues behind the conflicting draft write.
  await answer(b).evaluate(field => {
    if (!(field instanceof HTMLInputElement)) throw new Error("Missing answer field");
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(field, "2");
    field.dispatchEvent(new Event("input", { bubbles: true }));
    field.form?.requestSubmit();
  });
  await expect(rejected(b)).toHaveText("2");
  await expect(saved(b)).toHaveText("Empty");
  await expect(answer(b)).toHaveValue("");
  await expect(b.locator("#library-hint-step")).toHaveText(hint);
  await button(b, en.reapply).press("Enter");
  await ready(b);
  await expect(panel(b)).toHaveCount(0);
  await expect(b.locator("#library-solution-heading")).toHaveCount(0);
  const after = await durable(b);
  expect(after.profile.slices["library-v1/case/M045"]).toMatchObject({ value: "2", hintLevel: 2, phase: "editing" });
  await b.reload();
  await waitForLibraryCase(b);
  await expect(answer(b)).toHaveValue("2");
  await expect(b.locator("#library-hint-step")).toHaveText(hint);
  expect(await getEvidence(b)).toEqual(before);
});

test("W35 retains keystrokes entered while reading the newer tab's confirmed work", async ({ page: a, context }) => {
  const b = await openPair(a, context, "en");
  await saveHint(a);
  await holdConflictRead(b);
  try {
    await answer(b).fill("2");
    await b.waitForFunction(() => sessionStorage.getItem("w35-hold-conflict-read") === "yes");
    await expect(saveState(b, "saving")).toBeVisible();
    await b.keyboard.type("8");
    await expect(answer(b)).toHaveValue("28");
  } finally {
    await b.evaluate(() => sessionStorage.setItem("w35-release-conflict-read", "yes"));
  }

  await expect(saveState(b, "stale")).toBeVisible();
  await expect(saved(b)).toHaveText("Empty");
  await expect(rejected(b)).toHaveText("28");
  await expect(answer(b)).toHaveValue("");
  await saveHint(b, 3);
  const recent = await durable(b);
  expect(recent.profile.slices["library-v1/case/M045"]).toMatchObject({ value: null, hintLevel: 3, phase: "editing" });
  await expect(rejected(b)).toHaveText("28");
  await button(b, en.reapply).press("Enter");
  await expect(panel(b)).toHaveCount(0);
  await ready(b);
  const reapplied = await durable(b);
  expect(reapplied.profile.slices["library-v1/case/M045"]).toMatchObject({ value: "28", hintLevel: 3, phase: "editing" });
  expect(reapplied.attempts).toEqual([]);
});

test("W35 rereads the latest answer before reapply and distinguishes zero from empty", async ({ page: a, context }) => {
  const b = await openPair(a, context, "en");
  await saveHint(a);
  await answer(b).fill("28");
  await expect(button(b, en.reapply)).toBeVisible();
  await answer(a).fill("0");
  await ready(a);
  const confirmed = await durable(a);

  await button(b, en.reapply).press("Enter");
  await expect(saved(b)).toHaveText("0");
  await expect(rejected(b)).toHaveText("28");
  await expect(answer(b)).toHaveValue("0");
  await expect(button(b, en.reapply)).toHaveCount(0);
  expect(await durable(a)).toEqual(confirmed);
});

test("W35 retries a failed reapply on the same numeric field of M081", async ({ page: a, context }) => {
  const b = await openPair(a, context, "en", "M081");
  const before = await getEvidence(a);
  await saveHint(a);
  await answer(b).fill("170");
  await expect(rejected(b)).toHaveText("170");
  const confirmed = await durable(a);

  await abortNextWrite(b, "state");
  await button(b, en.reapply).press("Enter");
  await expect(saveState(b, "draftFailed")).toBeVisible();
  await expect(saved(b)).toHaveText("Empty");
  await expect(rejected(b)).toHaveText("170");
  expect(await durable(a)).toEqual(confirmed);
  await b.locator("#retry-save").press("Enter");
  await ready(b);
  await expect(panel(b)).toHaveCount(0);
  const after = await durable(b);
  expect(after.profile.revision).toBe(confirmed.profile.revision + 1);
  expect(after.profile.slices["library-v1/case/M081"]).toMatchObject({ value: "170", hintLevel: 2, phase: "editing" });
  await b.reload();
  await waitForLibraryCase(b);
  await expect(answer(b)).toHaveValue("170");
  await expect(b.locator("#library-solution-heading")).toHaveCount(0);
  expect(await getEvidence(b)).toEqual(before);
});

test("W35 waits for a pending assessed check and the original receipt is committed once", async ({ page: a, context }) => {
  const b = await openPair(a, context, "en");
  await a.goto("review/C05/");
  await a.getByRole("textbox", { name: "Oranges left", exact: true }).fill("3");
  await ready(a);
  await abortNextWrite(a, "attempts");
  await button(a, "Check").press("Enter");
  await expect(saveState(a, "pending")).toBeVisible();
  const waiting = await durable(a);
  expect(waiting.pending).toHaveLength(1);
  expect(waiting.attempts).toEqual([]);

  await answer(b).fill("28");
  await expect(saveState(b, "pending")).toBeVisible();
  await expect(rejected(b)).toHaveText("28");
  await expect(saved(b)).toHaveText("Empty");
  expect(await durable(a)).toEqual(waiting);

  await b.locator("#retry-save").press("Enter");
  await ready(b);
  await expect(button(b, en.reapply)).toBeVisible();
  await button(b, en.reapply).press("Enter");
  await expect(panel(b)).toHaveCount(0);
  await ready(b);
  const after = await durable(b);
  expect(after.pending).toEqual([]);
  expect(after.attempts.map(item => item.eventId)).toEqual(waiting.pending.map(item => item.eventId));
  expect(after.profile.slices["library-v1/case/M045"]).toMatchObject({ value: "28", phase: "editing" });
});

test("W35 keeps the existing competing-tab behavior on the Boolean case", async ({ page: a, context }) => {
  const b = await openPair(a, context, "en", "M005");
  const radio = (page: Page, name: string) => page.getByRole("radio", { name, exact: true });
  await radio(a, "Yes").check();
  await ready(a);
  await expect(radio(b, "Yes")).not.toBeChecked();
  await radio(b, "No").press("Space");
  await expect(saveState(b, "stale")).toBeVisible();
  await expect(radio(b, "Yes")).toBeChecked();
  await expect(panel(b)).toHaveCount(0);
});
