import { expect, test, type Page } from "@playwright/test";
import { configureRound } from "./workbook-controls";

const path = "practice/divisibility/";
const ready = (page: Page) => expect(page.locator('[data-save-state="ready"]')).toBeVisible();
const numeral = (page: Page) => page.locator(".dv-numeral").innerText().then(text => text.replace(/\s/g, ""));
const next = (page: Page) => page.locator(".dv-nav button").last().click();
const previous = (page: Page) => page.locator(".dv-nav button").first().click();
const check = (page: Page) => page.locator(".dv-actions button").first().click();
const choice = (page: Page, n: number) => page.locator(".dv-choices").getByRole("button", { name: String(n), exact: true });
const level = (page: Page) => page.locator("select#dv-level, #dv-level select");

function completingDigits(pattern: string, divisors: number[]) {
  return Array.from({ length: 10 }, (_, n) => n).filter(n => {
    if (n === 0 && pattern.startsWith("?")) return false;
    const completed = Number(pattern.replaceAll("?", String(n)));
    return divisors.every(d => completed % d === 0);
  });
}

async function unscored(page: Page) {
  expect(await page.evaluate(() => new Promise<unknown>((resolve, reject) => {
    const open = indexedDB.open("math-for-kids");
    open.onupgradeneeded = () => open.transaction?.abort();
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction(["state", "attempts"]);
      const profile = tx.objectStore("state").get("profile");
      const attempts = tx.objectStore("attempts").count();
      tx.oncomplete = () => {
        const { order, skills, round } = profile.result.review;
        db.close();
        resolve({ attempts: attempts.result, order, skills, round });
      };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  }))).toEqual({ attempts: 0, order: 0, skills: {}, round: null });
}

for (const [locale, title, workbookTitle, rule, yes, no] of [
  ["en", "Divisibility tests", "Math for Kids", "The last digit", "Yes", "No"],
  ["uk", "Ознаки подільності", "Математика для дітей", "Остання цифра", "Так", "Ні"],
  ["ru", "Признаки делимости", "Математика для детей", "Последняя цифра", "Да", "Нет"],
]) {
  test(locale + " opens single-language practice and restores a grouped puzzle", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.addInitScript(active => localStorage.setItem("math-for-kids.language", active), locale);
    await page.goto("practice/");
    await page.locator("#divisibility-link").press("Enter");
    const heading = page.getByRole("heading", { level: 1, name: title, exact: true });
    await expect(heading).toBeVisible();
    await expect(heading).toBeFocused();
    await expect(page).toHaveTitle(`${title} · ${workbookTitle}`);
    await expect(page.locator(".dv-work")).toHaveCount(0);
    const start = await numeral(page);
    const divisible = Number(start) % 2 === 0;
    const buttons = page.locator(".dv-actions button");
    await buttons.first().click();
    await expect(page.locator(".dv-retry")).toBeVisible();
    await page.getByRole("button", { name: divisible ? no : yes, exact: true }).click();
    await buttons.first().click();
    await expect(page.locator(".dv-retry")).toBeVisible();
    await buttons.nth(1).click();
    await expect(page.locator("#dv-hints")).toContainText(rule);
    await page.getByRole("button", { name: divisible ? yes : no, exact: true }).press("Space");
    await buttons.first().click();
    await expect(page.locator(".dv-ok")).toBeFocused();
    await expect(page.locator(".dv-work")).toContainText(start);
    const selects = page.locator(".dv-selectors select");
    await page.locator("#dv-settings").press("Enter");
    await level(page).selectOption("3");
    await selects.first().selectOption({ value: "19" });
    await selects.last().selectOption("all");
    const ds = ((await selects.first().locator("option:checked").innerText()).match(/\d+/g) ?? []).map(Number);
    await page.locator("#dv-apply").press("Enter");
    for (let i = 0; i < 3; i++) await next(page);
    expect(await page.locator(".dv-slot").count()).toBeGreaterThanOrEqual(2);
    const pattern = await numeral(page);
    expect(ds).toEqual([4, 6]);
    const valid = completingDigits(pattern, ds);
    expect(valid.length).toBeGreaterThan(0);
    const wrong = Array.from({ length: 10 }, (_, n) => n).find(n => !(n === 0 && pattern.startsWith("?")) && !valid.includes(n))!;
    await choice(page, wrong).press("Enter");
    await ready(page);
    await page.reload();
    await expect(page.locator(".dv-choices [aria-pressed=true]")).toHaveText(String(wrong));
    await buttons.first().click();
    await expect(page.locator(".dv-retry")).toBeVisible();
    await buttons.last().click();
    for (const digit of valid) await expect(page.locator(".dv-work")).toContainText(pattern.replaceAll("?", String(digit)));
    await expect(page.locator(".dv-choices [aria-pressed=true]")).toHaveText(valid.map(String));
    await page.setViewportSize({ width: 320, height: 640 });
    await page.addStyleTag({ content: "html { font-size: 200% !important }" });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.locator("#back").click();
    await expect(page.locator("#divisibility-link")).toBeVisible();
  });
}

