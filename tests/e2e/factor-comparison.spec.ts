import { expect, test, type Page } from "@playwright/test";
import type { Profile } from "../../src/storage/learner";
import { startLocale } from "./puzzle-controls";
import { studySnapshot } from "./workbook-study";
import { ready, switchLanguage, type Locale } from "./workshop-controls";

const operations = "reference/operations/";
const factor = "reference/term/factor/";
const multiple = "reference/term/multiple/";
const cardDrafts = [["C06", "rem"], ["C11", "fac"], ["C15", "dig"]] as const;
const display = {
  en: { multiplication: "Multiplication", factor: /\bfactor\b/i, multiple: /\bmultiple\b/i, odd: /\bodd\b/i, even: /\beven\b/i },
  uk: { multiplication: "Множення", factor: /множник/i, multiple: /кратн/i, odd: /непарн/i, even: /(?:^|[^\p{L}])парн/iu },
  ru: { multiplication: "Умножение", factor: /множител/i, multiple: /кратн/i, odd: /неч[её]тн/i, even: /(?:^|[^\p{L}])ч[её]тн/iu },
};
const main = (page: Page) => page.getByRole("main");
const widget = (page: Page) => page.locator("#factor-comparison");
const diagram = (page: Page) => page.locator("#factor-comparison-diagram");
const reading = (page: Page) => page.locator("#factor-comparison-reading");
const disclosure = (page: Page) => page.locator("#factor-comparison-disclosure");
const answer = (page: Page) => page.getByRole("textbox", { name: "Your word", exact: true });
const selectTotal = (page: Page, n: number) => widget(page).locator('input[name="factor-total"][value="' + n + '"]');
const selectWidth = (page: Page, n: number) => widget(page).locator('input[name="factor-width"][value="' + n + '"]');
const consent = (page: Page, action: "Keep trying" | "Show the word") => main(page).getByRole("button", { name: action, exact: true });

async function goto(page: Page, path: string) {
  expect((await page.goto(path))?.status()).toBe(200);
  await ready(page);
}

async function start(page: Page, locale: Locale = "en") {
  await startLocale(page, locale);
  await goto(page, operations);
}

async function multiply(page: Page, locale: Locale) {
  await main(page).getByRole("radio", { name: display[locale].multiplication, exact: true }).check();
}

async function records(page: Page) {
  const [profiles, attempts, pending] = await studySnapshot(page);
  const review = (profiles as Profile[])[0]?.review;
  return { review, attempts, pending };
}

async function prepareDrafts(page: Page) {
  await startLocale(page, "en");
  for (const [id, draft] of cardDrafts) {
    await goto(page, "review/" + id + "/");
    await answer(page).fill(draft);
    await ready(page);
  }
  return records(page);
}

function assessed(state: Awaited<ReturnType<typeof records>>) {
  return {
    attempts: state.attempts, pending: state.pending,
    skills: state.review?.skills, events: state.review?.events, round: state.review?.round,
  };
}

function expectOnlyC11Help(before: Awaited<ReturnType<typeof records>>, after: Awaited<ReturnType<typeof records>>) {
  expect(Object.keys(after.review?.cues ?? {})).toEqual(["en/C11"]);
  const evidence = { ...after.review?.evidence };
  const key = JSON.stringify(["vocabulary.factor/en", "C11-A"]);
  expect(evidence[key]).toMatchObject({ assessed: false, helped: true, studied: false, missed: false, exposed: false });
  delete evidence[key];
  expect(evidence).toEqual(before.review?.evidence);
  expect(assessed(after)).toEqual(assessed(before));
}

async function expectNoFactor(page: Page) {
  await expect(widget(page)).toHaveCount(0);
  expect(await main(page).ariaSnapshot()).not.toMatch(/\bfactor\b|\bremainder\b|\bdigit sum\b/iu);
}

