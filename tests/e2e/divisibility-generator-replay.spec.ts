import { expect, test, type Page } from "@playwright/test";
import { chooseActivity, configureRound } from "./workbook-controls";

const press = (page: Page, id: string) => page.locator("#" + id).press("Enter");
const ready = (page: Page) => expect(page.locator('[data-save-state="ready"]')).toBeVisible();

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("math-for-kids.language", "en"));
  await page.goto("practice/divisibility/");
  await ready(page);
});

async function reload(page: Page) {
  await ready(page);
  await page.reload();
  await ready(page);
}

test("D18 D4 remembers which identical zero tile was used in each retained round", async ({ page }) => {
  await chooseActivity(page, "build");
  await configureRound(page, () => page.locator("#lab-topic").selectOption("8")); // 100
  const tray = page.locator(".lab-tile");
  const pool = () => tray.evaluateAll(list => list.map(tile => tile.getAttribute("data-digit")!));

  async function draft(last: boolean) {
    for (let i = 0; i < 6; i++) {
      await expect(page.locator(".dv-lab")).toHaveAttribute("data-index", String(i));
      const digits = await pool();
      if (digits.indexOf("0") !== digits.lastIndexOf("0")) {
        const first = digits.findIndex(d => d !== "0");
        const zero = last ? digits.lastIndexOf("0") : digits.indexOf("0");
        await expect(tray.nth(zero)).toBeDisabled();
        await tray.nth(first).press("Space");
        await tray.nth(zero).press("Space");
        await ready(page);
        return { digits, first, zero, index: i };
      }
      if (i < 5) await press(page, "lab-next");
    }
    throw new Error("No repeated zero in the six D4 positions for 100");
  }
  async function verify(saved: Awaited<ReturnType<typeof draft>>) {
    await reload(page);
    await expect(page.locator(".dv-lab")).toHaveAttribute("data-index", String(saved.index));
    expect(await pool()).toEqual(saved.digits);
    await expect(page.locator(".lab-number")).toHaveAttribute("data-value", saved.digits[saved.first] + "0");
    const selected = await tray.evaluateAll(list => list.map(el => el.getAttribute("aria-pressed")));
    expect(selected).toEqual(saved.digits.map((_, i) => String(i === saved.first || i === saved.zero)));
  }
  const earlier = await draft(true);
  await press(page, "lab-new");
  const later = await draft(false);
  await verify(later);
  await press(page, "lab-swap");
  await verify(earlier);
  await press(page, "lab-swap");
  await verify(later);
});

test("D18 D8 a saved empty set stays distinct from a typed zero in the other round", async ({ page }) => {
  await chooseActivity(page, "solutions");
  const none = page.locator("#solutions-none");
  const number = page.locator("#solutions-number");
  const task = page.locator(".sl-task");
  await press(page, "solutions-next");
  await expect(task).toHaveAttribute("data-low", "1345");
  await expect(task).toHaveAttribute("data-high", "1403");
  await press(page, "solutions-none");
  await press(page, "solutions-new");
  await number.fill("0");
  const bounds = await task.evaluate(el => [el.dataset.low, el.dataset.high]);
  for (const [step, empty] of [false, true, false].entries()) {
    if (step > 0) await press(page, "solutions-swap");
    await reload(page);
    await expect(none).toHaveAttribute("aria-pressed", String(empty));
    await expect(number).toHaveValue(empty ? "" : "0");
    expect(await task.evaluate(el => [el.dataset.low, el.dataset.high])).toEqual(empty ? ["1345", "1403"] : bounds);
    await expect(page.locator(".sl-work")).toHaveCount(0);
  }
});
