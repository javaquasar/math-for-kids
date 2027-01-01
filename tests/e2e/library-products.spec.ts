import { existsSync } from "node:fs";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, switchLanguage, type Locale } from "./workshop-controls";
import { restartProblem } from "./library-restart-controls";

const node = (page: Page, suffix: string) => page.locator("#library-products-" + suffix);
const search = (page: Page) => page.locator("#library-search");
const answer = (page: Page) => page.locator("#library-answer");
const panel = (page: Page) => node(page, "work");
const feedback = (page: Page) => node(page, "feedback");
const sizeInput = (page: Page) => node(page, "size");
const rows = (page: Page) => node(page, "entries").locator("li.library-products-entry");
const bagRow = (page: Page, size: number) => rows(page).filter({ has: node(page, "edit-" + size) });
const copies = (page: Page, index: number) => node(page, "copies-" + "ABCD"[index]);
const locales = ["en", "uk", "ru"] as const;
const interactive = ["M071", "M079", "M102", "M104", "M107", "M113"];

const labels = {
  en: { size: "Rolls per bag", copies: "Copies of A", add: "Add to list" },
  uk: { size: "Булочок у пакеті", copies: "Скільки разів узяти A", add: "Додати до списку" },
  ru: { size: "Булочек в пакете", copies: "Сколько раз взять A", add: "Добавить в список" },
};
const reorderedSizes = [1, 3, 18, 5, 45, 2, 30, 6, 9, 10, 15];
const primeLimits = [2, 1, 1, 1];
const completeQuestion = {
  en: "How do you know you haven’t missed a choice?",
  uk: "Звідки ти знаєш, що у списку нічого не бракує?",
  ru: "Как узнать, что в списке ничего не пропущено?",
};
const tuples = Array.from({ length: 24 }, (_, i) => [
  Math.floor(i / 8), Math.floor(i / 4) % 2, Math.floor(i / 2) % 2, i % 2,
]);
const product = (tuple: readonly number[]) => tuple.flatMap((exponent, i) =>
  Array.from({ length: exponent }, () => "ABCD"[i])).join(" × ") || "1";

async function screenshot(locator: Locator, info: TestInfo, name: string) {
  if (process.env.W53_SCREENSHOTS) await info.attach(name, {
    body: await locator.screenshot(), contentType: "image/png",
  });
}

function activate(control: Locator, touch: boolean) {
  return touch ? control.tap() : control.press("Enter");
}

async function start(page: Page, locale: Locale) {
  await startLocale(page, locale);
  expect((await page.goto("practice/library/"))?.status()).toBe(200);
  await ready(page);
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  await expect(search(page)).toBeVisible();
}

async function openCase(page: Page, code: string, touch = false) {
  await search(page).fill(code);
  await activate(page.locator("#library-item-" + code), touch);
  await expect(page.locator("#library-question")).toContainText(code);
  await ready(page);
}

async function backToCatalogue(page: Page, touch = false) {
  await activate(page.locator(".library-list-return").first(), touch);
  await expect(search(page)).toBeVisible();
}

async function openPanel(page: Page, kind: string, touch = false) {
  const toggle = node(page, "toggle");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toHaveAccessibleName(/\p{L}{3}/u);
  await expect(panel(page)).toBeHidden();
  await activate(toggle, touch);
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(toggle).toHaveAttribute("aria-controls", "library-products-work");
  await expect(panel(page)).toHaveAttribute("data-kind", kind);
  await expect(feedback(page)).toHaveAttribute("role", "status");
}

async function addSize(page: Page, size: string, touch = false) {
  await sizeInput(page).fill(size);
  await activate(node(page, "add"), touch);
}

async function setCopies(page: Page, tuple: readonly number[]) {
  for (const [i, count] of tuple.entries()) {
    await copies(page, i).selectOption(String(count));
    await expect(copies(page, i)).toHaveValue(String(count));
  }
  await expect(node(page, "preview")).toHaveAttribute("data-product", product(tuple));
  await expect(node(page, "preview")).toContainText(product(tuple));
}

async function recordProduct(page: Page, tuple: readonly number[], touch = false) {
  await setCopies(page, tuple);
  await activate(node(page, "add"), touch);
  const entry = panel(page).locator('li[data-choice="' + tuple.join("-") + '"]');
  await expect(entry).toHaveAttribute("data-product", product(tuple));
}

