import { expect, test, type Page } from "./english-fixture";
import { heading } from "./c04-fixture";

const skillId = "exact-division.explain-zero";
const clock = { day: "2026-05-01", instant: "2026-05-01T12:00:00.000Z", zone: "UTC" };
const item = {
  cardId: "C07", revision: 1, checkId: "C07-check", caseId: "B", equivalenceId: "C07-B",
  skillId, scope: "mathematics", locale: "en", topic: "arrays", available: true, order: 701,
};
const eventId = "legacy-c07-b-miss";
const attempt = {
  eventId, cardId: item.cardId, revision: item.revision, checkId: item.checkId,
  caseId: item.caseId, equivalenceId: item.equivalenceId, skillId, scope: item.scope,
  locale: item.locale, method: "choice", outcome: "miss", helped: false, exposed: false,
};
const input = { eventId, case: item, clock, outcome: "miss", policyVersion: 1 };
const skill = {
  attempts: 1, independent: 0, due: null, dueReason: null, lastEventId: eventId, lastOutcome: "miss",
  retry: { day: clock.day, roundId: null, eventId, gap: [], outsideRound: true },
};
const decision = {
  submission: input, outcome: "miss", change: "miss", skill,
  context: { order: 1, skillOrder: 1, policyVersion: 1, fresh: true, eligibility: "new",
    previousDue: null, previousMissId: null, helped: false, exposed: false },
};
const receipt = { eventId, attempt, input, clock, position: "practice/1", decision };
const oldClue = "Do the extra tiles make another complete row?";
const yes = "Yes, every tile belongs to a full row.";
const no = "No, at least one tile is left outside the full rows.";

async function seed(page: Page, caseId: "C" | "D" | "F", index: number) {
  await page.goto("revision.txt");
  const openedHint = caseId === "F";
  const run = {
    index, revision: 1, identity: `C07-${caseId}`, check: "C07-check", phase: "prompt",
    draft: { text: "", choice: "yes", first: "", second: "" }, attempts: [attempt], marks: [],
    helped: openedHint, hinted: openedHint, exposed: false, replay: false, clueOpen: openedHint,
    ...(openedHint ? { clue: oldClue } : {}),
  };
  const profile = {
    id: "profile", revision: 2, last: eventId, places: { en: { path: "/review/C07" } },
    slices: { practice: { current: { C07: run }, drafts: { [`en/C07/${index}`]: run } } },
    review: { skills: { [skillId]: skill }, events: { [eventId]: decision }, order: 1, round: null,
      evidence: { [JSON.stringify([skillId, "C07-B"])]: {
        studied: false, helped: false, exposed: false, assessed: true, missed: true, revision: 1,
        checkId: "C07-check", instant: clock.instant,
      } }, cues: {}, cueEvents: {} },
  };
  await page.evaluate(({ profile, receipt }) => new Promise<void>((resolve, reject) => {
    localStorage.setItem("math-for-kids.language", "en");
    const open = indexedDB.open("math-for-kids", 10);
    open.onupgradeneeded = () => {
      const db = open.result;
      db.createObjectStore("state", { keyPath: "id" }).put(profile);
      db.createObjectStore("attempts", { keyPath: "eventId" }).put(receipt);
      db.createObjectStore("pending", { keyPath: "eventId" });
    };
    open.onerror = () => reject(open.error);
    open.onsuccess = () => { open.result.close(); resolve(); };
  }), { profile, receipt });
  await page.clock.setFixedTime(new Date(clock.instant));
  await page.goto("review/C07/");
}

function savedReceipts(page: Page) {
  return page.evaluate(() => new Promise<(typeof receipt)[]>((resolve, reject) => {
    const open = indexedDB.open("math-for-kids");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const read = db.transaction("attempts").objectStore("attempts").getAll();
      read.onsuccess = () => { db.close(); resolve(read.result); };
      read.onerror = () => { db.close(); reject(read.error); };
    };
  }));
}

const prompt = (page: Page, width: number) => heading(page, `Do all the tiles fit into full rows of ${width}?`);
const choice = (page: Page, label: string) => page.getByRole("radio", { name: label, exact: true });
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

