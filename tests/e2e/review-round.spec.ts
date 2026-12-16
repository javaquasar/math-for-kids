import { expect, test, type Page } from "./english-fixture";
import { cardPath, correctA, heading, questionA } from "./c04-fixture";

const database = "math-for-kids";
const digitSum = "digit-sum.compute";
const findRemainder = "division.find-remainder";
const recallRemainder = "vocabulary.remainder/en";

type Receipt = {
  eventId: string;
  attempt: { cardId: string; caseId: string; locale: string; outcome: string };
  decision: {
    submission: { roundId?: string; position?: number; case: { skillId: string } };
    context: { order: number; eligibility: string; fresh: boolean; previousMissId: string | null };
  };
};

type StoredRound = {
  id: string;
  used: number;
  active: { position: number; choice: { key: string; case: { caseId: string } } } | null;
};

function progress(page: Page) {
  return page.evaluate(async (name) => {
    const request = <T>(operation: IDBRequest<T>) => new Promise<T>((resolve, reject) => {
      operation.onsuccess = () => resolve(operation.result);
      operation.onerror = () => reject(operation.error);
    });
    const open = indexedDB.open(name);
    open.onupgradeneeded = () => open.transaction?.abort();
    const connection = await request(open);
    try {
      const read = connection.transaction(["state", "attempts"], "readonly");
      const [profile, attempts] = await Promise.all([
        request(read.objectStore("state").get("profile")),
        request(read.objectStore("attempts").getAll()) as Promise<Receipt[]>,
      ]);
      return {
        round: profile.review.round as StoredRound | null,
        skills: profile.review.skills as Record<string, { retry: { eventId: string; gap: string[] } | null }>,
        attempts: attempts.sort((first, second) => first.decision.context.order - second.decision.context.order),
      };
    } finally {
      connection.close();
    }
  }, database);
}

async function restoreFixture(page: Page, version: 10 | 20, staleChoice = false) {
  // Each test owns a fresh browser context with a profile created by this test.
  await page.goto("revision.txt");
  await page.evaluate(async ({ database, version, staleChoice }) => {
    const request = <T>(operation: IDBRequest<T>) => new Promise<T>((resolve, reject) => {
      operation.onsuccess = () => resolve(operation.result);
      operation.onerror = () => reject(operation.error);
    });
    const stores = ["state", "attempts", "pending"];
    const connection = await request(indexedDB.open(database));
    const read = connection.transaction(stores, "readonly");
    const snapshot = await Promise.all(stores.map(store => request(read.objectStore(store).getAll())));
    connection.close();
    if (staleChoice) {
      const current = snapshot[0][0].slices.choice.current;
      const active = current.cases.find((entry: { caseId: string }) => entry.caseId === current.caseId);
      active.revision += 1;
    }
    await request(indexedDB.deleteDatabase(database));
    const open = indexedDB.open(database, version);
    open.onupgradeneeded = () => {
      for (const [index, name] of stores.entries()) {
        const table = open.result.createObjectStore(name, { keyPath: name === "state" ? "id" : "eventId" });
        if (version === 20 && name === "pending") table.createIndex("position", "position", { unique: true });
        for (const row of snapshot[index]) table.add(row);
      }
    };
    const replacement = await request(open);
    replacement.close();
  }, { database, version, staleChoice });
}

function button(page: Page, name: string) {
  return page.getByRole("button", { name, exact: true });
}

function textbox(page: Page, name: string) {
  return page.getByRole("textbox", { name, exact: true });
}

async function date(page: Page, day: number) {
  await page.clock.setFixedTime(new Date(Date.UTC(2026, 4, day, 12)));
}

async function submit(page: Page, field: string, value: string, outcome = "You got it!") {
  await textbox(page, field).fill(value);
  await button(page, "Check").press("Enter");
  await expect(heading(page, outcome)).toBeVisible();
}

test.use({ timezoneId: "UTC", reducedMotion: "reduce" });

