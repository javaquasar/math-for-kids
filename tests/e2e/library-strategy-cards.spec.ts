import { existsSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, switchLanguage, type Locale } from "./workshop-controls";

const caseView = (page: Page) => page.locator(".library-case");
const question = (page: Page) => page.locator("#library-question");
const search = (page: Page) => page.locator("#library-search");
const entry = (page: Page) => page.locator("#library-paths-entry");
const choose = (page: Page, id: string) => page.locator("#library-path-choice-" + id);
const trailStep = (page: Page, id: string) => page.locator("#library-path-step-" + id);
const card = (page: Page) => page.locator("[data-library-strategy]");
const toggle = (page: Page) => page.locator("#library-strategy-toggle");
const panel = (page: Page) => page.locator("#library-strategy-panel");
const explain = (page: Page) => page.locator("#library-strategy-explain");
const explanation = (page: Page) => page.locator("#library-strategy-explanation");
const close = (page: Page) => page.locator("#library-strategy-close");
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const articleTitle = (page: Page) => page.locator("#library-strategy-title");
const noRecallAnswer = /\bremainders?\b|остач|остат/iu;

const words = {
  en: { toggle: "Strategy card", show: "Show explanation", close: "Close strategy card" },
  uk: { toggle: "Картка стратегії", show: "Показати пояснення", close: "Закрити картку стратегії" },
  ru: { toggle: "Карточка стратегии", show: "Показать объяснение", close: "Закрыть карточку стратегии" },
} as const;
const paths = {
  reverse: {
    members: ["M012", "M014", "M034"], title: "Work backwards",
    picture: /Start at 23.*Subtract 5.*18.*Divide by 2.*9/i,
    prompt: "Another machine adds 3, then doubles the result.",
    answer: "The machine started with 11.",
  },
  pairs: {
    members: ["M051", "M052", "M058", "M009"], title: "When does order matter?",
    picture: /circle and triangle, circle and square, triangle and square/i,
    prompt: "Add a star to the three shapes.",
    answer: "There are 6 pairs.",
  },
  always: {
    members: ["M065", "M066", "M067", "M075"], title: "Test a claim",
    picture: /6 counters.*2 \+ 2 \+ 2.*3 \+ 3, with 0 left out.*8 counters.*2 \+ 2 \+ 2 \+ 2.*3 \+ 3, with 2 left out/i,
    prompt: "All the counters are already in groups of six.",
    answer: "Split each group of six into two groups of three.",
  },
} as const;

async function start(page: Page, locale: Locale) {
  await startLocale(page, locale);
  expect((await page.goto("practice/library/"))?.status()).toBe(200);
  await ready(page);
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  await expect(search(page)).toBeVisible();
}

async function openCase(page: Page, id: string) {
  await search(page).fill(id);
  await page.locator("#library-item-" + id).press("Enter");
  await expect(question(page)).toContainText(id);
  await expect(question(page)).toBeFocused();
}

async function expectClosed(page: Page, locale: Locale) {
  await expect(toggle(page)).toHaveAccessibleName(words[locale].toggle);
  await expect(toggle(page)).toHaveAttribute("aria-expanded", "false");
  await expect(panel(page)).toHaveCount(0);
  await expect(explain(page)).toHaveCount(0);
  await expect(explanation(page)).toHaveCount(0);
}

async function openCard(page: Page, locale: Locale) {
  await expectClosed(page, locale);
  await toggle(page).press("Enter");
  await expect(toggle(page)).toBeFocused();
  await expect(toggle(page)).toHaveAttribute("aria-controls", "library-strategy-panel");
  await expect(toggle(page)).toHaveAttribute("aria-expanded", "true");
  await expect(explain(page)).toHaveAccessibleName(words[locale].show);
  await expect(explain(page)).toHaveAttribute("aria-expanded", "false");
  await expect(explanation(page)).toHaveCount(0);
}

async function expectTarget(control: Locator) {
  const box = await control.boundingBox();
  expect(box?.width).toBeGreaterThanOrEqual(44);
  expect(box?.height).toBeGreaterThanOrEqual(44);
}

