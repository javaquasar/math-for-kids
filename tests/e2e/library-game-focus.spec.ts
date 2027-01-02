import { existsSync } from "node:fs";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, switchLanguage, type Locale } from "./workshop-controls";

const route = "practice/library/";
const locales = ["en", "uk", "ru"] as const;
const IDs = ["M013", "M119"] as const;
type ID = typeof IDs[number];
const good = { M013: "2", M119: "3" };
const labels = {
  en: { opening: /first move/iu, reply: /other player takes/iu, missing: /what is your reply/iu, illegal: /pile has only 1/iu },
  uk: { opening: /перший хід/iu, reply: /інший гравець бере/iu, missing: /що тоді візьмеш/iu, illegal: /залишилось тільки 1/iu },
  ru: { opening: /первый ход/iu, reply: /другой игрок берёт/iu, missing: /что тогда возьмёшь/iu, illegal: /осталось только 1/iu },
};
const L = (page: Page, id: string) => page.locator("#library-" + id);
const game = (page: Page, id: string) => L(page, "game-" + id);
const controls = (page: Page) => page.locator('#library-game-work select[id^="library-game-"]');
const moveLog = (page: Page) => game(page, "move-log").locator("li");
const status = (page: Page) => game(page, "strategy-feedback");
const check = (page: Page) => game(page, "check");
const press = (loc: Locator, touch: boolean) => touch ? loc.tap() : loc.press("Enter");
const open = (page: Page, id: ID, touch: boolean) => press(L(page, "item-" + id), touch);
const invalid = (page: Page) => page.locator("#library-game-work select[aria-invalid=true]");
const hint = (page: Page) => L(page, "hint");

