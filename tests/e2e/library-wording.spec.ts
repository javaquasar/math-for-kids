import { existsSync } from "node:fs";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, switchLanguage, type Locale } from "./workshop-controls";

const route = "practice/library/";
const locales = ["en", "uk", "ru"] as const;
const next = { en: "uk", uk: "ru", ru: "en" } as const;
const members = ["M028", "M068", "M069", "M075", "M078"];
const readings = ["left", "balance", "right"] as const;
type Reading = typeof readings[number];
const copy = {
  en: {
    cancel: "Keep trying", consent: "Show the word", subject: "Subject", label: "Matches and guarantees", old: "When matches are certain",
    hint: "Weigh one tile against another. For each possible reading, find a tile that must have the standard weight.",
    trail: "Does it always work?", position: "Step 4 of 4",
    protected: /\bremainders?\b/iu,
    verdict: /(?:^|\s)Yes[.!]|always a pair[.!]|two (?:share|have the same)|cannot all go into different/iu,
    left: "Left pan is heavier", balance: "Pans are level", right: "Right pan is heavier",
    leftPan: "Left pan", rightPan: "Right pan", and: "and",
  },
  uk: {
    cancel: "Ще подумаю", consent: "Показати слово", subject: "Математична ідея", label: "Збіги й гарантії", old: "Коли збіг неминучий",
    hint: "Порівняй на терезах дві плитки. За будь-якого результату знайди плитку, що точно має звичайну вагу.",
    trail: "Чи завжди це працює?", position: "Крок 4 із 4",
    protected: /остач\p{L}*/iu,
    verdict: /(?:^|\s)Так[.!]|дв[аі].{0,30}однаков\p{L}*.{0,25}остач|не можуть опинитися в різних групах/iu,
    left: "Ліва шалька важча", balance: "Шальки врівноважені", right: "Права шалька важча",
    leftPan: "Ліва шалька", rightPan: "Права шалька", and: "і",
  },
  ru: {
    cancel: "Ещё подумаю", consent: "Показать слово", subject: "Математическая идея", label: "Совпадения и гарантии", old: "Когда совпадение неизбежно",
    hint: "Сравни на весах две плитки. При любом результате найди плитку, которая точно имеет обычный вес.",
    trail: "Всегда ли это работает?", position: "Шаг 4 из 4",
    protected: /остат(?:ок|к\p{L}*)/iu,
    verdict: /(?:^|\s)Да[.!]|два.{0,30}одинаков\p{L}*.{0,25}остат|не могут попасть в разные группы/iu,
    left: "Левая чаша тяжелее", balance: "Чаши в равновесии", right: "Правая чаша тяжелее",
    leftPan: "Левая чаша", rightPan: "Правая чаша", and: "и",
  },
};

const L = (page: Page, id: string) => page.locator("#library-" + id);
const balance = (page: Page, id: string) => L(page, "balance-" + id);
const chooser = (page: Page) => L(page, "subject");
const caption = (page: Page) => chooser(page).locator("..").locator(".library-filter-caption");
const activeCase = (page: Page) => page.locator(".library-case");
const listReturn = (page: Page) => page.locator(".library-list-return");
const press = (loc: Locator, touch = false) => touch ? loc.tap() : loc.press("Enter");
const compact = (value: string) => value.replace(/\s+/gu, " ").trim();
const activeSubject = (page: Page) => chooser(page).locator('option[value="pigeonhole"]');

async function start(page: Page, locale: Locale, touch = false) {
  await startLocale(page, locale);
  expect((await page.goto(route))?.status()).toBe(200);
  await ready(page);
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  if (touch) {
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await expect(page.locator("html")).toHaveCSS("font-size", "32px");
  }
  await expect(chooser(page)).toBeVisible();
}

async function assertSubject(page: Page, locale: Locale) {
  const words = copy[locale];
  await expect(chooser(page)).toHaveAccessibleName(words.subject);
  await expect(chooser(page)).toHaveValue("pigeonhole");
  await expect(activeSubject(page)).toHaveText(words.label);
  await expect(activeSubject(page)).toHaveAccessibleName(words.label);
  await expect(activeSubject(page)).toHaveJSProperty("selected", true);
  expect(await chooser(page).ariaSnapshot()).toContain(words.label);
  expect(await chooser(page).ariaSnapshot()).not.toContain(words.old);
  await expect(caption(page)).toHaveText(words.label);
  await expect(caption(page)).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator(".library-count strong")).toHaveText("5");
  const cards = page.locator(".library-results .library-result");
  await expect(cards).toHaveCount(5);
  await expect(page.locator(".library-results")).not.toContainText(words.label);
  expect(await cards.evaluateAll(items => items.map(item => item.id.replace("library-item-", "")))).toEqual(members);
}

