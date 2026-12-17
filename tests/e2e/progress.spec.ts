import { expect, test, type Page } from "./english-fixture";
import { cardPath, correctA, heading } from "./c04-fixture";

const database = "math-for-kids";
const c05 = "review/C05/";
const c06 = "review/C06/";
const c05A = "Share 11 oranges equally among 4 plates. How many are left?";
const c05B = "Share 12 oranges equally among 4 plates. How many are left?";
const c05C = "Share 14 oranges equally among 4 plates. How many are left?";

type StoredAttempt = {
  eventId: string;
  attempt: { cardId: string; caseId: string; locale: string; outcome?: string };
  clock: { day: string };
  decision?: { skill: { due: string | null; independent: number } };
};

function button(page: Page, name: string) {
  return page.getByRole("button", { name, exact: true });
}

function records(page: Page, store: "attempts" | "pending"): Promise<StoredAttempt[]> {
  return page.evaluate(({ database, store }) => new Promise<StoredAttempt[]>((resolve, reject) => {
    const open = indexedDB.open(database);
    open.onerror = () => reject(open.error);
    open.onupgradeneeded = () => open.transaction?.abort();
    open.onsuccess = () => {
      const connection = open.result;
      const read = connection.transaction(store, "readonly").objectStore(store).getAll();
      read.onerror = () => { connection.close(); reject(read.error); };
      read.onsuccess = () => { connection.close(); resolve(read.result); };
    };
  }), { database, store });
}

function reviewState(page: Page) {
  return page.evaluate((name) => new Promise<unknown>((resolve, reject) => {
    const open = indexedDB.open(name);
    open.onerror = () => reject(open.error);
    open.onupgradeneeded = () => open.transaction?.abort();
    open.onsuccess = () => {
      const connection = open.result;
      const read = connection.transaction("state", "readonly").objectStore("state").get("profile");
      read.onerror = () => { connection.close(); reject(read.error); };
      read.onsuccess = () => {
        connection.close();
        const { skills, order, round, events } = read.result.review;
        resolve({ skills, order, round, events });
      };
    };
  }), database);
}

async function interceptWrite(page: Page, store: "attempts" | "pending", effect: "abort" | "reload") {
  await page.evaluate(({ store, effect }) => {
    const prototype = IDBObjectStore.prototype;
    const originalAdd = prototype.add;
    prototype.add = function (...arguments_) {
      const request = originalAdd.apply(this, arguments_);
      if (this.name !== store) return request;
      prototype.add = originalAdd;
      const transaction = this.transaction;
      sessionStorage.setItem("w11-observed-event", String(arguments_[0].eventId));
      if (effect === "abort") request.addEventListener("success", () => transaction.abort(), { once: true });
      else transaction.addEventListener("complete", () => location.reload(), { once: true });
      return request;
    };
  }, { store, effect });
}

async function markDate(page: Page, day: number) {
  await page.clock.setFixedTime(new Date(Date.UTC(2026, 4, day, 12)));
}

async function answerC05(page: Page, answer: string) {
  await page.getByRole("textbox", { name: "Oranges left", exact: true }).fill(answer);
  await button(page, "Check").press("Enter");
}

test.use({ timezoneId: "UTC", reducedMotion: "reduce" });

test("restores an unsubmitted C06 draft and clue from IndexedDB after reloading", async ({ page }) => {
  await markDate(page, 1);
  await page.goto(c06);
  const word = page.getByRole("textbox", { name: "Your word", exact: true });
  const clue = "Think of the word for what stays outside the equal groups.";
  await word.fill("rema");
  await button(page, "Get a hint").press("Enter");
  await expect(word).toHaveAccessibleDescription(clue);
  await button(page, "Pause").press("Enter");
  await expect(page.getByText("Your place is saved", { exact: false })).toBeVisible();
  await page.reload();
  await expect(word).toHaveValue("rema");
  await expect(word).toHaveAccessibleDescription(clue);
  expect(await records(page, "attempts")).toEqual([]);
});