async function start(page: Page, locale: Locale, id: ID, touch: boolean) {
  await startLocale(page, locale);
  expect((await page.goto(route))?.status()).toBe(200);
  await ready(page);
  if (touch) {
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await expect(page.locator("html")).toHaveCSS("font-size", "32px");
  }
  await L(page, "search").fill(id);
  await open(page, id, touch);
  await expect(L(page, "question")).toBeFocused();
  await expect(L(page, "question")).toContainText(id);
  await L(page, "answer").fill("4");
  await press(page.getByRole("button", { name: libraryWords(locale).hint, exact: true }), touch);
  await press(game(page, "toggle"), touch);
  await press(game(page, "take-2"), touch);
  await expect(game(page, "line-status")).toHaveAttribute("data-remaining", "16");
  await expect(moveLog(page)).toHaveCount(1);
}
async function savedWork(page: Page, options: readonly string[], localHint: string) {
  expect(await controls(page).evaluateAll(items => items.map(el => (el as HTMLSelectElement).value))).toEqual(options);
  await expect(hint(page)).toHaveText(localHint);
  await expect(L(page, "answer")).toHaveValue("4");
  await expect(L(page, "feedback")).toBeEmpty();
  await expect(L(page, "solution-heading")).toHaveCount(0);
  await expect(game(page, "line-status")).toHaveAttribute("data-remaining", "16");
  await expect(moveLog(page)).toHaveCount(1);
  await expect(moveLog(page).first()).toHaveAttribute("data-amount", "2");
}
async function verifyError(page: Page, locale: Locale, result: string, field: string, touch: boolean) {
  const target = game(page, field);
  await press(check(page), touch);
  expect(await target.evaluate(el => document.activeElement === el)).toBe(true);
  await expect(target).toBeFocused();
  await expect(status(page)).toHaveAttribute("data-result", result);
  await expect(status(page)).toHaveAttribute("aria-atomic", "true");
  await expect(status(page)).toHaveAttribute("role", "status");
  await expect(target).toHaveAttribute("aria-invalid", "true");
  await expect(invalid(page)).toHaveCount(1);
  const desc = (await status(page).innerText()).trim();
  await expect(target).toHaveAttribute("aria-describedby", "library-game-strategy-feedback");
  await expect(target).toHaveAccessibleDescription(desc);
  const nearby = target.locator("../..").locator(".wb-field-error");
  await expect(nearby).toHaveText(desc);
  await expect(nearby).toHaveAttribute("aria-hidden", "true");
  await expect(nearby).toBeVisible();
  await expect(target).toHaveAccessibleName(field === "opening" ? labels[locale].opening : labels[locale].reply);
  expect(desc).toMatch(result === "missing-opening" ? labels[locale].opening : result === "missing-reply" ? labels[locale].missing : labels[locale].illegal);
}
async function metrics(page: Page, field: string, info: TestInfo, file: string) {
  await page.evaluate(async () => { await document.fonts.ready; });
  const data = await game(page, field).evaluate(target => {
    const box = target.getBoundingClientRect();
    const label = target.closest("label")!;
    const message = document.getElementById("library-game-strategy-feedback")!;
    const visible = (el: Element) => {
      const rect = el.getBoundingClientRect();
      return rect.width > 3 && rect.height > 3 && rect.left >= 0 && rect.right <= innerWidth + 1 && rect.top >= -1 && rect.bottom <= innerHeight + 1;
    };
    const localReason = label.closest(".library-game-plan-field")?.querySelector(".wb-field-error");
    return { width: innerWidth, height: innerHeight, scrollWidth: document.documentElement.scrollWidth,
      targetVisible: visible(target), labelVisible: visible(label), targetWidth: box.width, targetHeight: box.height,
      primaryVisible: visible(message), localReason: localReason?.textContent ?? null, localVisible: !!localReason && visible(localReason) };
  });
  await info.attach(file + ".json", { body: JSON.stringify(data), contentType: "application/json" });
  await page.screenshot({ path: info.outputPath(file + ".png") });
  expect(data.targetVisible).toBe(true);
  expect(data.labelVisible).toBe(true);
  expect(data.localVisible).toBe(true);
  expect(data.primaryVisible).toBe(false);
  expect(data.targetWidth).toBeGreaterThanOrEqual(44);
  expect(data.targetHeight).toBeGreaterThanOrEqual(44);
  expect(data.scrollWidth).toBeLessThanOrEqual(data.width);
  return data;
}
async function plan(page: Page, opening: string, replies: readonly string[]) {
  await game(page, "opening").selectOption(opening);
  for (const [index, reply] of replies.entries()) await game(page, `reply-${index + 1}`).selectOption(reply);
}
async function completed(page: Page, result: "loss" | "guaranteed", touch: boolean) {
  if (touch) {
    await check(page).focus();
    await check(page).tap();
  } else await check(page).press("Enter");
  await expect(check(page)).toBeFocused();
  await expect(status(page)).toHaveAttribute("data-result", result);
  await expect(invalid(page)).toHaveCount(0);
  await expect(game(page, "work").locator(".wb-field-error")).toHaveCount(0);
  await expect(page.locator('#library-game-work select[aria-describedby="library-game-strategy-feedback"]')).toHaveCount(0);
  await expect(game(page, "reflection")).toHaveCount(result === "guaranteed" ? 1 : 0);
  await expect(game(page, "strategy-trace")).toHaveCount(result === "loss" ? 1 : 0);
}
async function probe(page: Page, locale: Locale, id: ID, touch: boolean, info: TestInfo) {
  await start(page, locale, id, touch);
  const baseline = await getEvidence(page);
  const localHint = await hint(page).innerText();
  await verifyError(page, locale, "missing-opening", "opening", touch);
  await verifyError(page, locale, "missing-opening", "opening", touch);
  await savedWork(page, ["", "", "", "", ""], localHint);
  const first = ["", "", "", "", "1"];
  await plan(page, first[0], first.slice(1));
  await verifyError(page, locale, "missing-opening", "opening", touch);
  await savedWork(page, first, localHint);
  await verifyError(page, locale, "missing-opening", "opening", touch);
  const file = (state: string) => `w63-${locale}-${id}-${touch ? "320" : "wide"}-${state}`;
  await metrics(page, "opening", info, file("missing-opening"));

  await plan(page, good[id], ["", "", "", ""]);
  await verifyError(page, locale, "missing-reply", "reply-4", touch);
  const partial = [good[id], "4", "3", "", ""];
  await plan(page, partial[0], partial.slice(1));
  await verifyError(page, locale, "missing-reply", "reply-4", touch);
  await savedWork(page, partial, localHint);
  await metrics(page, "reply-4", info, file("missing-reply"));
  if (!touch) {
    const complementary = ["4", "3", "2", "1"];
    await plan(page, good[id], complementary);
    for (const [index, value] of complementary.entries()) {
      const selector = game(page, `reply-${index + 1}`);
      await selector.selectOption("");
      await verifyError(page, locale, "missing-reply", `reply-${index + 1}`, false);
      const remainingReplies = [...complementary];
      remainingReplies[index] = "";
      await savedWork(page, [good[id], ...remainingReplies], localHint);
      await selector.selectOption(value);
      await expect(status(page)).toBeEmpty();
      await completed(page, "guaranteed", false);
    }
  }

  const illegal = ["1", "4", "3", "2", "1"];
  await plan(page, illegal[0], illegal.slice(1));
  await verifyError(page, locale, "illegal-reply", "reply-1", touch);
  await savedWork(page, illegal, localHint);
  const trace = game(page, "strategy-trace").locator("li");
  await expect(trace.last()).toHaveAttribute("data-remaining", "1");
  expect(await trace.evaluateAll(items => items.map(el => Number(el.getAttribute("data-amount"))))).toEqual([1, 1, 4, 1, 4, 1, 4, 1]);
  await metrics(page, "reply-1", info, file("illegal-reply"));

  if (id === "M013") {
    await plan(page, "3", ["4", "", "", ""]);
    await completed(page, "loss", touch);
  }
  await plan(page, id === "M013" ? "3" : "2", ["4", "3", "2", "1"]);
  await completed(page, "loss", touch);
  await expect(trace.last()).toHaveAttribute("data-remaining", "0");
  await plan(page, good[id], ["4", "3", "2", "1"]);
  await completed(page, "guaranteed", touch);
  await savedWork(page, [good[id], "4", "3", "2", "1"], localHint);
  expect(await getEvidence(page)).toEqual(baseline);
}

