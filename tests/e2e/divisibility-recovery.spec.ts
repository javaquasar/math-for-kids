import { expect, test, type Page } from "@playwright/test";
import { chooseActivity } from "./workbook-controls";

const route = "practice/divisibility/";
const press = (page: Page, id: string) => page.locator(`#${id}`).press("Enter");
const status = (page: Page, state: string) => page.locator(`[data-save-state="${state}"]`);
const ready = (page: Page) => expect(status(page, "ready")).toBeVisible();
const work = (page: Page) => page.locator(".dv-work");
const pending = (page: Page) => page.locator('#save-working[role="status"]');
const loose = (page: Page) => page.locator("#groups-loose");
const add = (page: Page) => page.locator("#groups-add");
const rejected = (page: Page, field: string) => page.locator(`#groups-recovery [data-rejected-field="${field}"]`);

async function english(page: Page) {
  await page.addInitScript(() => localStorage.setItem("math-for-kids.language", "en"));
}

async function openLegacy(page: Page) {
  await english(page);
  await page.goto("revision.txt");
  await page.evaluate(() => new Promise<void>((resolve, reject) => {
    const request = indexedDB.open("math-for-kids", 10);
    request.onerror = () => reject(request.error);
    request.onupgradeneeded = () => {
      const db = request.result;
      db.createObjectStore("state", { keyPath: "id" }).put({
        id: "profile", revision: 1, places: {},
        slices: { "divisibility-v1/2/decide/0": { choices: [0], input: "", phase: "open", hint: false } },
        review: { skills: {}, evidence: {}, cues: {}, cueEvents: {}, events: {}, order: 0, round: null },
      });
      db.createObjectStore("attempts", { keyPath: "eventId" });
      db.createObjectStore("pending", { keyPath: "eventId" });
    };
    request.onsuccess = () => { request.result.close(); resolve(); };
  }));
  await page.goto(route);
  await expect(page.locator('.dv-numeral[aria-label="1 2 0 7"]')).toBeVisible();
  await expect(page.locator('.dv-choices [aria-pressed="true"]')).toHaveText("No");
  await ready(page);
}

async function holdNextWrite(page: Page) {
  await page.evaluate(() => {
    const prefix = "d11-write-";
    for (const key of ["open", "release", "commits", "writes"]) sessionStorage.removeItem(prefix + key);
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      const request = put.apply(this, args);
      if (this.name !== "state" || args[0]?.id !== "profile") return request;
      const writes = Number(sessionStorage.getItem(prefix + "writes") ?? "0") + 1;
      sessionStorage.setItem(prefix + "writes", String(writes));
      const transaction = this.transaction;
      transaction.addEventListener("complete", () => {
        sessionStorage.setItem(prefix + "commits", String(Number(sessionStorage.getItem(prefix + "commits") ?? "0") + 1));
        IDBObjectStore.prototype.put = put;
      }, { once: true });
      if (writes !== 1) return request;
      const store = transaction.objectStore("state");
      window.addEventListener("pagehide", () => {
        if (sessionStorage.getItem(prefix + "open") === "yes" && !sessionStorage.getItem(prefix + "release")) {
          transaction.abort();
        }
      }, { once: true });
      function keepOpen() {
        const command = sessionStorage.getItem(prefix + "release");
        if (command === "abort") transaction.abort();
        else if (command !== "commit") store.get("profile").addEventListener("success", keepOpen, { once: true });
      }
      request.addEventListener("success", () => {
        sessionStorage.setItem(prefix + "open", "yes");
        keepOpen();
      }, { once: true });
      return request;
    };
  });
}

const waitForHold = (page: Page) => page.waitForFunction(() => sessionStorage.getItem("d11-write-open") === "yes");
const release = (page: Page, command: "commit" | "abort") =>
  page.evaluate(value => sessionStorage.setItem("d11-write-release", value), command);
const writeCounts = (page: Page) => page.evaluate(() => ({
  writes: Number(sessionStorage.getItem("d11-write-writes") ?? "0"),
  commits: Number(sessionStorage.getItem("d11-write-commits") ?? "0"),
}));
const checkLegacy = (page: Page) => page.getByRole("button", { name: "Check", exact: true }).press("Enter");
const tryAgain = (page: Page) => page.getByRole("button", { name: "Try again", exact: true }).press("Enter");

