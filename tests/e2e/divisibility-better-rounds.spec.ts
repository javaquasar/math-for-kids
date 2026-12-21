import { expect, test, type Page } from "@playwright/test";

const route = "practice/divisibility/";
const digits = Array.from({ length: 10 }, (_, n) => n);
const ready = (page: Page) => expect(page.locator('[data-save-state="ready"]')).toBeVisible();
const press = (page: Page, id: string) => page.locator("#" + id).press("Enter");
const numeral = async (page: Page, selector: string) => (await page.locator(selector).innerText()).replace(/\s/g, "");
const d1Choices = (page: Page) => page.locator(".dv-choices button");
const groupInput = (page: Page) => page.locator("#groups-add");
const groupTask = (page: Page) => page.locator(".gp-task");

async function seed(page: Page, slices: Record<string, unknown>) {
  await page.addInitScript(() => {
    if (!localStorage.getItem("math-for-kids.language")) localStorage.setItem("math-for-kids.language", "en");
  });
  await page.goto("revision.txt");
  await page.evaluate(data => new Promise<void>((resolve, reject) => {
    const request = indexedDB.open("math-for-kids", 10);
    request.onerror = () => reject(request.error);
    request.onupgradeneeded = () => {
      const db = request.result;
      db.createObjectStore("state", { keyPath: "id" }).put({
        id: "profile", revision: 1, places: {}, slices: data,
        review: { skills: {}, evidence: {}, cues: {}, cueEvents: {}, events: {}, order: 0, round: null },
      });
      db.createObjectStore("attempts", { keyPath: "eventId" });
      db.createObjectStore("pending", { keyPath: "eventId" });
    };
    request.onsuccess = () => { request.result.close(); resolve(); };
  }), slices);
  await page.goto(route);
  await ready(page);
}

async function readProfile(page: Page) {
  await ready(page);
  return page.evaluate(() => new Promise<{ slices: Record<string, unknown>; attempts: number; review: unknown }>((resolve, reject) => {
    const request = indexedDB.open("math-for-kids");
    request.onerror = () => reject(request.error);
    request.onupgradeneeded = () => request.transaction?.abort();
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction(["state", "attempts"]);
      const profile = tx.objectStore("state").get("profile");
      const attempts = tx.objectStore("attempts").count();
      tx.oncomplete = () => {
        db.close();
        resolve({ slices: profile.result.slices, attempts: attempts.result, review: profile.result.review });
      };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  }));
}

async function activity(page: Page, view: string) {
  await press(page, "dv-activities");
  await press(page, "dv-" + view);
}

async function uk(page: Page) {
  await page.getByRole("button", { name: "Change language, English", exact: true }).press("Enter");
  const chooser = page.getByRole("dialog");
  await chooser.getByRole("radio", { name: "Українська", exact: true }).press("Space");
  await chooser.getByRole("button", { name: "Apply", exact: true }).press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", "uk");
}

for (const mode of ["one", "all"] as const) {
  test(`D14 D1 ${mode} explains the fixed ending after reveal`, async ({ page }) => {
    await seed(page, { "divisibility-book-v3": { generator: 3, topic: 0, mode, level: 1, seed: 1, groups: {} } });
    let prompt = await numeral(page, ".dv-numeral");
    for (let i = 0; i < 5 && prompt.endsWith("?"); i++) {
      await page.locator(".dv-nav button").last().press("Enter");
      prompt = await numeral(page, ".dv-numeral");
    }
    expect(prompt).toMatch(/^\d[?\d]{2}[02468]$/);
    const proof = page.locator("details.dv-fixed-ending");
    await expect(proof).toHaveCount(0);
    await page.getByRole("button", { name: "Show the solution", exact: true }).press("Enter");
    await expect(proof.locator("p")).toBeHidden();
    await proof.locator("summary").press("Enter");
    await expect(proof.locator("p")).toBeVisible();
    await expect(proof.locator("p")).toContainText(prompt.at(-1)!);
    await page.getByRole("button", { name: "Try again", exact: true }).press("Enter");
    await expect(proof).toHaveCount(0);
  });
}