test("complete sets, one witness and the smallest increase are different checks", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("math-for-kids.language", "en"));
  await page.goto(path);
  const selects = page.locator(".dv-selectors select");
  const choices = page.locator(".dv-choices button");
  await configureRound(page, async () => {
    await selects.first().selectOption({ value: "3" });
    await selects.last().selectOption("one");
  });
  const witness = completingDigits(await numeral(page), [3]);
  expect(witness.length).toBeGreaterThan(1);
  await choice(page, witness[1]).click();
  await check(page);
  await expect(page.locator(".dv-ok")).toBeVisible();
  await configureRound(page, () => selects.last().selectOption("pick"));
  let values = (await choices.allTextContents()).map(Number);
  for (let i = 0; i < 5 && values.filter(n => n % 3 === 0).length < 2; i++) {
    await next(page);
    values = (await choices.allTextContents()).map(Number);
  }
  const valid = values.filter(n => n % 3 === 0);
  expect(valid.length).toBeGreaterThanOrEqual(2);
  await choices.nth(values.indexOf(valid[0])).click();
  await check(page);
  await expect(page.locator(".dv-retry")).toContainText("What else");
  for (const n of valid.slice(1)) await choices.nth(values.indexOf(n)).click();
  await check(page);
  await expect(page.locator(".dv-line")).toHaveCount(4);
  await configureRound(page, () => selects.last().selectOption("add"));
  const increments: number[] = [];
  for (let i = 0; i < 6; i++) {
    increments.push((3 - Number(await numeral(page)) % 3) % 3);
    if (i < 5) await next(page);
  }
  const nonzero = increments.findIndex(gap => gap > 0);
  const zero = increments.indexOf(0);
  expect(nonzero).toBeGreaterThanOrEqual(0);
  expect(zero).toBeGreaterThanOrEqual(0);
  for (let i = 5; i > nonzero; i--) await previous(page);
  const minimum = increments[nonzero];
  const input = page.locator(".dv-add input");
  await input.fill("-1");
  await input.press("Enter");
  await expect(page.locator(".dv-retry")).toContainText("whole number");
  await input.fill(String(minimum + 3));
  await check(page);
  await expect(page.locator(".dv-retry")).toBeVisible();
  await input.fill(String(minimum));
  await input.press("Enter");
  await expect(page.locator(".dv-ok")).toBeVisible();
  for (let i = nonzero; i !== zero; i += Math.sign(zero - nonzero)) {
    if (i < zero) await next(page);
    else await previous(page);
  }
  expect(Number(await numeral(page)) % 3).toBe(0);
  await input.fill("0");
  await check(page);
  await expect(page.locator(".dv-ok")).toBeVisible();
  await ready(page);
  await unscored(page);
});

test("Digits links to the practice route and reload preserves a revealed solution", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("math-for-kids.language", "en"));
  await page.goto("learn/digits/adding-digits/");
  await page.locator("#divisibility-link").click();
  await expect(page).toHaveURL(/\/practice\/divisibility\/$/);
  await configureRound(page, () => page.locator(".dv-selectors select").first().selectOption({ value: "14" }));
  await page.getByRole("button", { name: "Show the solution" }).click();
  await expect(page.locator(".dv-work")).toContainText("× 7");
  await ready(page);
  await page.reload();
  await expect(page.locator(".dv-work")).toContainText("× 7");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.locator(".dv-work, .dv-retry")).toHaveCount(0);
  await page.locator("#back").click();
  await expect(page).toHaveURL(/\/learn\/digits\/adding-digits\/$/);
});