async function checkLayout(page: Page, locale: Locale, total: number, width: number) {
  const full = Math.floor(total / width);
  const loose = total % width;
  await expect(widget(page)).toHaveAttribute("data-total", String(total));
  await expect(widget(page)).toHaveAttribute("data-width", String(width));
  await expect(widget(page)).toHaveAttribute("data-exact", String(loose === 0));
  const rows = diagram(page).locator("[data-factor-row]");
  await expect(rows).toHaveCount(full);
  expect(await rows.evaluateAll(items => items.map(row => row.querySelectorAll("[data-factor-tile]").length)))
    .toEqual(Array<number>(full).fill(width));
  const positions = await rows.evaluateAll(items =>
    items.map(row => {
      const { top, bottom } = row.getBoundingClientRect();
      return { top, bottom };
    }),
  );
  expect(new Set(positions.map(row => row.top)).size).toBe(full);
  expect(positions.slice(1).every((row, index) => row.top >= positions[index].bottom)).toBe(true);
  await expect(diagram(page).locator("[data-factor-tile]")).toHaveCount(total);
  await expect(diagram(page).locator("[data-factor-loose]")).toHaveCount(loose);
  await expect(diagram(page)).toHaveAttribute("role", "img");
  await expect(diagram(page)).toHaveAccessibleName(new RegExp(": " + total + ".*: " + full + ".*: " + width + ".*: " + loose));
  await expect(reading(page)).toHaveAttribute("role", "status");
  await expect(reading(page)).toContainText(display[locale].factor);
  await expect(reading(page)).toContainText(display[locale].multiple);
  const formula = page.locator("#factor-comparison-formula");
  await expect(formula).toHaveText(full + " × " + width + (loose ? " + " + loose : "") + " = " + total);
  const parity = widget(page).locator(".factor-comparison__pairing");
  if (width === 2) await expect(parity).toContainText(total % 2 ? display[locale].odd : display[locale].even);
  else await expect(parity).toHaveCount(0);
}

test.use({ reducedMotion: "reduce" });

for (const locale of ["en", "uk", "ru"] as const) {
  test("W28 " + locale + " compares six tile layouts and parity on both visible references", async ({ page }) => {
    await start(page, locale);
    await expect(widget(page)).toHaveCount(0);
    await multiply(page, locale);
    await expect(widget(page)).toBeVisible();
    const before = await records(page);
    for (const total of [6, 7, 27]) {
      await selectTotal(page, total).check();
      for (const width of [2, 3]) {
        await selectWidth(page, width).check();
        await checkLayout(page, locale, total, width);
      }
    }
    expect(await records(page)).toEqual(before);
    await goto(page, factor);
    await expect(widget(page)).toBeVisible();
    await selectTotal(page, 27).check();
    await selectWidth(page, 3).check();
    await checkLayout(page, locale, 27, 3);
    await goto(page, multiple);
    await expect(disclosure(page)).toHaveAttribute("aria-expanded", "false");
    await expect(widget(page)).toHaveCount(0);
    await disclosure(page).press("Enter");
    await expect(widget(page)).toBeVisible();
  });
}

