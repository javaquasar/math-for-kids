import { expect, test, type Page } from "@playwright/test";

const route = "practice/divisibility/";
const languages = {
  en: ["English", "Change language, English", "Apply"],
  uk: ["Українська", "Змінити мову, Українська", "Застосувати"],
  ru: ["Русский", "Сменить язык, Русский", "Применить"],
} as const;
type Locale = keyof typeof languages;
const sixDirections = ["en", "uk", "en", "ru", "uk", "ru", "en"] as const;
const digits = Array.from({ length: 10 }, (_, n) => n);
const ready = (page: Page) => expect(page.locator('[data-save-state="ready"]')).toBeVisible();
const press = (page: Page, id: string) => page.locator("#" + id).press("Enter");
const proof = (page: Page) => page.locator(".dv-digit-proof");
const grid = (page: Page) => proof(page).locator(":scope > details");
const reveal = (page: Page) => page.getByRole("button", { name: "Show the solution", exact: true }).press("Enter");

async function english(page: Page) {
  await page.addInitScript(() => {
    if (!localStorage.getItem("math-for-kids.language")) localStorage.setItem("math-for-kids.language", "en");
  });
}

async function switchLanguage(page: Page, from: Locale, to: Locale) {
  await page.getByRole("button", { name: languages[from][1], exact: true }).press("Enter");
  const chooser = page.getByRole("dialog");
  await chooser.getByRole("radio", { name: languages[to][0], exact: true }).press("Space");
  await chooser.getByRole("button", { name: languages[from][2], exact: true }).press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", to);
}