for (const stage of ["pending", "attempts"] as const) {
  test(`recovers a C05 check when the native ${stage} write aborts`, async ({ page }) => {
    await markDate(page, 1);
    await page.goto(c05);
    await expect(heading(page, c05A)).toBeVisible();
    await interceptWrite(page, stage, "abort");
    await answerC05(page, "3");

    const retry = button(page, "Try saving again");
    await expect(retry).toBeVisible();
    const eventId = await page.evaluate(() => sessionStorage.getItem("w11-observed-event"));
    expect(eventId).toBeTruthy();
    expect(await records(page, "attempts")).toEqual([]);
    const pending = await records(page, "pending");
    if (stage === "pending") expect(pending).toEqual([]);
    else expect(pending).toEqual([expect.objectContaining({ eventId })]);

    await retry.press("Enter");
    await expect(heading(page, "You got it!")).toBeVisible();
    await expect.poll(() => records(page, "attempts")).toEqual([
      expect.objectContaining({ eventId, attempt: expect.objectContaining({ cardId: "C05", outcome: "independent" }) }),
    ]);
    expect(await records(page, "pending")).toEqual([]);
    await page.reload();
    await expect(heading(page, "You got it!")).toBeVisible();
    expect(await records(page, "attempts")).toHaveLength(1);
  });
}

test("reload at native commit recovers the result with a single stored C05 attempt", async ({ page }) => {
  await markDate(page, 1);
  await page.goto(c05);
  await expect(heading(page, c05A)).toBeVisible();
  await interceptWrite(page, "attempts", "reload");
  const reloaded = page.waitForEvent("load");
  await answerC05(page, "3");
  await reloaded;
  const eventId = await page.evaluate(() => sessionStorage.getItem("w11-observed-event"));
  expect(eventId).toBeTruthy();
  await expect(heading(page, "You got it!")).toBeVisible();
  expect(await records(page, "attempts")).toEqual([
    expect.objectContaining({ eventId, clock: expect.objectContaining({ day: "2026-05-01" }) }),
  ]);
  expect(await records(page, "pending")).toEqual([]);
});

test("upgrades a version 1 profile and recovers its pending submission under the same ID", async ({ page }) => {
  await markDate(page, 1);
  await page.goto(c05);
  await expect(heading(page, c05A)).toBeVisible();
  await interceptWrite(page, "attempts", "abort");
  await answerC05(page, "3");
  await expect(button(page, "Try saving again")).toBeVisible();
  const [unapplied] = await records(page, "pending");
  expect(unapplied?.eventId).toBeTruthy();

  // This fresh Playwright context contains only the synthetic profile created above.
  await page.goto("revision.txt");
  await page.evaluate(async (name) => {
    const request = <T>(operation: IDBRequest<T>) => new Promise<T>((resolve, reject) => {
      operation.onsuccess = () => resolve(operation.result);
      operation.onerror = () => reject(operation.error);
    });
    const stores = ["state", "attempts", "pending"];
    const current = await request(indexedDB.open(name));
    const read = current.transaction(stores, "readonly");
    const snapshot = await Promise.all(stores.map((store) => request(read.objectStore(store).getAll())));
    current.close();
    await request(indexedDB.deleteDatabase(name));

    const open = indexedDB.open(name, 10);
    open.onupgradeneeded = () => {
      for (const [index, store] of stores.entries()) {
        const table = open.result.createObjectStore(store, { keyPath: store === "state" ? "id" : "eventId" });
        for (const row of snapshot[index]) table.add(row);
      }
    };
    const old = await request(open);
    old.close();
  }, database);

  await page.goto(c05);
  await button(page, "Try saving again").press("Enter");
  await expect(heading(page, "You got it!")).toBeVisible();
  expect(await records(page, "attempts")).toEqual([
    expect.objectContaining({ eventId: unapplied.eventId, clock: expect.objectContaining({ day: "2026-05-01" }) }),
  ]);
  expect(await records(page, "pending")).toEqual([]);
});

