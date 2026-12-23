import { expect, test } from "@playwright/test";

const copy = {
  en: { field: "Your word", check: "Check", slip: "remaindr", term: "remainder", note: "Almost. Check the spelling.", done: "You got it!",
    hint: "Get a hint", why: "Show why", next: "Try another", after: "After one more round" },
  uk: { field: "Твоє слово", check: "Перевірити", slip: "остачя", term: "остача", note: "Майже! Перевір, як пишеться.", done: "Є!",
    hint: "", why: "", next: "", after: "" },
  ru: { field: "Твоё слово", check: "Проверить", slip: "астаток", term: "остаток", note: "Почти! Проверь, как пишется.", done: "Есть!",
    hint: "", why: "", next: "", after: "" },
} as const;

for (const locale of ["en", "uk", "ru"] as const) {
  test(`one wrong letter keeps the ${locale} answer open and records nothing`, async ({ page }) => {
    await page.addInitScript(value => localStorage.setItem("math-for-kids.language", value), locale);
    await page.goto("review/C06/");
    const text = copy[locale];
    const field = page.locator("#text");
    await field.fill(text.slip);
    await page.locator("#check").click();
    await expect(page.getByRole("alert")).toHaveText(text.note);
    await expect(field).toBeFocused();
    await expect(field).toHaveValue(text.slip);
    await expect(page.locator("main")).not.toContainText(text.term);
    const count = () => page.evaluate(() => new Promise<string[]>(resolve => {
      const open = indexedDB.open("math-for-kids");
      open.onsuccess = () => {
        const read = open.result.transaction("attempts").objectStore("attempts").getAll();
        read.onsuccess = () => { open.result.close(); resolve(read.result.map(row => row.decision.outcome)); };
      };
    }));
    expect(await count()).toEqual([]);
    await field.fill(text.term);
    await expect(page.getByRole("alert")).toHaveCount(0);
    await page.locator("#check").click();
    await expect(page.locator("#text")).toHaveCount(0);
    expect(await count()).toEqual(["independent"]);
  });
}

test("C04 K accepts stopping and shows only the finished arrangement", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("math-for-kids.language", "en"));
  await page.goto("review/C04/");
  for (let i = 0; i < 6; i++) {
    await page.locator("#hint").click();
    await page.locator("#reveal").click();
    await page.getByRole("button", { name: "Try another", exact: true }).click();
  }
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Can we stop sharing these 14 oranges?");
  await page.locator("#stop").check();
  await page.locator("#check").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("You got it!");
  await expect(page.locator(".card-frame")).toHaveCount(1);
  await expect(page.locator(".card-bound")).toHaveText("4 < 5");
});

test("C05 asks how many to remove and then how many to add", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("math-for-kids.language", "en"));
  await page.goto("review/C05/");
  for (let i = 0; i < 6; i++) {
    await page.locator("#hint").click();
    await page.locator("#reveal").click();
    await page.getByRole("button", { name: "Try another", exact: true }).click();
  }
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toContainText("smallest number of oranges to take away");
  await page.getByRole("textbox", { name: "Your answer", exact: true }).fill("2");
  await page.locator("#check").click();
  await expect(heading).toHaveText("You got it!");
  await page.getByRole("button", { name: "Try another", exact: true }).click();
  await expect(heading).toContainText("smallest number of oranges to add");
  await page.locator("#text").fill("1");
  await page.locator("#check").click();
  await expect(page.getByText("That is how many are left outside. How many more would one full round need?")).toBeVisible();
});