test.use({ reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The optional problem library is absent.");

for (const locale of locales) for (const id of IDs) {
  test(`W63 ${id} routes the keyboard to the verdict field in ${locale}`, async ({ page }, info) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await probe(page, locale, id, false, info);
  });
}

test.describe("W63 320px and 200% emulated touch", () => {
  test.use({ viewport: { width: 320, height: 680 }, hasTouch: true, isMobile: true });
  for (const locale of locales) for (const id of IDs) {
    test(`W63 ${id} focuses and shows the verdict field after tap in ${locale}`, async ({ page }, info) => {
      await probe(page, locale, id, true, info);
    });
  }
});

for (const [locale, other, id] of [["en", "uk", "M013"], ["uk", "ru", "M119"], ["ru", "en", "M013"]] as const) {
  test(`W63 ${id} navigation, editing and undo never replay focus in ${locale}`, async ({ page }) => {
    await start(page, locale, id, false);
    await plan(page, "1", ["4", "3", "2", "1"]);
    await verifyError(page, locale, "illegal-reply", "reply-1", false);
    await game(page, "reply-1").selectOption("3");
    await expect(status(page)).toBeEmpty();
    await press(game(page, "undo"), false);
    await expect(game(page, "undo")).toBeFocused();
    await expect(status(page)).toBeEmpty();
    await expect(game(page, "reply-1")).toHaveValue("4");
    await verifyError(page, locale, "illegal-reply", "reply-1", false);
    await press(game(page, "take-1"), false);
    await expect(game(page, "take-1")).toBeFocused();
    await expect(status(page)).toHaveAttribute("data-result", "illegal-reply");
    await press(game(page, "undo"), false);
    await expect(game(page, "undo")).toBeFocused();
    await expect(status(page)).toHaveAttribute("data-result", "illegal-reply");
    await expect(moveLog(page)).toHaveCount(1);
    const focusNeutral = async () => {
      expect(await page.evaluate(() => (document.activeElement?.id ?? "").startsWith("library-game-reply-") ||
        document.activeElement?.id === "library-game-opening")).toBe(false);
    };
    await press(game(page, "toggle"), false);
    await press(game(page, "toggle"), false);
    await expect(game(page, "toggle")).toBeFocused();
    await expect(status(page)).toHaveAttribute("data-result", "illegal-reply");
    await switchLanguage(page, locale, other);
    await expect(status(page)).toHaveAttribute("data-result", "illegal-reply");
    await expect(status(page)).toContainText(labels[other].illegal);
    await focusNeutral();
    await ready(page);
    expect((await page.reload())?.status()).toBe(200);
    await ready(page);
    await expect(L(page, "question")).toContainText(id);
    await expect(status(page)).toHaveAttribute("data-result", "illegal-reply");
    await focusNeutral();
    await savedWork(page, ["1", "4", "3", "2", "1"], await hint(page).innerText());
    await verifyError(page, other, "illegal-reply", "reply-1", false);
    await press(game(page, "take-1"), false);
    await expect(game(page, "take-1")).toBeFocused();
    await expect(status(page)).toHaveAttribute("data-result", "illegal-reply");
    await press(game(page, "reset"), false);
    await expect(game(page, "reset")).toBeFocused();
    await expect(status(page)).toBeEmpty();
    await expect(game(page, "opening")).toHaveValue("");
  });
}