async function checkList(page: Page, expected: "partial" | "complete", touch = false) {
  await activate(node(page, "check"), touch);
  await expect(feedback(page)).toHaveAttribute("data-result", expected);
  await expect(feedback(page)).toHaveText(/\p{L}{2}/u);
  if (expected === "complete") await expect(feedback(page)).toContainText(completeQuestion.en);
}

async function verifyNoPaperResult(page: Page, value = "") {
  await expect(answer(page)).toHaveValue(value);
  await expect(page.locator("#library-feedback")).toBeEmpty();
  await expect(page.locator("#library-solution-heading")).toHaveCount(0);
}

type WithCueData = {
  review: { cues: Record<string, unknown>; cueEvents: Record<string, unknown> };
};

const originalFactorCue = '"en/C11"';
const isOriginalFigureCue = (key: string) => key.startsWith("[" + originalFactorCue + ",");
function factorCueCount(snapshot: unknown) {
  return Object.keys((snapshot as WithCueData).review.cueEvents).filter(isOriginalFigureCue).length;
}

function withoutOriginalFigureCue(snapshot: unknown) {
  const clean = structuredClone(snapshot) as WithCueData;
  delete clean.review.cues["en/C11"];
  for (const key of Object.keys(clean.review.cueEvents).filter(isOriginalFigureCue)) {
    delete clean.review.cueEvents[key];
  }
  return clean;
}
async function assertNarrow(page: Page, targets: Locator[]) {
  for (const target of targets) {
    await expect(target).toBeVisible();
    const box = await target.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
  }
  expect(await page.evaluate(() => innerWidth)).toBe(320);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
}

async function replaceStoredProducts(page: Page, mode: "older" | "malformed" | "contradiction") {
  await ready(page);
  await page.evaluate(async modification => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("math-for-kids");
      request.onupgradeneeded = () => request.transaction?.abort();
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction("state", "readwrite");
        const store = tx.objectStore("state");
        const request = store.get("profile");
        request.onsuccess = () => {
          const profile = request.result;
          const key = "library-v1/case/" + (modification === "contradiction" ? "M064" : "M072");
          const draft = { ...profile.slices[key] };
          if (modification === "older") delete draft.products;
          else if (modification === "contradiction") draft.products = {
            kind: "bags", open: true, checked: false, error: "one-bag", input: "3", editing: null, entries: [1], undo: [],
          };
          else draft.products = {
            kind: "primes", open: true, checked: true, error: null, input: [0, 0, 0, 0],
            entries: [[0, 0, 0, 0], [0, 0, 0, 0]], undo: [],
          };
          store.put({ ...profile, revision: profile.revision + 1, slices: { ...profile.slices, [key]: draft } });
        };
        tx.oncomplete = () => resolve();
        tx.onabort = () => reject(tx.error);
      });
    } finally { db.close(); }
  }, mode);
}