test("a malformed version 1 profile rolls back the IndexedDB upgrade intact", async ({ page }) => {
  await page.goto("revision.txt");
  await page.evaluate((name) => new Promise<void>((resolve, reject) => {
    const open = indexedDB.open(name, 10);
    open.onupgradeneeded = () => {
      const state = open.result.createObjectStore("state", { keyPath: "id" });
      state.add({ id: "profile", revision: 1, preserved: "synthetic fixture" });
      open.result.createObjectStore("attempts", { keyPath: "eventId" });
      open.result.createObjectStore("pending", { keyPath: "eventId" });
    };
    open.onerror = () => reject(open.error);
    open.onsuccess = () => { open.result.close(); resolve(); };
  }), database);

  await page.goto(c05);
  await expect(page.locator("#retry-save")).toBeVisible();
  await expect(button(page, "Check")).toHaveCount(0);
  const surviving = await page.evaluate((name) => new Promise((resolve, reject) => {
    const open = indexedDB.open(name);
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const connection = open.result;
      const read = connection.transaction(["state", "pending"], "readonly");
      const indexNames = [...read.objectStore("pending").indexNames];
      const profile = read.objectStore("state").get("profile");
      profile.onerror = () => { connection.close(); reject(profile.error); };
      profile.onsuccess = () => {
        resolve({ version: connection.version, indexNames, profile: profile.result });
        connection.close();
      };
    };
  }), database);
  expect(surviving).toEqual({
    version: 10, indexNames: [], profile: { id: "profile", revision: 1, preserved: "synthetic fixture" },
  });
});

test("two stale tabs checking the same C05 position write one attempt", async ({ page, context }) => {
  await markDate(page, 1);
  await page.goto(c05);
  await expect(heading(page, c05A)).toBeVisible();
  const second = await context.newPage();
  await markDate(second, 1);
  await second.goto(page.url());
  await expect(heading(second, c05A)).toBeVisible();
  for (const tab of [page, second]) {
    await tab.getByRole("textbox", { name: "Oranges left", exact: true }).fill("3");
  }
  await Promise.all([page, second].map((tab) => button(tab, "Check").press("Enter")));
  await expect.poll(() => records(page, "attempts")).toEqual([
    expect.objectContaining({ attempt: expect.objectContaining({ cardId: "C05", caseId: "A", outcome: "independent" }) }),
  ]);
  for (const tab of [page, second]) {
    await tab.reload();
    await expect(heading(tab, "You got it!")).toBeVisible();
  }
  expect(await records(second, "attempts")).toHaveLength(1);
  expect(await records(second, "pending")).toEqual([]);
});

test("schedules assisted work tomorrow and advances a fresh due answer after early practice", async ({ page }) => {
  await markDate(page, 1);
  await page.goto(cardPath);
  await button(page, "Get a hint").press("Enter");
  await page.getByRole("radio", { name: correctA, exact: true }).check();
  await button(page, "Check").press("Enter");
  await expect(heading(page, "You got it with help!")).toBeVisible();
  const [assisted] = await records(page, "attempts");
  expect(assisted).toMatchObject({
    attempt: { cardId: "C04", outcome: "assisted" }, clock: { day: "2026-05-01" },
    decision: { skill: { due: "2026-05-02", independent: 0 } },
  });

  await page.goto(c05);
  await expect(heading(page, c05A)).toBeVisible();
  await answerC05(page, "3");
  await expect(heading(page, "You got it!")).toBeVisible();
  await button(page, "Try another").press("Enter");
  await expect(heading(page, c05B)).toBeVisible();
  await answerC05(page, "0");
  await expect(heading(page, "You got it!")).toBeVisible();
  const early = (await records(page, "attempts")).filter(record => record.attempt.cardId === "C05");
  expect(early).toHaveLength(2);
  for (const record of early) {
    expect(record.decision?.skill).toMatchObject({ due: "2026-05-04", independent: 1 });
  }

  await markDate(page, 2);
  await page.goto("./");
  await expect(page.getByRole("main").getByRole("heading", { name: "Today", exact: true })).toBeVisible();
  await expect(page.locator(".review-queue [data-card='C04']")).toBeVisible();
  await expect(page.locator(".review-queue [data-card='C05']")).toHaveCount(0);
  await page.locator("#start-review").press("Enter");
  await page.getByRole("radio", { name: "No, the loose oranges make exactly one more round.", exact: true }).check();
  await button(page, "Check").press("Enter");
  await expect(heading(page, "You got it!")).toBeVisible();

  await markDate(page, 4);
  await page.goto("./");
  await expect(page.locator(".review-queue [data-card='C05']")).toBeVisible();
  await expect(page.locator(".review-queue [data-card='C04']")).toHaveCount(0);
  await page.goto("review/");
  await expect(page.locator(".review-queue [data-card='C05']")).toBeVisible();
  await page.locator("#start-review").press("Enter");
  await expect(heading(page, c05C)).toBeVisible();
  await answerC05(page, "2");
  await expect(heading(page, "You got it!")).toBeVisible();
  const due = (await records(page, "attempts")).find(record => record.attempt.cardId === "C05" && record.clock.day === "2026-05-04");
  expect(due).toMatchObject({ decision: { skill: { due: "2026-05-11", independent: 2 } } });
  expect(due?.attempt.caseId).toBe("C");
});