async function neutral(target: Locator, locale: Locale) {
  const { verdict, protected: protectedTerm } = copy[locale];
  for (const content of [await target.innerText(), await target.ariaSnapshot()]) {
    expect(content).not.toMatch(verdict);
    expect(content).not.toMatch(protectedTerm);
  }
}

async function unseenTicket(page: Page, locale: Locale, pathway = false) {
  const header = L(page, "question");
  await expect(header).toContainText("M075");
  await expect(L(page, "answer-yes")).not.toBeChecked();
  await expect(L(page, "answer-no")).not.toBeChecked();
  await expect(L(page, "feedback")).toBeEmpty();
  await expect(L(page, "worked-toggle")).toHaveAttribute("aria-expanded", "false");
  await expect(L(page, "hint")).toHaveCount(0);
  await expect(L(page, "solution-heading")).toHaveCount(0);
  await neutral(activeCase(page), locale);
  if (pathway) {
    const words = copy[locale];
    await expect(L(page, "path-context").locator("strong")).toHaveText(words.trail);
    await expect(L(page, "path-position")).toHaveText(words.position);
    await expect(header).toHaveAccessibleDescription(`${words.trail} ${words.position}`);
    await neutral(L(page, "path-context"), locale);
    await neutral(L(page, "path-reflection"), locale);
  } else {
    await expect(L(page, "path-context")).toHaveCount(0);
    await expect(header).not.toHaveAttribute("aria-describedby");
  }
  return compact(await activeCase(page).locator(".library-problem-text").innerText());
}

async function screenshotRegion(region: Locator, info: TestInfo, file: string, touch = false) {
  const geometry = await region.evaluate(async region => {
    await document.fonts.ready;
    region.scrollIntoView({ block: "center", behavior: "instant" });
    const area = region.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(region);
    const lines = [...range.getClientRects()].filter(rect => rect.width > 0);
    return { width: innerWidth, height: innerHeight, docWidth: document.documentElement.scrollWidth,
      textSize: parseFloat(getComputedStyle(document.documentElement).fontSize), usedWidth: area.width, usedHeight: area.height,
      lines: lines.length, clipped: lines.filter(line => line.left < Math.max(0, area.left) - 1 ||
        line.right > Math.min(innerWidth, area.right) + 1 || line.top < -1 || line.bottom > innerHeight + 1).length };
  });
  await info.attach(file + ".json", { body: JSON.stringify(geometry), contentType: "application/json" });
  await region.page().screenshot({ path: info.outputPath(file + ".png") });
  expect(geometry.lines).toBeGreaterThan(0);
  expect(geometry.clipped).toBe(0);
  expect(geometry.docWidth).toBe(geometry.width);
  if (touch) expect([geometry.width, geometry.height, geometry.textSize]).toEqual([320, 680, 32]);
}

async function openHint(page: Page, locale: Locale, touch: boolean) {
  await expect(L(page, "question")).toContainText("M028");
  await expect(L(page, "hint")).toHaveCount(0);
  await expect(balance(page, "toggle")).toHaveAttribute("aria-expanded", "false");
  await press(L(page, "hint-toggle"), touch);
  await expect(L(page, "hint")).toHaveText(copy[locale].hint);
  expect(await L(page, "hint").ariaSnapshot()).toContain(copy[locale].hint);
  await expect(L(page, "answer")).toHaveValue("");
  await expect(L(page, "solution-heading")).toHaveCount(0);
}

async function expectReading(page: Page, locale: Locale, reading: Reading, left: string, right: string) {
  const words = copy[locale];
  const scale = balance(page, "scale-" + reading);
  const joinTiles = (tiles: string) => [...tiles].join(` ${words.and} `);
  await expect(scale).toHaveAccessibleName(`${words[reading]}. ${words.leftPan} — ${joinTiles(left)}. ${words.rightPan} — ${joinTiles(right)}.`);
  await expect(scale).toBeVisible();
  const geometry = await scale.evaluate(el => {
    const trays = [...el.querySelectorAll(".library-balance-tray")];
    const [left, right] = trays.map(tray => tray.getBoundingClientRect().top);
    return { tileNames: trays.map(tray => [...tray.querySelectorAll("[data-tile]")].map(tile => tile.textContent).join("")), drop: left - right };
  });
  expect(geometry.tileNames).toEqual([left, right]);
  if (reading === "balance") expect(Math.abs(geometry.drop)).toBeLessThanOrEqual(1);
  else expect((reading === "left" ? 1 : -1) * geometry.drop).toBeGreaterThan(1);
}