test("D11 confirms and reloads the legacy checked answer in 20 runs including held writes", async ({ page }) => {
  test.setTimeout(60_000);
  await openLegacy(page);
  for (let run = 0; run < 20; run++) {
    if (run > 0) {
      await tryAgain(page);
      await page.getByRole("button", { name: "No", exact: true }).press("Space");
      await ready(page);
    }
    if (run % 2 === 0) await holdNextWrite(page);
    await checkLegacy(page);
    await expect(work(page)).toContainText("1207");
    if (run % 2 === 0) {
      try {
        await waitForHold(page);
        await expect(status(page, "saving")).toBeVisible();
        await expect(pending(page)).toContainText(/\bsaving\b/i);
        expect(await writeCounts(page)).toEqual({ writes: 1, commits: 0 });
      } finally {
        await release(page, "commit");
      }
    }
    await ready(page);
    await expect(pending(page)).toHaveText("");
    if (run % 2 === 0) expect(await writeCounts(page)).toEqual({ writes: 1, commits: 1 });
    await page.reload();
    await expect(work(page)).toContainText("1207");
    await ready(page);
  }
});

test("D11 interrupted reload keeps the last confirmed draft instead of the pending result", async ({ page }) => {
  await openLegacy(page);
  await holdNextWrite(page);
  await checkLegacy(page);
  await waitForHold(page);
  await expect(work(page)).toContainText("1207");
  await expect(pending(page)).toContainText(/\bsaving\b/i);
  expect(await writeCounts(page)).toEqual({ writes: 1, commits: 0 });
  await page.reload();
  await ready(page);
  await expect(work(page)).toBeHidden();
  await expect(page.locator('.dv-choices [aria-pressed="true"]')).toHaveText("No");
  await checkLegacy(page);
  await ready(page);
  await expect(work(page)).toContainText("1207");
});

test("D11 a failed draft write keeps its answer and retry commits it once", async ({ page }) => {
  await openLegacy(page);
  await holdNextWrite(page);
  await checkLegacy(page);
  await waitForHold(page);
  try {
    await expect(pending(page)).toContainText(/\bsaving\b/i);
    expect(await writeCounts(page)).toEqual({ writes: 1, commits: 0 });
    await release(page, "abort");
    await expect(status(page, "draftFailed")).toBeVisible();
    await expect(pending(page)).toHaveText("");
    await expect(work(page)).toContainText("1207");
    expect(await writeCounts(page)).toEqual({ writes: 1, commits: 0 });
  } finally {
    await release(page, "abort");
  }
  await press(page, "retry-save");
  await ready(page);
  expect(await writeCounts(page)).toEqual({ writes: 2, commits: 1 });
  await page.reload();
  await ready(page);
  await expect(work(page)).toContainText("1207");
});

for (const variant of ["reapply", "discard", "same field", "changed round", "revalidate", "retry a manual correction", "switch languages"] as const) {
  test(`D11 isolates a D7 stale edit when the learner must ${variant}`, async ({ page: a, context }) => {
    await english(a);
    await a.goto(route);
    await chooseActivity(a, "groups");
    await ready(a);
    await expect(a.locator(".gp-task")).toHaveAttribute("data-total", "50");
    await expect(a.locator(".gp-task")).toHaveAttribute("data-size", "6");
    const b = await context.newPage();
    await b.goto(a.url());
    await ready(b);
    await expect(loose(b)).toHaveValue("");
    const conflict = variant === "same field";
    const newRound = variant === "changed round";
    const field = conflict ? "loose" : "add";
    if (newRound) await press(a, "groups-new");
    else await loose(a).fill("2");
    await ready(a);
    // Both pages were loaded before A's write. The background B view must
    // still show its original values when submitting the competing edit.
    await expect(loose(b)).toHaveValue("");
    await expect(add(b)).toHaveValue("");
    await (conflict ? loose(b) : add(b)).fill(conflict ? "3" : "4");
    const panel = rejected(b, field);
    await expect(panel).toBeVisible();
    await expect(panel.locator("[data-rejected-value]")).toHaveText(conflict ? "3" : "4");
    await expect(loose(b)).toHaveValue(newRound ? "" : "2");
    await expect(add(b)).toHaveValue("");
    const reapply = panel.locator(`[data-reapply-field="${field}"]`);
    if (conflict || newRound) {
      await expect(reapply).toHaveCount(0);
      await expect(b.locator("#groups-recovery-title")).toBeFocused();
      // Continuing to type must not extend another tab's answer or fill a new task.
      await b.keyboard.press("2");
      await expect(loose(b)).toHaveValue(newRound ? "" : "2");
      await expect(add(b)).toHaveValue("");
    }
    if (variant === "reapply") {
      await reapply.press("Enter");
    } else if (variant === "switch languages") {
      await b.getByRole("button", { name: "Change language, English", exact: true }).press("Enter");
      const picker = b.getByRole("dialog");
      await picker.getByRole("radio", { name: "Українська", exact: true }).press("Space");
      await picker.getByRole("button", { name: "Apply", exact: true }).press("Enter");
      await expect(b.locator("html")).toHaveAttribute("lang", "uk");
      await expect(panel).toBeVisible();
      await expect(reapply).toHaveCount(0);
      await panel.locator('[data-discard-field="add"]').press("Enter");
    } else if (variant === "retry a manual correction") {
      await holdNextWrite(b);
      await add(b).fill("8");
      const confirmed = panel.locator("[data-accepted-value]");
      try {
        await waitForHold(b);
        await expect(status(b, "saving")).toBeVisible();
        await expect(confirmed.filter({ hasText: "8" })).toHaveCount(0);
      } finally {
        await release(b, "abort");
      }
      await expect(status(b, "draftFailed")).toBeVisible();
      await expect(confirmed.filter({ hasText: "8" })).toHaveCount(0);
      await press(b, "retry-save");
      await ready(b);
      await expect(confirmed).toHaveText("8");
      await expect(reapply).toHaveCount(0);
      await panel.locator('[data-discard-field="add"]').press("Enter");
    } else if (variant === "revalidate") {
      await add(a).fill("8");
      await ready(a);
      await expect(add(b)).toHaveValue("");
      await reapply.press("Enter");
      await expect(add(b)).toHaveValue("8");
      await expect(panel.locator("[data-accepted-value]")).toHaveText("8");
      await expect(reapply).toHaveCount(0);
      await panel.locator('[data-discard-field="add"]').press("Enter");
    } else {
      await panel.locator(`[data-discard-field="${field}"]`).press("Enter");
    }
    await expect(panel).toBeHidden();
    if (variant === "reapply") await ready(b);
    await b.reload();
    await expect(loose(b)).toHaveValue(newRound ? "" : "2");
    await expect(add(b)).toHaveValue(variant === "reapply" ? "4" : variant === "revalidate" || variant === "retry a manual correction" ? "8" : "");
    await expect(b.locator("#groups-recovery")).toBeHidden();
  });
}