for (const completeGap of [false, true]) {
  test(`C06 gives ${completeGap ? "independent credit after two other skills" : "practice only after a recent word cue"}`, async ({ page }) => {
    await markDate(page, 1);
    await page.goto("review/C01/");
    await expect(heading(page, "Which oranges show the remainder?")).toBeVisible();
    await button(page, "Pause").press("Enter");
    await expect(page.getByText("Your place is saved", { exact: false })).toBeVisible();
    if (completeGap) {
      await page.goto(cardPath);
      await page.getByRole("radio", { name: correctA, exact: true }).check();
      await button(page, "Check").press("Enter");
      await expect(heading(page, "You got it!")).toBeVisible();
      await page.goto(c05);
      await answerC05(page, "3");
      await expect(heading(page, "You got it!")).toBeVisible();
    }

    await page.goto(c06);
    await page.getByRole("textbox", { name: "Your word", exact: true }).fill("remainder");
    const before = await reviewState(page);
    await button(page, "Check").press("Enter");
    await expect(heading(page, completeGap ? "You got it!" : "You got it with help!")).toBeVisible();
    const stored = (await records(page, "attempts")).filter(record => record.attempt.cardId === "C06");
    if (completeGap) {
      expect(stored).toEqual([expect.objectContaining({
        attempt: expect.objectContaining({ locale: "en", outcome: "independent" }),
      })]);
    } else {
      await expect(page.getByText("Practice only.", { exact: false })).toBeVisible();
      expect(stored).toEqual([]);
      expect(await reviewState(page)).toEqual(before);
    }
  });
}

test("C06 records an assisted attempt when the active card opens the glossary", async ({ page }) => {
  await markDate(page, 1);
  await page.goto(c06);
  await button(page, "Look up the word").press("Enter");
  await button(page, "Show the word").press("Enter");
  await expect(heading(page, "Remainder")).toBeVisible();
  await page.getByRole("link", { name: "Back to card", exact: true }).press("Enter");
  await page.getByRole("textbox", { name: "Your word", exact: true }).fill("remainder");
  await button(page, "Check").press("Enter");
  await expect(heading(page, "You got it with help!")).toBeVisible();
  expect(await records(page, "attempts")).toEqual([expect.objectContaining({
    attempt: expect.objectContaining({ cardId: "C06", locale: "en", outcome: "assisted" }),
    decision: expect.objectContaining({ skill: expect.objectContaining({ due: "2026-05-02" }) }),
  })]);
});