test("upgrades C07 by stable decision IDs, preserving the old route and receipts", async ({ page, browser, baseURL }) => {
  await test.step("continue the old C to D to E sequence once each", async () => {
    await seed(page, "C", 2);
    await expect(prompt(page, 5)).toBeVisible();
    await expect(choice(page, yes)).toBeChecked();
    for (const [label, nextWidth] of [[yes, 4], [no, 6]] as const) {
      await choice(page, label).check();
      await button(page, "Check").press("Enter");
      await expect(heading(page, "You got it!")).toBeVisible();
      await button(page, "Try another").press("Enter");
      await expect(prompt(page, nextWidth)).toBeVisible();
    }
    const saved = await savedReceipts(page);
    expect(saved.find(row => row.eventId === eventId)).toEqual(receipt);
    expect(saved.filter(row => row.eventId !== eventId).map(row => row.attempt.caseId).sort()).toEqual(["C", "D"]);
  });

  for (const legacy of [{ caseId: "D", index: 3, width: 4 }, { caseId: "F", index: 5, width: 3 }] as const) {
    await test.step(`restore legacy ${legacy.caseId}`, async () => {
      const isolated = await browser.newPage({ baseURL, timezoneId: "UTC" });
      try {
        await seed(isolated, legacy.caseId, legacy.index);
        await expect(prompt(isolated, legacy.width)).toBeVisible();
        await expect(choice(isolated, yes)).toBeChecked();
        if (legacy.caseId === "D") {
          await expect(isolated.getByRole("radio").first()).toHaveAccessibleName(no);
          await button(isolated, "Check").press("Enter");
          await expect(heading(isolated, "Not quite yet")).toBeVisible();
          await button(isolated, "Try again").press("Enter");
          await expect(choice(isolated, yes)).not.toBeChecked();
          await choice(isolated, no).check();
          await button(isolated, "Check").press("Enter");
          await expect(heading(isolated, "You corrected it!")).toBeVisible();
        } else {
          await expect(isolated.getByText(oldClue, { exact: true })).toHaveCount(0);
          await choice(isolated, no).check();
          await button(isolated, "Check").press("Enter");
          await expect(heading(isolated, "You got it with help!")).toBeVisible();
        }
        expect((await savedReceipts(isolated)).find(row => row.eventId === eventId)).toEqual(receipt);
      } finally {
        await isolated.close();
      }
    });
  }
});

for (const [id, index, width, answer, next] of [
  ["C", 2, 5, "Так, усі плитки в повних рядах.", 4],
  ["D", 3, 4, "Ні, поза повними рядами залишається хоча б одна плитка.", 6],
] as const) {
  test(`switching an old English ${id} draft to Ukrainian keeps the route and isolates the choice`, async ({ browser, baseURL }) => {
    const isolated = await browser.newPage({ baseURL, timezoneId: "UTC" });
    try {
      await seed(isolated, id, index);
      await expect(prompt(isolated, width)).toBeVisible();
      await expect(choice(isolated, yes)).toBeChecked();
      await button(isolated, "Change language, English").press("Enter");
      const dialog = isolated.getByRole("dialog");
      await dialog.getByRole("radio", { name: "Українська", exact: true }).press("Space");
      await dialog.getByRole("button", { name: "Apply", exact: true }).press("Enter");
      await expect(isolated.locator("html")).toHaveAttribute("lang", "uk");
      await expect(isolated.locator('[data-save-state="ready"]')).toBeAttached();
      await isolated.reload();
      await expect(heading(isolated, `Чи можна розкласти всі плитки в повні ряди по ${width}?`)).toBeVisible();
      const radios = isolated.getByRole("main").getByRole("radio");
      await expect(radios).toHaveCount(2);
      await expect(isolated.getByRole("main").getByRole("radio", { checked: true })).toHaveCount(0);
      await expect(choice(isolated, yes)).toHaveCount(0);
      await expect(choice(isolated, no)).toHaveCount(0);
      await choice(isolated, answer).check();
      await button(isolated, "Перевірити").press("Enter");
      await expect(heading(isolated, "Правильно!")).toBeVisible();
      await button(isolated, "Інший приклад").press("Enter");
      await expect(heading(isolated, `Чи можна розкласти всі плитки в повні ряди по ${next}?`)).toBeVisible();
      expect((await savedReceipts(isolated)).find(row => row.eventId === eventId)).toEqual(receipt);
    } finally {
      await isolated.close();
    }
  });
}