test("D11 keyboard retry and story correction return to the answer controls", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await openLegacy(page);
  await page.addStyleTag({ content: "html { font-size: 200% !important }" });
  await page.getByRole("button", { name: "Show the solution", exact: true }).press("Enter");
  await tryAgain(page);
  await expect(page.locator("#dv-question")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator(".dv-choices button").first()).toBeFocused();
  await chooseActivity(page, "stories");
  await press(page, "stories-next");
  for (const size of [4, 6]) await page.locator(`.st-option[data-size="${size}"]`).press("Space");
  await press(page, "stories-add");
  await page.locator("#stories-change").fill("10");
  await page.locator("#stories-total").fill("60");
  await press(page, "stories-check");
  const warning = page.locator(".st-retry");
  await expect(warning).toBeFocused();
  await press(page, "stories-edit");
  const group = page.locator("#story-direction");
  await expect(group).toBeFocused();
  await expect(group).toHaveAccessibleDescription(await warning.innerText());
  await page.keyboard.press("Tab");
  await expect(page.locator("#stories-add")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator("#stories-remove")).toBeFocused();
  await page.keyboard.press("Space");
  await expect(page.locator("#stories-remove")).toHaveAttribute("aria-pressed", "true");
});

for (const origin of ["practice/", "learn/digits/adding-digits/"]) {
  test(`D11 returns keyboard focus to the trainer link in ${origin}`, async ({ page }) => {
    await english(page);
    await page.goto(origin);
    const link = page.locator("#divisibility-link");
    await link.press("Enter");
    await expect(page).toHaveURL(/\/practice\/divisibility\/$/);
    await expect(page.getByRole("heading", { name: "Divisibility tests", level: 1 })).toBeFocused();
    await press(page, "back");
    await expect(page).toHaveURL(new RegExp(origin + "$"));
    await expect(link).toBeFocused();
  });
}

test("D11 packaged direct entry confirms a D10 follow-up and restores the original response", async ({ page }) => {
  await english(page);
  await page.goto(route);
  await expect(page).toHaveURL(/\/math-for-kids\/practice\/divisibility\/$/);
  await chooseActivity(page, "mixed");
  await page.locator('.mx-option[data-divisor="2"]').press("Space");
  await press(page, "mixed-explain");
  await page.locator('.mx-rule[data-rule="12"]').press("Space");
  await press(page, "mixed-check");
  await press(page, "followup-start");
  await expect(page.locator(".fu-task")).toBeVisible();
  await ready(page);
  await page.reload();
  await expect(page.locator(".fu-task")).toBeVisible();
  await press(page, "followup-back");
  await expect(page.locator("#mixed-heading")).toBeFocused();
  await expect(page.locator(".mx-task")).toHaveAttribute("data-number", "4314");
  await expect(page.locator('.mx-rule[data-rule="12"]')).toHaveAttribute("aria-pressed", "true");
});