test("W28 Multiplication and direct Factor protect only C11 and preserve its draft", async ({ page }) => {
  const before = await prepareDrafts(page);
  await goto(page, operations);
  await expect(widget(page)).toHaveCount(0);
  await multiply(page, "en");
  await expect(consent(page, "Show the word")).toBeVisible();
  await expectNoFactor(page);
  await consent(page, "Keep trying").press("Enter");
  await expect(page).toHaveURL(/\/review\/C11\//u);
  await expect(answer(page)).toHaveValue("fac");
  expect(await records(page)).toEqual(before);

  await goto(page, factor);
  await expect(consent(page, "Show the word")).toBeVisible();
  await expectNoFactor(page);
  await consent(page, "Show the word").press("Enter");
  await expect(widget(page)).toBeVisible();
  const after = await records(page);
  expectOnlyC11Help(before, after);
  for (const [id, draft] of cardDrafts) {
    await goto(page, "review/" + id + "/");
    await expect(answer(page)).toHaveValue(draft);
  }
});

test("W28 Multiple neither reveals nor records C11 until optional comparison consent", async ({ page }) => {
  const before = await prepareDrafts(page);
  await goto(page, multiple);
  await expect(disclosure(page)).toHaveAttribute("aria-expanded", "false");
  await expect(consent(page, "Show the word")).toHaveCount(0);
  await expectNoFactor(page);
  expect(await records(page)).toEqual(before);
  await disclosure(page).press("Enter");
  await expect(disclosure(page)).toHaveAttribute("aria-expanded", "true");
  await expect(consent(page, "Show the word")).toBeVisible();
  await expectNoFactor(page);
  await consent(page, "Keep trying").press("Enter");
  await expect(page).toHaveURL(/\/review\/C11\//u);
  await expect(answer(page)).toHaveValue("fac");
  expect(await records(page)).toEqual(before);

  await goto(page, multiple);
  await disclosure(page).press("Enter");
  await consent(page, "Show the word").press("Enter");
  await expect(widget(page)).toBeVisible();
  const after = await records(page);
  expectOnlyC11Help(before, after);
  await selectTotal(page, 27).check();
  await selectWidth(page, 2).check();
  await checkLayout(page, "en", 27, 2);
  expect(await records(page)).toEqual(after);
  await goto(page, "review/C11/");
  await expect(answer(page)).toHaveValue("fac");
});

test("W28 keeps the pending English recall guarded after changing language", async ({ page }) => {
  await startLocale(page, "en");
  await goto(page, "review/C11/");
  await answer(page).fill("fac");
  await ready(page);
  await goto(page, multiple);
  await disclosure(page).press("Enter");
  await expect(consent(page, "Show the word")).toBeVisible();
  await expectNoFactor(page);

  await switchLanguage(page, "en", "uk");
  await expect(disclosure(page)).toHaveAttribute("aria-expanded", "false");
  await disclosure(page).press("Enter");
  await expect(widget(page)).toBeVisible();
  expect(Object.keys((await records(page)).review?.cues ?? {})).toEqual(["uk/C11"]);
  await switchLanguage(page, "uk", "en");
  await expect(disclosure(page)).toHaveAttribute("aria-expanded", "false");
  await disclosure(page).press("Enter");
  await expect(consent(page, "Show the word")).toBeVisible();
  await expectNoFactor(page);
  await consent(page, "Keep trying").press("Enter");
  await expect(answer(page)).toHaveValue("fac");
  expect(Object.keys((await records(page)).review?.cues ?? {})).toEqual(["uk/C11"]);
});

test("W28 finds both glossary entries through search and keeps the existing word lookup", async ({ page }) => {
  await startLocale(page, "en");
  await goto(page, "reference/");
  const search = main(page).getByRole("searchbox");
  await search.fill("multiple");
  await page.locator("#open-multiple").press("Enter");
  await expect(disclosure(page)).toBeVisible();
  await goto(page, "reference/");
  await search.fill("factor");
  await page.locator("#open-factor").press("Enter");
  await expect(widget(page)).toBeVisible();

  await goto(page, "review/C11/");
  await page.getByRole("button", { name: "Look up the word", exact: true }).press("Enter");
  await expect(page.getByRole("dialog").getByRole("button", { name: "Keep trying" })).toBeVisible();
  await page.getByRole("dialog").getByRole("button", { name: "Show the word" }).press("Enter");
  await expect(widget(page)).toBeVisible();
});

test.describe("W28 touch and keyboard at 320 CSS px", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 640 } });
  for (const locale of ["en", "uk", "ru"] as const) {
    test("keeps the largest board reachable by touch and keyboard in " + locale, async ({ page }) => {
      await start(page, locale);
      await goto(page, multiple);
      await page.addStyleTag({ content: "html { font-size: 200% !important }" });
      await disclosure(page).tap();
      await expect(widget(page)).toBeVisible();
      await selectTotal(page, 27).locator("..").tap();
      await selectWidth(page, 2).press("Space");
      await checkLayout(page, locale, 27, 2);
      await selectWidth(page, 2).press("ArrowRight");
      await expect(selectWidth(page, 3)).toBeChecked();
      await checkLayout(page, locale, 27, 3);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    });
  }
});