test.use({ reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The authorised W15 package is optional and its source file is absent.");

test("W53 M064 distinguishes invalid, duplicate, partial and complete bag-size lists", async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await start(page, "en");
  await openCase(page, "M064");
  const evidence = await getEvidence(page);
  await openPanel(page, "bags");
  await expect(sizeInput(page)).toHaveAccessibleName(labels.en.size);
  await expect(node(page, "add")).toHaveAccessibleName(labels.en.add);
  await sizeInput(page).focus();
  await page.keyboard.press("Tab");
  await expect(node(page, "add")).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(sizeInput(page)).toBeFocused();
  await expect(rows(page)).toHaveCount(0);
  await checkList(page, "partial");
  for (const [size, reason] of [["0", "zero"], ["7", "uneven"], ["90", "one-bag"], ["91", "too-large"]]) {
    await addSize(page, size);
    await expect(feedback(page)).toHaveAttribute("data-error", reason);
    await expect(rows(page)).toHaveCount(0);
  }
  await sizeInput(page).fill("три 3");
  await expect(sizeInput(page)).toHaveValue("??? 3");
  expect(await getEvidence(page)).toEqual(evidence);
  expect((await page.reload())?.status()).toBe(200);
  await expect(page.locator("#library-question")).toContainText("M064");
  await expect(page.locator(".library-case .library-figure")).toBeVisible();
  await expect(sizeInput(page)).toHaveValue("??? 3");
  // The unchanged original figure records the existing factor cue on each display.
  await expect.poll(async () => factorCueCount(await getEvidence(page))).toBe(factorCueCount(evidence) + 1);
  const reopenedEvidence = await getEvidence(page);
  expect(withoutOriginalFigureCue(reopenedEvidence)).toEqual(withoutOriginalFigureCue(evidence));
  await node(page, "add").press("Enter");
  await expect(feedback(page)).toHaveAttribute("data-error", "invalid");
  await expect(rows(page)).toHaveCount(0);
  await addSize(page, "1");
  await expect(bagRow(page, 1)).toHaveAttribute("data-bags", "90");
  await expect(bagRow(page, 1)).toContainText("90");
  await expect(bagRow(page, 1).getByRole("img")).toHaveAccessibleName(/\b1\b.*\b90\b/u);
  await checkList(page, "partial");
  for (const size of reorderedSizes.slice(1, -1)) {
    await addSize(page, String(size));
    await expect(bagRow(page, size)).toHaveAttribute("data-bags", String(90 / size));
  }
  await addSize(page, "03");
  await expect(feedback(page)).toHaveAttribute("data-error", "duplicate");
  await expect(rows(page)).toHaveCount(10);
  await screenshot(page.locator(".library-case"), info, "products-M064-en-wide-duplicate");
  await checkList(page, "partial");
  await node(page, "edit-3").press("Enter");
  await expect(sizeInput(page)).toHaveValue("3");
  await addSize(page, "15");
  await expect(bagRow(page, 15)).toHaveAttribute("data-bags", "6");
  await expect(bagRow(page, 3)).toHaveCount(0);
  await node(page, "undo").press("Enter");
  await expect(bagRow(page, 3)).toHaveCount(1);
  await expect(bagRow(page, 15)).toHaveCount(0);
  await expect(sizeInput(page)).toHaveValue("15");
  await node(page, "cancel").press("Enter");
  await addSize(page, "15");
  await checkList(page, "complete");
  const actualPairs = await rows(page).evaluateAll(items => items.map(item => [
    Number(item.getAttribute("data-size")), Number(item.getAttribute("data-bags")),
  ]));
  expect(actualPairs.sort((left, right) => left[0] - right[0])).toEqual(
    [...reorderedSizes].sort((left, right) => left - right).map(size => [size, 90 / size]),
  );
  await screenshot(page.locator(".library-case"), info, "products-M064-en-wide-full");
  await node(page, "remove-1").press("Enter");
  await expect(sizeInput(page)).toBeFocused();
  await checkList(page, "partial");
  await node(page, "undo").press("Enter");
  await checkList(page, "complete");
  await verifyNoPaperResult(page);
  expect(await getEvidence(page)).toEqual(reopenedEvidence);
});

test("W53 M072 enumerates all symbolic products including the empty product and rejects repeats", async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await start(page, "en");
  await openCase(page, "M072");
  const evidence = await getEvidence(page);
  await openPanel(page, "primes");
  await expect(copies(page, 0)).toHaveAccessibleName(labels.en.copies);
  for (const [index, limit] of primeLimits.entries()) {
    expect(await copies(page, index).locator("option").evaluateAll(options =>
      options.map(option => (option as HTMLOptionElement).value))).toEqual(
      Array.from({ length: limit + 1 }, (_, count) => String(count)),
    );
  }
  await expect(node(page, "preview")).toHaveAttribute("data-product", "1");
  await expect(rows(page)).toHaveCount(0);
  await checkList(page, "partial");
  const selectedFirst = [2, 0, 1, 0];
  await copies(page, 0).focus();
  await copies(page, 0).press("ArrowDown");
  await expect(copies(page, 0)).toHaveValue("1");
  await recordProduct(page, selectedFirst);
  expect(await node(page, "preview").ariaSnapshot()).toContain("A times A times C");
  await recordProduct(page, [0, 0, 0, 0]);
  await setCopies(page, selectedFirst);
  await node(page, "add").press("Enter");
  await expect(feedback(page)).toHaveAttribute("data-error", "duplicate");
  await expect(rows(page)).toHaveCount(2);
  await screenshot(page.locator(".library-case"), info, "products-M072-en-wide-duplicate");
  await checkList(page, "partial");
  for (const tuple of tuples.slice(1).reverse()) {
    if (tuple.join("-") !== selectedFirst.join("-")) await recordProduct(page, tuple);
  }
  await expect(rows(page)).toHaveCount(24);
  await checkList(page, "complete");
  const expected = tuples.map(tuple => [tuple.join("-"), product(tuple)]).sort();
  const actual = await rows(page).evaluateAll(entries => entries.map(row =>
    [row.getAttribute("data-choice"), row.getAttribute("data-product")]));
  expect(actual.sort()).toEqual(expected);
  for (const group of [0, 1, 2]) await expect(node(page, "group-" + group)).toBeVisible();
  await screenshot(page.locator(".library-case"), info, "products-M072-en-wide-full");
  await node(page, "remove-2-1-1-1").press("Enter");
  await expect(copies(page, 0)).toBeFocused();
  await checkList(page, "partial");
  await node(page, "undo").press("Enter");
  await checkList(page, "complete");
  await verifyNoPaperResult(page);
  expect(await getEvidence(page)).toEqual(evidence);
  await switchLanguage(page, "en", "uk");
  await expect(feedback(page)).toHaveAttribute("data-result", "complete");
  await expect(feedback(page)).toContainText(completeQuestion.uk);
  await expect(rows(page)).toHaveCount(24);
  await switchLanguage(page, "uk", "ru");
  await expect(feedback(page)).toHaveAttribute("data-result", "complete");
  await expect(feedback(page)).toContainText(completeQuestion.ru);
  await expect(rows(page)).toHaveCount(24);
});