async function pendingC06(page: Page, locale: Locale) {
  expect((await page.goto("review/C06/"))?.status()).toBe(200);
  await page.locator("#text").fill("synthetic-64");
  await ready(page);
  const baseline = await getEvidence(page);
  expect((await page.goto(route))?.status()).toBe(200);
  await ready(page);
  await assertSubject(page, locale);
  await L(page, "activity").selectOption("interactive");
  await L(page, "search").fill("M078");
  const recovery = L(page, "show-all-activities");
  await expect(recovery).toBeVisible();
  await press(recovery);
  await expect(L(page, "item-M078")).toBeFocused();
  await expect(chooser(page)).toHaveValue("pigeonhole");
  await neutral(L(page, "item-M078"), locale);
  await press(L(page, "item-M078"));
  await expect(L(page, "question")).toContainText("M078");
  await expect(activeCase(page).locator(".library-problem-text")).toHaveCount(0);
  await neutral(activeCase(page), locale);
  await press(activeCase(page).getByRole("button", { name: copy[locale].cancel, exact: true }));
  await expect(L(page, "item-M078")).toBeFocused();
  expect(await getEvidence(page)).toEqual(baseline);

  await L(page, "search").fill("M075");
  await neutral(L(page, "item-M075"), locale);
  await press(L(page, "item-M075"));
  await unseenTicket(page, locale);
  const dialog = page.getByRole("dialog");
  const words = libraryWords(locale);
  const ordinary = (name: string) => activeCase(page).getByRole("button", { name, exact: true });
  for (const opener of [L(page, "hint-toggle"), ordinary(words.reveal)]) {
    await press(opener);
    await expect(dialog).toBeVisible();
    await neutral(dialog, locale);
    await neutral(activeCase(page), locale);
    await press(dialog.getByRole("button", { name: copy[locale].cancel, exact: true }));
    await expect(opener).toBeFocused();
  }
  await unseenTicket(page, locale);
  expect(await getEvidence(page)).toEqual(baseline);
  await L(page, "answer-yes").press("Space");
  await press(ordinary(words.check));
  await expect(L(page, "feedback")).toHaveAttribute("data-result", "correct");
  await expect(L(page, "solution-heading")).toHaveCount(0);
  await neutral(activeCase(page), locale);
  const keepWorking = ordinary(copy[locale].cancel);
  await expect(keepWorking).toBeVisible();
  await press(keepWorking);
  await expect(L(page, "question")).toBeFocused();
  expect(await getEvidence(page)).toEqual(baseline);
  await press(L(page, "reopen-solution"));
  await expect(dialog).toBeVisible();
  await press(dialog.getByRole("button", { name: copy[locale].consent, exact: true }));
  await expect(L(page, "solution-heading")).toBeFocused();
  await expect(page.locator(".library-solution > p").first()).toContainText(copy[locale].protected);
  const after = await getEvidence(page) as { review: { cues: Record<string, unknown> } };
  expect(Object.keys(after.review.cues)).toEqual([`${locale}/C06`]);
  expect((await page.goto("review/C06/"))?.status()).toBe(200);
  await expect(page.locator("#text")).toHaveValue("synthetic-64");
}
test.use({ reducedMotion: "reduce", viewport: { width: 1440, height: 1000 } });
test.skip(!existsSync("content/library.json"), "The optional library is absent.");