test.use({ reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The optional problem library is absent.");

test("W22 opens an independent example in the selected trail before its problems", async ({ page }) => {
  await start(page, "en");
  await entry(page).press("Enter");
  await expect(toggle(page)).toHaveCount(0);

  for (const [id, story] of Object.entries(paths)) {
    await choose(page, id).press("Enter");
    await expect(page.locator("#library-path-heading")).toBeFocused();
    expect(await card(page).evaluate(node => node.nextElementSibling?.id)).toBe("library-path-steps");
    await openCard(page, "en");
    await expect(articleTitle(page)).toHaveText(story.title);
    await expect(panel(page).getByRole("img")).toHaveAccessibleName(story.picture);
    await expect(panel(page)).toContainText(story.prompt);
    await expect(card(page)).not.toContainText(story.answer);
    const spoken = await card(page).ariaSnapshot();
    expect(spoken).not.toContain(story.answer);
    expect(spoken).not.toMatch(noRecallAnswer);
    await expect(page.locator("ol#library-path-steps > li")).toHaveCount(story.members.length);
    await explain(page).press("Space");
    await expect(explanation(page)).toContainText(story.answer);
    await expect(explain(page)).toBeFocused();
    expect(await card(page).ariaSnapshot()).toContain(story.answer);
    // Leave the card fully expanded so the next trail must mount a fresh one.
  }

  for (const id of ["remainders", "boards", "cuts"]) {
    await choose(page, id).press("Enter");
    await expect(toggle(page)).toHaveCount(0);
  }

  await choose(page, "reverse").press("Enter");
  await openCard(page, "en");
  await explain(page).press("Enter");
  await trailStep(page, "M014").press("Enter");
  await expect(question(page)).toContainText("M014");
  await expect(question(page)).toBeFocused();
  await expectClosed(page, "en");
  await expect(page.locator("#library-path-reflection").locator("[data-library-strategy]")).toHaveCount(0);
  await expect(question(page)).toHaveAttribute("aria-describedby", "library-path-context");
  await openCard(page, "en");
  await expect(articleTitle(page)).toHaveText(paths.reverse.title);
  await page.locator("#library-path-back").press("Enter");
  await expect(trailStep(page, "M014")).toBeFocused();
  await expectClosed(page, "en");
});

test("W22 matches all eleven catalogue cases and omits the card outside the trial", async ({ page }) => {
  await start(page, "en");
  for (const story of Object.values(paths)) {
    for (const id of story.members) {
      await openCase(page, id);
      await openCard(page, "en");
      await expect(articleTitle(page)).toHaveText(story.title);
      await expect(caseView(page).locator("form [data-library-strategy]")).toHaveCount(0);
      await expect(page.locator("#library-solution-heading")).toHaveCount(0);
      await button(page, "Back to the list").press("Enter");
    }
  }

  for (const id of ["M073", "M071", "M070", "M113"]) {
    await openCase(page, id);
    await expect(toggle(page)).toHaveCount(0);
    await button(page, "Back to the list").press("Enter");
  }
});

test("W22 closes both disclosures and preserves the same M067 draft from either entry", async ({ page }) => {
  await start(page, "en");
  await openCase(page, "M067");
  await page.getByRole("radio", { name: "Yes", exact: true }).press("Space");
  await page.locator("#library-construction-toggle").press("Enter");
  await page.locator("#library-construction-input").fill("72");
  await page.locator("#library-construction-check").press("Enter");
  const evidence = await getEvidence(page);

  await openCard(page, "en");
  await explain(page).press("Enter");
  await expect(explanation(page)).toBeVisible();
  await explain(page).press("Escape");
  await expect(toggle(page)).toBeFocused();
  await expectClosed(page, "en");
  await openCard(page, "en");
  await explain(page).press("Enter");
  await explain(page).press("Enter");
  await expect(explanation(page)).toHaveCount(0);
  await expect(explain(page)).toBeFocused();
  await explain(page).press("Enter");
  await close(page).press("Enter");
  await expect(toggle(page)).toBeFocused();
  await expectClosed(page, "en");
  await openCard(page, "en");
  await explain(page).press("Enter");

  await switchLanguage(page, "en", "uk");
  await expectClosed(page, "uk");
  await expect(page.locator("#library-construction-input")).toHaveValue("72");
  await expect(page.locator("#library-construction-feedback")).toHaveAttribute("data-result", "counter-all-three");
  await expect(page.getByRole("radio", { name: "Так", exact: true })).toBeChecked();
  await openCard(page, "uk");
  await explain(page).press("Enter");
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await expectClosed(page, "uk");
  await expect(page.locator("#library-construction-input")).toHaveValue("72");

  await switchLanguage(page, "uk", "en");
  await button(page, "Back to the list").press("Enter");
  await entry(page).press("Enter");
  await choose(page, "always").press("Enter");
  await openCard(page, "en");
  await trailStep(page, "M067").press("Enter");
  await expectClosed(page, "en");
  await expect(page.locator("#library-construction-input")).toHaveValue("72");
  await expect(page.getByRole("radio", { name: "Yes", exact: true })).toBeChecked();
  await expect(page.locator("#library-feedback")).toBeEmpty();
  await expect(page.locator("#library-solution-heading")).toHaveCount(0);
  expect(await getEvidence(page)).toEqual(evidence);
});

test.describe("W22 at 320 CSS px and 200% text", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 640 } });

  for (const locale of ["en", "uk", "ru"] as const) {
    test("keeps all three pictures and disclosures usable in " + locale, async ({ page }) => {
      await start(page, locale);
      await entry(page).press("Enter");
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      const noOverflow = () => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

      for (const id of ["reverse", "pairs", "always"] as const) {
        await choose(page, id).tap();
        await expectClosed(page, locale);
        await expectTarget(toggle(page));
        await toggle(page).tap();
        await noOverflow();
        const diagram = panel(page).getByRole("img");
        const art = diagram.locator("[data-strategy-figure]");
        await expect(diagram).toBeVisible();
        const spoken = await diagram.ariaSnapshot();
        expect(spoken).not.toMatch(noRecallAnswer);
        if (locale !== "en") expect(spoken).toMatch(/\p{Script=Cyrillic}/u);

        if (id === "reverse") {
          await expect(art.locator(".library-strategy-number")).toHaveText(["23", "18", "9"]);
          await expect(art.locator(".library-strategy-arrow > span:first-child")).toHaveText(["− 5", "÷ 2"]);
        } else if (id === "pairs") {
          await expect(art.locator(".library-strategy-pair")).toHaveCount(3);
          await expect(art.locator("[data-shape]")).toHaveCount(6);
        } else {
          await expect(art.locator(".library-strategy-number")).toHaveText(["6", "8"]);
          await expect(art.locator("[data-loose] > span")).toHaveCount(2);
        }

        await expectTarget(explain(page));
        await expectTarget(close(page));
        await explain(page).tap();
        await expect(explanation(page)).toBeVisible();
        await noOverflow();
        expect(await panel(page).ariaSnapshot()).not.toMatch(noRecallAnswer);
        await close(page).tap();
        await expect(toggle(page)).toBeFocused();
        await expectClosed(page, locale);
      }
    });
  }
});