test("W53 restores a Russian bag edit after collapse, reload and a language switch", async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await start(page, "ru");
  await openCase(page, "M064");
  await answer(page).fill("8");
  await openPanel(page, "bags");
  await addSize(page, "2");
  await addSize(page, "9");
  await checkList(page, "partial");
  await screenshot(page.locator(".library-case"), info, "products-M064-ru-wide-partial");
  await node(page, "edit-9").press("Enter");
  await expect(sizeInput(page)).toBeFocused();
  await sizeInput(page).fill("15");
  await node(page, "toggle").press("Enter");
  await expect(panel(page)).toBeHidden();
  await expect(node(page, "toggle")).toBeFocused();
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await expect(page.locator("#library-question")).toContainText("M064");
  await openPanel(page, "bags");
  await expect(sizeInput(page)).toHaveValue("15");
  await expect(node(page, "cancel")).toBeVisible();
  await switchLanguage(page, "ru", "uk");
  await expect(sizeInput(page)).toHaveAccessibleName(labels.uk.size);
  await expect(sizeInput(page)).toHaveValue("15");
  await node(page, "cancel").press("Enter");
  await expect(bagRow(page, 9)).toHaveAttribute("data-bags", "10");
  await node(page, "clear").press("Enter");
  await expect(rows(page)).toHaveCount(0);
  await node(page, "undo").press("Enter");
  await expect(rows(page)).toHaveCount(2);
  await verifyNoPaperResult(page, "8");
});

test("W53 older and malformed product drafts recover without losing paper answer or hint", async ({ page }) => {
  await start(page, "en");
  await openCase(page, "M072");
  await answer(page).fill("21");
  await page.locator("#library-hint-toggle").press("Enter");
  await expect(page.locator("#library-hint")).toBeVisible();
  const ordinaryEvidence = await getEvidence(page);
  for (const mode of ["older", "malformed"] as const) {
    await openPanel(page, "primes");
    await recordProduct(page, [1, 0, 0, 1]);
    await replaceStoredProducts(page, mode);
    expect((await page.reload())?.status()).toBe(200);
    await expect(page.locator("#library-question")).toContainText("M072");
    await expect(node(page, "toggle")).toHaveAttribute("aria-expanded", "false");
    await expect(panel(page)).toBeHidden();
    await verifyNoPaperResult(page, "21");
    await expect(page.locator("#library-hint")).toBeVisible();
  }
  await openPanel(page, "primes");
  await expect(rows(page)).toHaveCount(0);
  await expect(node(page, "preview")).toHaveAttribute("data-product", "1");
  expect(await getEvidence(page)).toEqual(ordinaryEvidence);
  await recordProduct(page, [1, 0, 0, 1]);
  await answer(page).fill("24");
  const words = libraryWords("en");
  await page.getByRole("button", { name: words.check, exact: true }).press("Enter");
  await expect(page.locator("#library-feedback")).toHaveAttribute("data-result", "correct");
  await expect(page.locator("#library-solution-heading")).toBeVisible();
  await restartProblem(page, "confirm");
  await verifyNoPaperResult(page);
  await openPanel(page, "primes");
  await expect(rows(page)).toHaveCount(0);
});