for (const locale of locales) {
  test(`W65 ${locale} subject restores exact membership and three neutral M075 starts`, async ({ page }, info) => {
    await start(page, locale);
    const initialEvidence = await getEvidence(page);
    for (const filter of await page.locator(".library-filters select").all()) await expect(filter).toHaveValue("");
    await L(page, "search").fill("M075");
    await expect(page.locator(".library-count strong")).toHaveText("1");
    await press(L(page, "item-M075"));
    const direct = await unseenTicket(page, locale);
    await press(listReturn(page));
    await expect(chooser(page)).toHaveValue("");
    await expect(L(page, "search")).toHaveValue("M075");
    await L(page, "search").fill("");
    await chooser(page).selectOption("pigeonhole");
    await assertSubject(page, locale);
    const selected = caption(page);
    if (await selected.isVisible()) await screenshotRegion(selected, info, `${locale}-subject-wide`);
    else await screenshotRegion(chooser(page), info, `${locale}-subject-wide`);
    await neutral(L(page, "item-M075"), locale);
    await neutral(L(page, "item-M078"), locale);
    await L(page, "search").fill(copy[locale].label);
    await expect(page.locator(".library-results .library-result")).toHaveCount(0);
    await L(page, "search").fill("");
    await press(L(page, "item-M075"));
    expect(await unseenTicket(page, locale)).toBe(direct);
    await expect(L(page, "question")).toBeFocused();
    await press(listReturn(page));
    await expect(L(page, "item-M075")).toBeFocused();
    await assertSubject(page, locale);
    await press(L(page, "paths-entry"));
    await press(L(page, "path-choice-always"));
    await neutral(L(page, "path-step-M075"), locale);
    await press(L(page, "path-step-M075"));
    expect(await unseenTicket(page, locale, true)).toBe(direct);
    await expect(L(page, "question")).toBeFocused();
    await screenshotRegion(L(page, "path-context"), info, `${locale}-M075-path-wide`);
    await press(L(page, "path-back"));
    await expect(L(page, "path-step-M075")).toBeFocused();
    await press(L(page, "path-catalogue"));
    await assertSubject(page, locale);
    await press(L(page, "item-M028"));
    await openHint(page, locale, false);
    await screenshotRegion(L(page, "hint"), info, `${locale}-M028-hint-wide`);
    await press(listReturn(page));
    await ready(page);
    expect((await page.reload())?.status()).toBe(200);
    await ready(page);
    await assertSubject(page, locale);
    await switchLanguage(page, locale, next[locale]);
    await assertSubject(page, next[locale]);
    expect(await getEvidence(page)).toEqual(initialEvidence);
    await pendingC06(page, next[locale]);
  });
}

test.describe("W65 narrow touch at 320px and 200%", () => {
  test.use({ viewport: { width: 320, height: 680 }, hasTouch: true, isMobile: true });
  for (const locale of locales) {
    test(`W65 ${locale} caption and weighing hint accompany each possible reading`, async ({ page }, info) => {
      await start(page, locale, true);
      const baseline = await getEvidence(page);
      await chooser(page).tap();
      await page.keyboard.press("Escape");
      await chooser(page).selectOption("pigeonhole");
      await assertSubject(page, locale);
      await expect(caption(page)).toBeVisible();
      const picker = await chooser(page).boundingBox();
      expect(picker?.width).toBeGreaterThanOrEqual(44);
      expect(picker?.height).toBeGreaterThanOrEqual(44);
      await screenshotRegion(caption(page), info, `${locale}-subject-narrow`, true);
      await press(L(page, "item-M028"), true);
      await openHint(page, locale, true);
      await screenshotRegion(L(page, "hint"), info, `${locale}-M028-hint-narrow`, true);
      await press(balance(page, "toggle"), true);
      await balance(page, "opening").selectOption("A:B");
      for (const status of readings) await expectReading(page, locale, status, "A", "B");
      await screenshotRegion(balance(page, "scale-balance"), info, `${locale}-M028-AB-narrow`, true);
      await balance(page, "opening").selectOption("AB:CD");
      await expect(balance(page, "branch-balance")).toHaveCount(0);
      for (const status of ["left", "right"] as const) await expectReading(page, locale, status, "AB", "CD");
      await screenshotRegion(balance(page, "scale-right"), info, `${locale}-M028-ABCD-narrow`, true);
      await balance(page, "follow-up-left").selectOption("A:B");
      await ready(page);
      expect((await page.reload())?.status()).toBe(200);
      await ready(page);
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      await expect(page.locator("html")).toHaveCSS("font-size", "32px");
      await expect(L(page, "question")).toContainText("M028");
      await expect(L(page, "hint")).toHaveText(copy[locale].hint);
      await expect(balance(page, "opening")).toHaveValue("AB:CD");
      await expect(balance(page, "follow-up-left")).toHaveValue("A:B");
      await expect(balance(page, "follow-up-right")).toHaveValue("");
      await switchLanguage(page, locale, next[locale]);
      await expect(page.locator("html")).toHaveCSS("font-size", "32px");
      await expect(L(page, "hint")).toHaveText(copy[next[locale]].hint);
      await expect(balance(page, "opening")).toHaveValue("AB:CD");
      await expect(balance(page, "follow-up-left")).toHaveValue("A:B");
      await expect(balance(page, "follow-up-right")).toHaveValue("");
      await expect(L(page, "answer")).toHaveValue("");
      await expect(L(page, "feedback")).toBeEmpty();
      await expect(L(page, "solution-heading")).toHaveCount(0);
      await press(listReturn(page), true);
      await expect(L(page, "item-M028")).toBeFocused();
      await assertSubject(page, next[locale]);
      expect(await getEvidence(page)).toEqual(baseline);
    });
  }
});