async function seed(page: Page, slices: Record<string, unknown>) {
  await english(page);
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

async function evidence(page: Page) {
  await ready(page);
  return page.evaluate(() => new Promise<unknown>((resolve, reject) => {
    const request = indexedDB.open("math-for-kids");
    request.onerror = () => reject(request.error);
    request.onupgradeneeded = () => request.transaction?.abort();
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction(["state", "attempts", "pending"]);
      const profile = tx.objectStore("state").get("profile");
      const attempts = tx.objectStore("attempts").count();
      const pending = tx.objectStore("pending").count();
      tx.oncomplete = () => {
        db.close();
        resolve({ attempts: attempts.result, pending: pending.result, review: profile.result?.review ?? null });
      };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  }));
}

async function auditDigits(page: Page, pattern: string, divisors: number[], original?: number[]) {
  await expect(proof(page)).toBeVisible();
  const prior = proof(page).locator("[data-original-digits]");
  if (original) await expect(prior).toHaveAttribute("data-original-digits", original.join(","));
  else await expect(prior).toHaveCount(0);
  const table = grid(page);
  if ((await table.getAttribute("open")) === null) await table.locator(":scope > summary").press("Enter");
  await expect(table.locator("[data-candidate]")).toHaveCount(10);
  if (!original) await expect(table.locator("[data-choice]")).toHaveCount(0);
  for (const n of digits) {
    const outcome = n === 0 && pattern.startsWith("?") ? "leading" :
      divisors.every(d => Number(pattern.replaceAll("?", String(n))) % d === 0) ? "pass" : "fail";
    const row = table.locator(`[data-candidate="${n}"]`);
    await expect(row).toHaveAttribute("data-outcome", outcome);
    if (original) await expect(row).toHaveAttribute("data-choice", original.includes(n) ? "yes" : "no");
  }
}

test("D13 D1 keeps the original digit set, including misses, through every language change and reload", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await seed(page, { "divisibility-book-v2": { topic: 16, mode: "all", level: 1, seed: 1, groups: {} } });
  await page.addStyleTag({ content: "html { font-size: 200% !important }" });
  const before = await evidence(page);
  const prompt = page.locator(".dv-numeral");
  await expect(prompt).toContainText("6?98");
  for (const n of [0, 1, 7]) await page.locator(".dv-choices").getByRole("button", { name: String(n), exact: true }).press("Space");
  await expect(proof(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Check", exact: true }).press("Enter");
  await expect(page.locator(".dv-retry")).toBeVisible();
  await expect(proof(page)).toHaveCount(0);
  await reveal(page);
  await expect(grid(page).locator('[data-candidate="4"]')).toBeHidden();
  await auditDigits(page, "6?98", [2, 3], [0, 1, 7]);
  const four = grid(page).locator('[data-candidate="4"]');
  const equation = four.getByText("6 + 4 + 9 + 8 = 27", { exact: false });
  await expect(equation).toBeHidden();
  await four.locator("summary").press("Enter");
  await expect(equation).toBeVisible();
  for (let i = 1; i < sixDirections.length; i++) {
    await switchLanguage(page, sixDirections[i - 1], sixDirections[i]);
    if (i === 1) {
      await ready(page);
      await page.reload();
      await expect(page.locator("html")).toHaveAttribute("lang", "uk");
      await page.addStyleTag({ content: "html { font-size: 200% !important }" });
    }
    await auditDigits(page, "6?98", [2, 3], [0, 1, 7]);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
  await ready(page);
  await page.reload();
  await auditDigits(page, "6?98", [2, 3], [0, 1, 7]);
  await page.getByRole("button", { name: "Try again", exact: true }).press("Enter");
  await expect(proof(page)).toHaveCount(0);
  for (const n of [1, 4, 7]) await page.locator(".dv-choices").getByRole("button", { name: String(n), exact: true }).press("Space");
  await page.getByRole("button", { name: "Check", exact: true }).press("Enter");
  await auditDigits(page, "6?98", [2, 3], [1, 4, 7]);
  expect(await evidence(page)).toEqual(before);
});

for (const variant of [
  { title: "leading zero", topic: 0, index: 2, divisors: [2], worked: false },
  { title: "all ten digits", topic: 0, index: 1, divisors: [2], worked: false },
  { title: "linked legacy gaps", topic: 19, index: 3, divisors: [4, 6], worked: true },
]) {
  test(`D13 D1 accounts for ${variant.title}`, async ({ page }) => {
    const { topic, index, divisors, worked } = variant;
    await seed(page, {
      "divisibility-position-v1": { topic, mode: "all", index },
      [`divisibility-v1/${divisors.join("-")}/all/${index}`]: {
        choices: worked ? [2] : [], input: "", phase: worked ? "worked" : "open", hint: false,
      },
    });
    const pattern = (await page.locator(".dv-numeral").innerText()).replace(/\s/g, "");
    if (topic === 19) expect(pattern).toBe("5?3?");
    if (index === 2) expect(pattern).toMatch(/^\?\d{3}$/);
    if (!worked) await reveal(page);
    await auditDigits(page, pattern, divisors, worked ? undefined : []);
    if (index === 1) await expect(grid(page).locator('[data-outcome="pass"]')).toHaveCount(10);
  });
}

test("D13 D2 keeps the first prediction locked until another number and preserves the practice draft", async ({ page }) => {
  await english(page);
  await page.addInitScript(() => {
    const random = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = values => {
      if (values instanceof Uint8Array && values.length === 1) {
        values[0] = 0;
        return values;
      }
      return random(values);
    };
  });
  await page.goto(route);
  await press(page, "dv-settings");
  await page.locator(".dv-selectors select").first().selectOption({ value: "9" });
  await press(page, "dv-apply");
  const numeral = await page.locator(".dv-numeral").getAttribute("aria-label");
  const picked = page.locator(".dv-choices button").first();
  await picked.press("Space");
  await ready(page);
  const before = await evidence(page);
  await press(page, "dv-learn");
  await press(page, "dv-try");
  await expect(page.locator(".dv-predict-number")).toHaveText("9124");
  await page.locator("#dv-yes").press("Space");
  await expect(page.locator(".dv-outcome")).toHaveAttribute("data-correct", "false");
  await expect(page.locator(".dv-outcome")).toBeFocused();
  await expect(page.locator("#dv-yes")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#dv-yes")).toBeDisabled();
  await expect(page.locator("#dv-no")).toBeDisabled();
  await press(page, "dv-another");
  await expect(page.locator(".dv-predict-number")).not.toHaveText("9124");
  for (const id of ["#dv-yes", "#dv-no"]) {
    await expect(page.locator(id)).toBeEnabled();
    await expect(page.locator(id)).toHaveAttribute("aria-pressed", "false");
  }
  await expect(page.locator(".dv-outcome")).toHaveCount(0);
  await press(page, "dv-return");
  await expect(page.locator(".dv-numeral")).toHaveAttribute("aria-label", numeral!);
  await expect(picked).toHaveAttribute("aria-pressed", "true");
  expect(await evidence(page)).toEqual(before);
});

async function openFollowUp(page: Page) {
  await press(page, "dv-activities");
  await press(page, "dv-mixed");
  for (const d of [2, 3, 6]) await page.locator(`.mx-option[data-divisor="${d}"]`).press("Space");
  await press(page, "mixed-explain");
  await page.locator('.mx-rule[data-rule="15"]').press("Space");
  await press(page, "mixed-check");
  await press(page, "followup-start");
  await expect(page.locator(".fu-task")).toHaveAttribute("data-number", "9756");
}

type Prediction = "yes" | "no" | "blank";
async function compare(page: Page, predictions: readonly Prediction[]) {
  const comparison = page.locator(".fu-comparison");
  for (const divisor of [3, 4, 5]) await expect(comparison).toContainText(new RegExp(`\\b${divisor}\\b`));
  for (const [index, divisor] of [12, 15].entries()) {
    const row = page.locator(`.fu-row[data-divisor="${divisor}"]`);
    await expect(row.locator("[data-prediction]")).toHaveAttribute("data-prediction", predictions[index]);
    const result = 9756 % divisor === 0 ? "yes" : "no";
    await expect(row.locator("[data-result]")).toHaveAttribute("data-result", result);
  }
}

for (const variant of [
  ["reversed", "no", "yes"],
  ["one wrong", "yes", "yes"],
  ["both right", "yes", "no"],
  ["partial", "no", "blank"],
  ["blank", "blank", "blank"],
] as const) {
  test(`D13 D10 explains ${variant[0]} predictions without rewriting a No`, async ({ page }) => {
    await english(page);
    await page.goto(route);
    await openFollowUp(page);
    const before = await evidence(page);
    const predictions = variant.slice(1) as Prediction[];
    for (const [i, d] of [12, 15].entries()) if (predictions[i] !== "blank") {
      await page.locator(`.fu-test[data-divisor="${d}"] [data-answer="${predictions[i]}"]`).press("Space");
    }
    await expect(page.locator(".fu-work")).toHaveCount(0);
    await press(page, "followup-check");
    if (variant[0] === "both right") {
      await expect(page.locator(".fu-success")).toBeVisible();
    } else {
      await expect(page.locator(".fu-retry")).toBeFocused();
      await expect(page.locator(".fu-work")).toHaveCount(0);
      await press(page, "followup-reveal");
      await expect(page.locator(".fu-guided")).toBeVisible();
    }
    await compare(page, predictions);
    if (variant[0] === "partial") {
      for (let i = 1; i < sixDirections.length; i++) {
        await switchLanguage(page, sixDirections[i - 1], sixDirections[i]);
        if (i === 1) {
          await ready(page);
          await page.reload();
          await expect(page.locator("html")).toHaveAttribute("lang", "uk");
        }
        await compare(page, predictions);
      }
      await ready(page);
      await page.reload();
      await compare(page, predictions);
    }
    await expect(page.locator(".fu-offer")).toHaveCount(0);
    await press(page, "followup-back");
    await expect(page.locator(".mx-task")).toHaveAttribute("data-number", "4314");
    await expect(page.locator('.mx-rule[data-rule="15"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".fu-offer")).toHaveCount(0);
    expect(await evidence(page)).toEqual(before);
  });
}