test("D14 restores old D1 and D3 prompts, exact order and partial work after a new round, switch and reload", async ({ page }) => {
  const groups = { current: { seed: 1, index: 0, drafts: { 0: { choices: [1, 7], phase: "open", hint: false, input: "" } } }, latest: 1 };
  const rounds = { current: { seed: 1, index: 0, drafts: { 0: { step: 1, selection: [1], none: false, phase: "open" } } }, latest: 1 };
  await seed(page, {
    "divisibility-book-v2": { topic: 16, mode: "all", level: 1, seed: 1, groups: { "2-3/all/1": groups } },
    "divisibility-lab-v1/combine": { mode: "combine", topic: 16, level: 1, goal: "any", rounds: { "combine/2-3/1/any": rounds } },
  });
  const before = await readProfile(page);
  expect(await numeral(page, ".dv-numeral")).toBe("6?98");
  const order = await d1Choices(page).allTextContents();
  await expect(d1Choices(page).and(page.locator('[aria-pressed="true"]'))).toHaveText(["1", "7"]);
  await press(page, "dv-new");
  const newD1 = await numeral(page, ".dv-numeral");
  expect(newD1).not.toBe("6?98");
  expect((await readProfile(page)).slices["divisibility-book-v3"]).toMatchObject({
    groups: { "2-3/all/1": { current: { generator: 3 }, previous: { seed: 1 } } },
  });
  await press(page, "dv-previous-round");
  expect(await numeral(page, ".dv-numeral")).toBe("6?98");
  expect(await d1Choices(page).allTextContents()).toEqual(order);

  await activity(page, "combine");
  const pattern = page.locator(".lab-pattern");
  await expect(pattern).toHaveAttribute("data-pattern", "6?98");
  await expect(page.locator(".lab-stage")).toHaveAttribute("data-step", "1");
  const d3Options = page.locator(".lab-digit");
  const originalOrder = await d3Options.allTextContents();
  await expect(d3Options.and(page.locator('[aria-pressed="true"]'))).toHaveText("1");
  await press(page, "lab-new");
  const newD3 = (await pattern.getAttribute("data-pattern"))!;
  expect(newD3).not.toBe("6?98");
  expect(newD3).not.toBe(newD1);
  expect((await readProfile(page)).slices["divisibility-lab-v2/combine"]).toMatchObject({
    rounds: { "combine/2-3/1/any": { current: { generator: 2 }, previous: { seed: 1 } } },
  });
  for (const [step, divisors] of [[2], [3], [2, 3]].entries()) {
    const valid = digits.filter(d => !(d === 0 && newD3.startsWith("?")) &&
      divisors.every(divisor => Number(newD3.replaceAll("?", String(d))) % divisor === 0));
    for (const d of valid) await d3Options.and(page.locator(`[data-digit="${d}"]`)).press("Space");
    await press(page, "lab-check");
    await expect(page.locator(".lab-success")).toBeVisible();
    if (step < 2) {
      const row = page.locator(`.lab-row[data-divisor="${divisors[0]}"]`);
      for (const d of digits) {
        await expect(row.locator(`[data-digit="${d}"]`)).toHaveAttribute("data-pass", String(valid.includes(d)));
      }
      await press(page, "lab-continue");
    } else {
      await expect(page.locator(".lab-solutions b")).toHaveText(valid.map(d => newD3.replaceAll("?", String(d))));
    }
  }
  await press(page, "lab-swap");
  await uk(page);
  await ready(page);
  await page.reload();
  await expect(pattern).toHaveAttribute("data-pattern", "6?98");
  await expect(page.locator(".lab-stage")).toHaveAttribute("data-step", "1");
  expect(await d3Options.allTextContents()).toEqual(originalOrder);
  await expect(d3Options.and(page.locator('[aria-pressed="true"]'))).toHaveText("1");
  await press(page, "lab-swap");
  await expect(pattern).toHaveAttribute("data-pattern", newD3);
  await expect(page.locator(".lab-work")).toBeVisible();
  await activity(page, "practice");
  expect(await numeral(page, ".dv-numeral")).toBe("6?98");
  expect(await d1Choices(page).allTextContents()).toEqual(order);
  await expect(d1Choices(page).and(page.locator('[aria-pressed="true"]'))).toHaveText(["1", "7"]);
  const after = await readProfile(page);
  for (const key of ["divisibility-book-v2", "divisibility-lab-v1/combine"]) {
    expect(after.slices[key]).toEqual(before.slices[key]);
  }
  expect({ attempts: after.attempts, review: after.review }).toEqual({ attempts: before.attempts, review: before.review });
});

async function readSixGroups(page: Page) {
  const signatures = new Set<string>();
  while (Number(await groupTask(page).getAttribute("data-index")) > 0) await press(page, "groups-prev");
  for (let i = 0; i < 6; i++) {
    await expect(groupTask(page)).toHaveAttribute("data-index", String(i));
    signatures.add((await groupTask(page).getAttribute("data-total")) + "/" + (await groupTask(page).getAttribute("data-size")));
    if (i < 5) await press(page, "groups-next");
  }
  expect(signatures.size).toBe(6);
  return signatures;
}