test("an English recognition cue does not make Ukrainian recall assisted", async ({ page }) => {
  await markDate(page, 1);
  await page.goto("review/C01/");
  await expect(heading(page, "Which oranges show the remainder?")).toBeVisible();
  await button(page, "Pause").press("Enter");
  await expect(page.getByText("Your place is saved", { exact: false })).toBeVisible();
  await button(page, "Resume").press("Enter");
  await page.getByRole("navigation").getByRole("link", { name: "Review", exact: true }).press("Enter");
  await expect(heading(page, "Review")).toBeVisible();
  await button(page, "Change language, English").press("Enter");
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("radio", { name: "Українська", exact: true }).check();
  await dialog.getByRole("button", { name: "Apply", exact: true }).press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", "uk");
  await page.getByRole("link", { name: "06 Назви те, що залишилося", exact: true }).press("Enter");
  await page.getByRole("textbox", { name: "Твоє слово", exact: true }).fill("остача");
  await button(page, "Перевірити").press("Enter");
  await expect(heading(page, "Правильно!")).toBeVisible();
  expect(await records(page, "attempts")).toEqual([expect.objectContaining({
    attempt: expect.objectContaining({ cardId: "C06", locale: "uk", outcome: "independent" }),
  })]);
});

test("guided sharing keeps the reservation through a reveal and closes at two new skills", async ({ page }) => {
  await markDate(page, 1);
  await page.goto("review/");
  await page.locator("#start-new-sharing").press("Enter");
  await expect(heading(page, "Which oranges show the remainder?")).toBeVisible();
  await button(page, "Get a hint").press("Enter");
  await button(page, "Show why").press("Enter");
  await expect(heading(page, "Let’s look together")).toBeVisible();
  await expect(button(page, "Try another")).toHaveCount(0);
  expect(await records(page, "attempts")).toEqual([]);
  await button(page, "Try again").press("Enter");
  await page.getByRole("radio", { name: "Outside the plates", exact: true }).check();
  await button(page, "Check").press("Enter");
  await expect(heading(page, "You got it with help!")).toBeVisible();

  await page.locator("#next-card").press("Enter");
  await page.locator("#start-new-sharing").press("Enter");
  await expect(heading(page, "Which picture has more plates?")).toBeVisible();
  await page.getByRole("radio", { name: "Picture B", exact: true }).check();
  await button(page, "Check").press("Enter");
  await expect(heading(page, "You got it!")).toBeVisible();
  await page.locator("#next-card").press("Enter");
  await expect(heading(page, "Review")).toBeVisible();
  await expect(page.locator("#start-new-sharing")).toHaveCount(0);
  await page.locator("#end-round").press("Enter");
  await expect.poll(() => reviewState(page)).toMatchObject({
    round: { newKeys: [expect.any(String), expect.any(String)], status: "closed" },
  });
  expect((await records(page, "attempts")).map(({ attempt }) => attempt.cardId).sort()).toEqual(["C01", "C02"]);
});

test("a reveal on a reserved due C04 keeps the case and creates no submission", async ({ page }) => {
  await markDate(page, 1);
  await page.goto(cardPath);
  await page.getByRole("radio", { name: correctA, exact: true }).check();
  await button(page, "Check").press("Enter");
  await expect(heading(page, "You got it!")).toBeVisible();

  await markDate(page, 4);
  await page.goto("./");
  await expect(page.locator(".review-queue [data-card='C04']")).toBeVisible();
  await page.locator("#start-review").press("Enter");
  await expect(page.getByRole("radio", {
    name: "No, the loose oranges make exactly one more round.", exact: true,
  })).toBeVisible();
  await button(page, "Get a hint").press("Enter");
  await button(page, "Show why").press("Enter");
  await expect(heading(page, "One more round")).toBeVisible();
  await expect(button(page, "Try another")).toHaveCount(0);
  expect(await records(page, "attempts")).toHaveLength(1);
  await button(page, "Try again").press("Enter");
  await expect(page.getByRole("radio", {
    name: "No, the loose oranges make exactly one more round.", exact: true,
  })).toBeVisible();
});

test("a direct link opens a fresh case on its due day and keeps the new result on reload", async ({ page }) => {
  await markDate(page, 1);
  await page.goto(c05);
  await answerC05(page, "3");
  await expect(heading(page, "You got it!")).toBeVisible();
  await markDate(page, 4);
  await page.goto(c05);
  await expect(heading(page, c05B)).toBeVisible();
  await answerC05(page, "0");
  await expect(heading(page, "You got it!")).toBeVisible();
  await page.reload();
  await expect(heading(page, "You got it!")).toBeVisible();
  const due = (await records(page, "attempts")).find(item => item.attempt.caseId === "B");
  expect(due?.decision?.skill).toMatchObject({ independent: 2, due: "2026-05-11" });
});