test("W53 rejects a contradictory saved one-bag result for size 3 without losing the paper draft", async ({ page }) => {
  await start(page, "en");
  await openCase(page, "M064");
  await answer(page).fill("8");
  await openPanel(page, "bags");
  await addSize(page, "1");
  await replaceStoredProducts(page, "contradiction");
  expect((await page.reload())?.status()).toBe(200);
  await expect(page.locator("#library-question")).toContainText("M064");
  await verifyNoPaperResult(page, "8");
  await openPanel(page, "bags");
  await expect(sizeInput(page)).toHaveValue("");
  await expect(rows(page)).toHaveCount(0);
  await expect(feedback(page)).not.toHaveAttribute("data-error", "one-bag");
  await addSize(page, "3");
  await expect(bagRow(page, 3)).toHaveAttribute("data-bags", "30");
  await checkList(page, "partial");
  await verifyNoPaperResult(page, "8");
});

test("W53 limits the work panels to their cases and leaves all six Activity cases unchanged", async ({ page }) => {
  await start(page, "en");
  await page.locator("#library-activity").selectOption("interactive");
  await expect(page.locator(".library-count strong")).toHaveText("6");
  expect(await page.locator(".library-results .library-result").evaluateAll(nodes =>
    nodes.map(item => item.id.replace("library-item-", "")))).toEqual(interactive);
  await page.locator(".library-clear").press("Enter");
  await openCase(page, "M007");
  await expect(node(page, "toggle")).toHaveCount(0);
  await backToCatalogue(page);
  await openCase(page, "M064");
  await expect(node(page, "toggle")).toBeVisible();
  await backToCatalogue(page);
  await openCase(page, "M072");
  await expect(node(page, "toggle")).toBeVisible();
});

test.describe("W53 localized narrow touch", () => {
  test.use({ viewport: { width: 320, height: 680 }, isMobile: true, hasTouch: true });

  for (const locale of locales) {
    test("keeps both partial lists and errors reachable at 320px and 200% in " + locale, async ({ page }, info) => {
      await start(page, locale);
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      await expect(page.locator("html")).toHaveCSS("font-size", "32px");
      await openCase(page, "M064", true);
      await openPanel(page, "bags", true);
      await expect(sizeInput(page)).toHaveAccessibleName(labels[locale].size);
      await expect(node(page, "add")).toHaveAccessibleName(labels[locale].add);
      await assertNarrow(page, [node(page, "toggle"), sizeInput(page), node(page, "add"), node(page, "check")]);
      await sizeInput(page).tap();
      await addSize(page, "90", true);
      await expect(feedback(page)).toHaveAttribute("data-error", "one-bag");
      await screenshot(panel(page), info, "products-M064-" + locale + "-320-200-rejected");
      await addSize(page, "45", true);
      await expect(bagRow(page, 45)).toHaveAttribute("data-bags", "2");
      await checkList(page, "partial", true);
      await assertNarrow(page, [node(page, "edit-45"), node(page, "remove-45")]);
      await verifyNoPaperResult(page);
      await backToCatalogue(page, true);

      await openCase(page, "M072", true);
      await openPanel(page, "primes", true);
      await expect(copies(page, 0)).toHaveAccessibleName(labels[locale].copies);
      await assertNarrow(page, [node(page, "toggle"), copies(page, 0), node(page, "add"), node(page, "check")]);
      await copies(page, 0).tap();
      await recordProduct(page, [2, 1, 1, 1], true);
      await recordProduct(page, [0, 0, 0, 0], true);
      await checkList(page, "partial", true);
      await expect(feedback(page)).toHaveText(locale === "en" ? /[a-z]{3}/iu : /\p{Script=Cyrillic}{3}/u);
      await assertNarrow(page, [node(page, "remove-2-1-1-1"), node(page, "remove-0-0-0-0")]);
      await verifyNoPaperResult(page);
      await screenshot(panel(page), info, "products-M072-" + locale + "-320-200-partial");
    });
  }
});