test("D14 seed 13 full groups keeps its zero draft and replaces the other round without repeated tasks", async ({ page }) => {
  await seed(page, {
    "divisibility-view-v6": "groups",
    "divisibility-groups-v1": {
      current: { seed: 13, index: 1, drafts: { 1: { loose: "", remove: "", add: "0", worked: false, checked: false } } },
      latest: 13,
    },
  });
  await expect(groupTask(page)).toHaveAttribute("data-total", "53");
  await expect(groupInput(page)).toHaveValue("0");
  const first = await readSixGroups(page);
  for (let i = 5; i > 1; i--) await press(page, "groups-prev");
  await press(page, "groups-new");
  const second = await readSixGroups(page);
  expect([...second].filter(q => first.has(q))).toEqual([]);
  await press(page, "groups-swap");
  await expect(groupTask(page)).toHaveAttribute("data-index", "1");
  await expect(groupInput(page)).toHaveValue("0");
  await press(page, "groups-new");
  const third = await readSixGroups(page);
  expect([...third].filter(q => first.has(q) || second.has(q))).toEqual([]);
  await press(page, "groups-swap");
  await ready(page);
  await page.reload();
  await expect(groupTask(page)).toHaveAttribute("data-total", "53");
  await expect(groupInput(page)).toHaveValue("0");
});

test("D14 explains a bounded empty interval and an overlapping pair only after disclosure", async ({ page }) => {
  await seed(page, { "divisibility-view-v6": "solutions" });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.addStyleTag({ content: "html { font-size: 200% !important }" });
  const task = page.locator(".sl-task");
  const overlap = page.locator(".sl-overlap");
  const contrast = page.locator(".sl-contrast");
  await press(page, "solutions-next");
  await expect(task).toHaveAttribute("data-low", "1345");
  await expect(task).toHaveAttribute("data-high", "1403");
  await expect(contrast).toHaveCount(0);
  await page.locator("#solutions-none").press("Space");
  await press(page, "solutions-check");
  await expect(page.locator(".sl-success")).toBeVisible();
  await expect(page.locator('.sl-row[data-pass="false"]')).toHaveCount(5);
  await expect(contrast).toBeVisible();
  await expect(contrast).toContainText("5");
  await expect(overlap).toHaveCount(0);

  let found: number[] | undefined;
  for (let attempt = 0; attempt < 8 && !found; attempt++) {
    if (attempt === 0) {
      await press(page, "solutions-next");
      await press(page, "solutions-next");
    } else {
      await press(page, "solutions-new");
      for (let index = 0; index < 3; index++) await press(page, "solutions-next");
    }
    for (let i = 3; i < 6; i++) {
      const tests = ((await task.locator(".sl-givens > div").last().innerText()).match(/[0-9]+/g) ?? []).map(Number);
      if (tests.some((d, index) => tests.some((other, j) => index !== j && other % d === 0))) {
        found = tests;
        break;
      }
      if (i < 5) await press(page, "solutions-next");
    }
  }
  expect(found).toBeDefined();
  await expect(overlap).toHaveCount(0);
  await expect(contrast).toHaveCount(0);
  const low = Number(await task.getAttribute("data-low"));
  const high = Number(await task.getAttribute("data-high"));
  const digit = Number(await task.getAttribute("data-digit"));
  const expected = Array.from({ length: high - low + 1 }, (_, step) => step + low)
    .filter(n => n % 10 === digit && found!.every(d => n % d === 0));
  if (!expected.length) await page.locator("#solutions-none").press("Space");
  for (const n of expected.toReversed()) {
    const input = page.locator("#solutions-number");
    await input.fill(String(n));
    await input.press("Enter");
  }
  await press(page, "solutions-check");
  await expect(page.locator(".sl-success")).toBeVisible();
  await expect(overlap).toBeVisible();
  await expect(contrast).toHaveCount(0);
  const passing = task.locator('.sl-row[data-pass="true"]');
  await expect(passing).toHaveCount(expected.length);
  expect(await passing.evaluateAll(rows => rows.map(row => Number(row.getAttribute("data-value"))))).toEqual(expected);
  await uk(page);
  await ready(page);
  await page.reload();
  await expect(overlap).toBeVisible();
  expect(await passing.evaluateAll(rows => rows.map(row => Number(row.getAttribute("data-value"))))).toEqual(expected);
});