test("a hint that supplies a term cannot count toward its own recall gap", async ({ page }) => {
  await markDate(page, 1);
  await page.goto("review/C13/");
  await page.getByRole("radio", { name: /^Only 132/ }).check();
  await button(page, "Check").click();
  // Reach B through the two earlier ticket decisions in delivery version 3.
  for (const id of ["both", "neither"]) {
    await button(page, "Try another").click();
    await page.locator(`input[value="${id}"]`).check();
    await button(page, "Check").click();
    await expect(heading(page, "You got it!")).toBeVisible();
  }
  await button(page, "Try another").click();
  await button(page, "Get a hint").click();
  await expect(page.getByText(/split each digit sum/)).toBeVisible();
  await page.getByRole("radio", { name: /^Only 204/ }).check();
  await button(page, "Check").click();
  await expect(heading(page, "You got it with help!")).toBeVisible();
  await page.goto(c05);
  await answerC05(page, "3");
  await expect(heading(page, "You got it!")).toBeVisible();
  await page.goto("review/C15/");
  await expect(page.getByText(/Practice only/)).toBeVisible();
  expect(await records(page, "attempts")).toHaveLength(5);
});

test("a saved problem keeps its own result but follows the confirmed shared schedule", async ({ page }) => {
  const problem = "problems/P01/";
  const outcome = page.locator(".garden-outcome");
  const due = outcome.locator("time");
  await markDate(page, 1);
  await page.goto(problem);
  await page.locator("#problem-text").fill("2");
  await page.locator("#problem-check").click();
  await expect(due).toHaveAttribute("datetime", "2026-05-04");
  const [original] = await records(page, "attempts");
  expect(original.attempt).toMatchObject({ cardId: "P01", outcome: "independent" });

  await markDate(page, 2);
  await page.goto(c05);
  await page.locator("#hint").click();
  await expect(page.locator("#clue")).toBeVisible();
  await page.locator("#text").fill("3");
  await interceptWrite(page, "attempts", "abort");
  await page.locator("#check").click();
  await expect(page.locator("#retry-save")).toBeVisible();
  await page.goto(problem);
  await expect(due).toHaveAttribute("datetime", "2026-05-04");
  expect(await records(page, "attempts")).toEqual([original]);
  await page.locator("#retry-save").click();
  await expect(due).toHaveAttribute("datetime", "2026-05-03");
  await page.reload();
  await expect(due).toHaveAttribute("datetime", "2026-05-03");
  for (const [path, selector] of [[c05, ".round-actions"], ["./", ".today-panel"], ["progress/skills/s05/", "main"]]) {
    await page.goto(path);
    await expect(page.locator(selector + ' time[datetime="2026-05-03"]').first()).toBeVisible();
    await expect(page.locator(selector + ' time[datetime="2026-05-04"]')).toHaveCount(0);
  }
  await expect(page.locator('main [data-attempt] time[datetime="2026-05-01"]')).toBeVisible();
  await page.locator("#language").click();
  await page.getByRole("radio", { name: "Українська" }).check();
  await button(page, "Apply").click();
  await expect(page.locator("html")).toHaveAttribute("lang", "uk");
  await expect(page.locator('main time[datetime="2026-05-03"]').first()).toBeVisible();
  await page.locator("#language").click();
  await page.getByRole("radio", { name: "English" }).check();
  await button(page, "Застосувати").click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");

  // A fresh miss replaces the date with a retry. The old receipt remains intact.
  await markDate(page, 3);
  await page.goto(c05);
  await expect(heading(page, c05B)).toBeVisible();
  await page.locator("#text").fill("1");
  await page.locator("#check").click();
  await expect(heading(page, "Not quite yet")).toBeVisible();
  await page.goto(problem);
  await expect(outcome).toBeVisible();
  await expect(due).toHaveCount(0);
  const receipts = await records(page, "attempts");
  expect(receipts).toHaveLength(3);
  expect(receipts).toContainEqual(original);
});