test("due retry waits for two distinct skills in the same round through migration and pause", async ({ page }) => {
  await date(page, 1);
  await page.goto("review/C05/");
  await submit(page, "Oranges left", "3");
  await page.goto("review/C12/");
  await submit(page, "Your answer", "5");
  await page.goto("review/C06/");
  await submit(page, "Your word", "remainder");

  await date(page, 4);
  await page.goto("review/");
  await expect.poll(() => page.locator(".review-queue [data-card]").evaluateAll(items =>
    items.map(item => item.getAttribute("data-card")))).toEqual(["C12", "C05", "C06"]);
  await page.locator("#start-review").press("Enter");
  await expect(heading(page, "What do the digits of 407 add up to?")).toBeVisible();
  await submit(page, "Your answer", "10", "Not quite yet");
  const missed = await progress(page);
  const roundId = missed.round?.id;
  const missId = missed.attempts.at(-1)?.eventId;
  expect(roundId).toBeTruthy();
  expect(missed.skills[digitSum].retry).toEqual(expect.objectContaining({ eventId: missId, gap: [] }));

  await page.locator("#next-card").press("Enter");
  const oranges = textbox(page, "Oranges left");
  await oranges.fill("0");
  await button(page, "Pause").press("Enter");
  await expect(page.getByText("Your place is saved", { exact: false })).toBeVisible();
  await expect.poll(async () => (await progress(page)).round).toMatchObject({
    id: roundId, used: 1, active: { position: 2, choice: { key: findRemainder, case: { caseId: "B" } } },
  });
  await restoreFixture(page, 10);

  await page.goto("review/C05/");
  await expect(oranges).toHaveValue("0");
  expect((await progress(page)).skills[digitSum].retry).toMatchObject({ eventId: missId, gap: [] });
  await button(page, "Check").press("Enter");
  await expect(heading(page, "You got it!")).toBeVisible();
  expect((await progress(page)).skills[digitSum].retry).toMatchObject({ gap: [findRemainder] });

  await page.locator("#next-card").press("Enter");
  const word = textbox(page, "Your word");
  await word.fill("remain");
  await button(page, "Pause").press("Enter");
  await expect(page.getByText("Your place is saved", { exact: false })).toBeVisible();
  await page.reload();
  await expect(word).toHaveValue("remain");
  const resumed = await progress(page);
  expect(resumed.round).toMatchObject({
    id: roundId, used: 2, active: { position: 3, choice: { key: recallRemainder, case: { caseId: "B" } } },
  });
  expect(resumed.skills[digitSum].retry).toMatchObject({ gap: [findRemainder] });

  await submit(page, "Your word", "remainder");
  expect((await progress(page)).skills[digitSum].retry).toMatchObject({ gap: [findRemainder, recallRemainder] });
  await page.locator("#next-card").press("Enter");
  await expect(heading(page, "What do the digits of 320 add up to?")).toBeVisible();
  await submit(page, "Your answer", "5");

  const finished = await progress(page);
  expect(finished.round).toMatchObject({ id: roundId, used: 4, active: null });
  expect(finished.skills[digitSum].retry).toBeNull();
  const events = finished.attempts.slice(3);
  expect(events.map(({ attempt, decision }) => [
    decision.submission.roundId, decision.submission.position, decision.submission.case.skillId,
    attempt.caseId, attempt.outcome,
  ])).toEqual([
    [roundId, 1, digitSum, "B", "miss"],
    [roundId, 2, findRemainder, "B", "independent"],
    [roundId, 3, "vocabulary.remainder", "B", "independent"],
    [roundId, 4, digitSum, "C", "independent"],
  ]);
  expect(events.at(-1)?.decision.context).toMatchObject({ eligibility: "retry", fresh: true, previousMissId: missId });
});

test("an unsubmitted practice-only word can count independently the next day", async ({ page }) => {
  await date(page, 1);
  await page.goto("review/C01/");
  await expect(heading(page, "Which oranges show the remainder?")).toBeVisible();
  await button(page, "Pause").press("Enter");
  await expect(page.getByText("Your place is saved", { exact: false })).toBeVisible();
  await page.goto("review/C06/");
  await expect(page.getByText("Practice only.", { exact: false })).toBeVisible();
  await textbox(page, "Your word").fill("remai");
  await button(page, "Pause").press("Enter");
  await expect(page.getByText("Your place is saved", { exact: false })).toBeVisible();
  expect((await progress(page)).attempts).toEqual([]);

  await date(page, 2);
  await page.goto("review/C06/");
  await expect(textbox(page, "Your word")).toHaveValue("remai");
  await expect(page.getByText("Practice only.", { exact: false })).toHaveCount(0);
  await submit(page, "Your word", "remainder");
  expect((await progress(page)).attempts).toEqual([expect.objectContaining({
    attempt: expect.objectContaining({ cardId: "C06", locale: "en", outcome: "independent" }),
  })]);
});

test("the Ukrainian C14 option supplies a cue for C15 recall", async ({ page }) => {
  await date(page, 1);
  await page.goto("review/C14/");
  await button(page, "Change language, English").press("Enter");
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("radio", { name: "Українська", exact: true }).check();
  await dialog.getByRole("button", { name: "Apply", exact: true }).press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", "uk");
  await expect(page.getByRole("radio", { name: "Ні. Лише в числа 123 сума цифр кратна 3.", exact: true })).toBeVisible();
  await page.getByRole("navigation").getByRole("link", { name: "Повторення", exact: true }).press("Enter");
  await page.getByRole("link", { name: "15 Назви результат", exact: true }).press("Enter");
  await expect(page.getByText("Це тренування.", { exact: false })).toBeVisible();
  await textbox(page, "Твоє слово").fill("сума цифр");
  await button(page, "Перевірити").press("Enter");
  await expect(heading(page, "Правильно з підказкою!")).toBeVisible();
  expect((await progress(page)).attempts).toEqual([]);
});

test("a stale C04 revision reopens a clean prompt while keeping confirmed history", async ({ page }) => {
  await date(page, 1);
  await page.goto(cardPath);
  await page.getByRole("radio", { name: correctA, exact: true }).check();
  await button(page, "Check").press("Enter");
  await expect(heading(page, "You got it!")).toBeVisible();
  const before = await progress(page);
  expect(before.attempts).toHaveLength(1);

  await restoreFixture(page, 20, true);
  await page.goto(cardPath);
  await expect(heading(page, questionA)).toBeVisible();
  await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
  await expect(button(page, "Replay")).toHaveCount(0);
  expect(await progress(page)).toEqual(before);
});