test("generated rounds offer 24 topics, five modes, three levels and a reversible fresh start", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("math-for-kids.language", "en"));
  await page.goto(path);
  const selects = page.locator(".dv-selectors select");
  await page.locator("#dv-settings").press("Enter");
  await expect(selects.first().locator("option")).toHaveCount(24);
  await expect(selects.last().locator("option")).toHaveCount(5);
  await expect(level(page).locator("option")).toHaveCount(3);
  await page.locator("#dv-cancel").press("Enter");
  const items = new Set<string>();
  for (let i = 0; i < 6; i++) {
    await expect(page.locator(".dv-steps")).toContainText(`${i + 1} / 6`);
    items.add(await numeral(page));
    if (i < 5) await next(page);
  }
  expect(items.size).toBe(6);
  const evenCount = [...items].filter(value => Number(value) % 2 === 0).length;
  expect(evenCount).toBeGreaterThanOrEqual(2);
  expect(evenCount).toBeLessThanOrEqual(4);
  for (const [current, width] of [["2", 5], ["3", 6], ["1", 4]] as const) {
    await configureRound(page, () => level(page).selectOption(current));
    expect(await numeral(page)).toHaveLength(width);
  }
  const position = page.locator(".dv-steps");
  for (let i = 0; i < 5 && !(await position.innerText()).includes("1 / 6"); i++) await previous(page);
  const first = await numeral(page);
  await next(page);
  const second = await numeral(page);
  expect(second).not.toBe(first);
  await page.locator(".dv-choices button").first().press("Enter");
  await ready(page);
  const newRound = page.locator("#dv-new");
  await newRound.press("Enter");
  await expect(position).toContainText("1 / 6");
  await expect(position).toBeFocused();
  expect(await numeral(page)).not.toBe(first);
  await expect(page.locator(".dv-choices [aria-pressed=true]")).toHaveCount(0);
  await ready(page);
  await page.reload();
  await page.locator("#dv-previous-round").press("Enter");
  await expect(position).toContainText("2 / 6");
  expect(await numeral(page)).toBe(second);
  await expect(page.locator(".dv-choices [aria-pressed=true]")).toHaveText("Yes");
  await unscored(page);
});

for (const withPosition of [true, false]) {
  test(`pre-D1 ${withPosition ? "position and draft" : "draft alone"} still identify the old task`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("math-for-kids.language", "en"));
    await page.goto("revision.txt");
    await page.evaluate(position => new Promise<void>((resolve, reject) => {
      const open = indexedDB.open("math-for-kids", 10);
      open.onupgradeneeded = () => {
        const db = open.result;
        const slices = position ? {
          "divisibility-position-v1": { topic: 19, mode: "all", index: 3 },
          "divisibility-v1/4-6/all/3": { choices: [4], input: "", phase: "open", hint: false },
        } : { "divisibility-v1/2/decide/0": { choices: [0], input: "", phase: "open", hint: false } };
        db.createObjectStore("state", { keyPath: "id" }).put({ id: "profile", revision: 1, places: {}, slices,
          review: { skills: {}, evidence: {}, cues: {}, cueEvents: {}, events: {}, order: 0, round: null } });
        db.createObjectStore("attempts", { keyPath: "eventId" });
        db.createObjectStore("pending", { keyPath: "eventId" });
      };
      open.onerror = () => reject(open.error);
      open.onsuccess = () => { open.result.close(); resolve(); };
    }), withPosition);
    await page.goto(path);
    await expect(page.locator(".dv-choices [aria-pressed=true]")).toHaveText(withPosition ? "4" : "No");
    if (withPosition) {
      await expect(page.locator(".dv-steps")).toContainText("4 / 6");
      await expect(page.locator(".dv-slot")).toHaveCount(2);
      await check(page);
      await expect(page.locator(".dv-retry")).toBeVisible();
      await page.getByRole("button", { name: "Show the solution", exact: true }).press("Enter");
      await expect(page.locator(".dv-work")).toContainText("5232");
    } else {
      expect(await numeral(page)).toBe("1207");
      await check(page);
      await expect(page.locator(".dv-ok")).toBeVisible();
    }
    await ready(page);
    await page.reload();
    await expect(page.locator(".dv-work")).toContainText(withPosition ? "5232" : "1207");
    await page.locator("#dv-new").press("Enter");
    await expect(page.locator(".dv-steps")).toContainText("1 / 6");
    await expect(page.locator(".dv-work")).toHaveCount(0);
    await unscored(page);
  });
}
