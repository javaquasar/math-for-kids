import { existsSync } from "node:fs";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, switchLanguage, type Locale } from "./workshop-controls";
import { restartProblem } from "./library-restart-controls";

const node = (page: Page, suffix: string) => page.locator("#library-balance-" + suffix);
const search = (page: Page) => page.locator("#library-search");
const answer = (page: Page) => page.locator("#library-answer");
const panel = (page: Page) => node(page, "work");
const feedback = (page: Page) => node(page, "feedback");
const opening = (page: Page) => node(page, "opening");
const branch = (page: Page, name: string) => node(page, "branch-" + name);
const followUp = (page: Page, name: string) => node(page, "follow-up-" + name);
const locales = ["en", "uk", "ru"] as const;
const interactive = ["M071", "M079", "M102", "M104", "M107", "M113"];

const letters = [..."ABCD"];
const comparisons = Array.from({ length: 15 }, (_, i) => letters.filter((_, n) => (i + 1) & (1 << n)))
  .flatMap(left => Array.from({ length: 15 }, (_, i) => letters.filter((_, n) => (i + 1) & (1 << n)))
    .filter(right => left.length === right.length && left.every(tile => !right.includes(tile)))
    .map(right => left.join("") + ":" + right.join(""))).sort();
const allBranches = ["left", "balance", "right"] as const;
type Outcome = typeof allBranches[number];
const readings = {
  en: { left: "Left pan is heavier", balance: "Pans are level", right: "Right pan is heavier",
    pans: "Left pan — A. Right pan — B." },
  uk: { left: "Ліва шалька важча", balance: "Шальки врівноважені", right: "Права шалька важча",
    pans: "Ліва шалька — A. Права шалька — B." },
  ru: { left: "Левая чаша тяжелее", balance: "Чаши в равновесии", right: "Правая чаша тяжелее",
    pans: "Левая чаша — A. Правая чаша — B." },
};

async function screenshot(locator: Locator, info: TestInfo, name: string) {
  if (process.env.W54_SCREENSHOTS) await info.attach(name, {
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

async function openPanel(page: Page, touch = false) {
  const toggle = node(page, "toggle");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toHaveAccessibleName(/\p{L}{3}/u);
  await expect(panel(page)).toBeHidden();
  await activate(toggle, touch);
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(toggle).toHaveAttribute("aria-controls", "library-balance-work");
  await expect(panel(page)).toBeVisible();
  await expect(feedback(page)).toHaveAttribute("role", "status");
}

async function assertOptions(control: Locator) {
  const actual = await control.locator("option").evaluateAll(options =>
    options.map(option => (option as HTMLOptionElement).value));
  expect(actual[0]).toBe("");
  expect(actual.slice(1).sort()).toEqual(comparisons);
}

async function checkPlan(page: Page, result: string, touch = false) {
  await activate(node(page, "check"), touch);
  await expect(feedback(page)).toHaveAttribute("data-result", result);
  await expect(feedback(page)).toHaveText(/\p{L}{2}/u);
  await expect(page.locator("#library-solution-heading")).toHaveCount(0);
}

async function visibleBranches(page: Page, outcomes: readonly Outcome[]) {
  for (const outcome of allBranches) {
    if (outcomes.includes(outcome)) {
      await expect(branch(page, outcome)).toBeVisible();
      await expect(branch(page, outcome)).toHaveAttribute("data-outcome", outcome);
      await expect(followUp(page, outcome)).toBeVisible();
    } else await expect(branch(page, outcome)).toHaveCount(0);
  }
}

async function namedScale(page: Page, suffix: string, pans: RegExp) {
  const scale = node(page, suffix);
  await expect(scale).toHaveAttribute("role", "img");
  await expect(scale).toBeVisible();
  await expect(scale).toHaveAccessibleName(pans);
}

async function expectSpokenAB(page: Page, locale: Locale, outcome: Outcome) {
  const scale = node(page, "scale-" + outcome);
  await expect(scale).toHaveAccessibleName(readings[locale][outcome] + ". " + readings[locale].pans);
}

async function expectTrayGeometry(scale: Locator, outcome: Outcome) {
  const selector = (pan: string) => '[data-pan="' + pan + '"] .library-balance-tray';
  await expect(scale.locator(selector("left"))).toBeVisible();
  await expect(scale.locator(selector("right"))).toBeVisible();
  const drop = await scale.evaluate((element, locators) => {
    const left = element.querySelector(locators[0])?.getBoundingClientRect();
    const right = element.querySelector(locators[1])?.getBoundingClientRect();
    if (!left || !right) throw new Error("Missing rendered pan");
    return left.top - right.top;
  }, [selector("left"), selector("right")]);
  if (outcome === "left") expect(drop).toBeGreaterThan(1);
  else if (outcome === "right") expect(drop).toBeLessThan(-1);
  else expect(Math.abs(drop)).toBeLessThanOrEqual(1);
}

async function expectTilesWithinTrays(scale: Locator) {
  const tiles = await scale.locator(".library-balance-tray [data-tile]").evaluateAll(elements =>
    elements.map(element => {
      const tile = element.getBoundingClientRect();
      const holder = element.parentElement!;
      const tray = holder.getBoundingClientRect();
      const rim = getComputedStyle(holder);
      return {
        label: element.getAttribute("data-tile"),
        left: tile.left - tray.left - parseFloat(rim.borderLeftWidth),
        right: tray.right - parseFloat(rim.borderRightWidth) - tile.right,
        top: tile.top - tray.top - parseFloat(rim.borderTopWidth),
        bottom: tray.bottom - parseFloat(rim.borderBottomWidth) - tile.bottom,
      };
    }));
  expect(tiles.map(tile => tile.label).sort()).toEqual(["A", "B", "C", "D"]);
  for (const tile of tiles) {
    for (const edge of ["left", "right", "top", "bottom"] as const) {
      expect.soft(tile[edge], (await scale.getAttribute("id")) + " tile " + tile.label + " " + edge + " inner rim").toBeGreaterThanOrEqual(-0.5);
    }
  }
}
async function assertCompactLabel(page: Page) {
  const caption = opening(page).locator("..").locator(".library-filter-caption");
  await expect(caption).toBeVisible();
  await expect(caption).toHaveText("A + B | C + D");
  const measured = await caption.evaluate(element => {
    const area = element.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(element);
    return [...range.getClientRects()].map(line => ({
      inside: line.left >= Math.max(0, area.left) - 1 &&
        line.right <= Math.min(innerWidth, area.right) + 1 &&
        line.top >= area.top - 1 && line.bottom <= area.bottom + 1,
    }));
  });
  expect(measured.length).toBeGreaterThan(0);
  expect(measured.every(line => line.inside)).toBe(true);
}

async function setFollowing(page: Page, order: readonly (readonly [Outcome, string])[]) {
  for (const [outcome, comparison] of order) {
    await followUp(page, outcome).selectOption(comparison);
    await expect(followUp(page, outcome)).toHaveValue(comparison);
  }
}

async function verifyNoPaperResult(page: Page, value = "") {
  await expect(answer(page)).toHaveValue(value);
  await expect(page.locator("#library-feedback")).toBeEmpty();
  await expect(page.locator("#library-solution-heading")).toHaveCount(0);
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

async function replaceStoredBalance(page: Page, mode: "older" | "malformed") {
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
          const key = "library-v1/case/M028";
          const draft = { ...profile.slices[key] };
          if (modification === "older") delete draft.balance;
          else draft.balance = {
            open: true, checked: true, plan: { opening: "AB:CD", followUps: { balance: "A:B" } }, undo: [],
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

test("W54 starts blank, requires each actual branch and accepts a plan that finds the tile independently of its weight", async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await start(page, "en");
  await openCase(page, "M028");
  const evidence = await getEvidence(page);
  await openPanel(page);
  await expect(opening(page)).toHaveValue("");
  await expect(opening(page)).toHaveAccessibleName(/\p{L}{3}/u);
  await assertOptions(opening(page));
  await visibleBranches(page, []);
  await expect(feedback(page)).not.toHaveAttribute("data-result", "guaranteed");
  await checkPlan(page, "missing-opening");

  await opening(page).focus();
  await opening(page).press("ArrowDown");
  await expect(opening(page)).not.toHaveValue("");
  await opening(page).selectOption("A:B");
  await visibleBranches(page, allBranches);
  await namedScale(page, "opening-scale", /\bA\b.*\bB\b/u);
  for (const outcome of allBranches) {
    await assertOptions(followUp(page, outcome));
    await expect(followUp(page, outcome)).toHaveValue("");
    await expect(node(page, "scale-" + outcome)).toHaveAttribute("data-outcome", outcome);
    await namedScale(page, "scale-" + outcome, /\bA\b.*\bB\b/u);
    await expectSpokenAB(page, "en", outcome);
    await expectTrayGeometry(node(page, "scale-" + outcome), outcome);
    await checkPlan(page, "missing-follow-up");
    await expect(feedback(page)).toHaveAttribute("data-first", outcome);
    await followUp(page, outcome).selectOption("A:C");
    await namedScale(page, "next-scale-" + outcome, /\bA\b.*\bC\b/u);
  }

  await checkPlan(page, "guaranteed");
  await verifyNoPaperResult(page);
  await expect(page.locator("#library-hint")).toHaveCount(0);
  expect(await panel(page).ariaSnapshot()).not.toMatch(/\b(?:minimum|fewest|smallest)\b[^\n]{0,32}\b(?:two|2)\b/iu);
  expect(await getEvidence(page)).toEqual(evidence);
  await screenshot(page.locator(".library-case"), info, "balance-M028-en-wide-guaranteed");
});

test("W54 rejects a heavier-only guess, invalidates a changed opening and accepts a reversed alternative", async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await start(page, "ru");
  await openCase(page, "M028");
  const evidence = await getEvidence(page);
  await openPanel(page);
  await opening(page).selectOption("AB:CD");
  await visibleBranches(page, ["left", "right"]);
  await setFollowing(page, [["right", "C:D"], ["left", "A:B"]]);
  await checkPlan(page, "unresolved");
  await expect(feedback(page)).toHaveAttribute("data-first", "left");
  await expect(feedback(page)).toHaveAttribute("data-second", "balance");
  await expect(feedback(page)).toHaveText(/\bC\b.*\bD\b/u);
  await expectTrayGeometry(node(page, "scale-left"), "left");
  await expectTrayGeometry(node(page, "next-scale-left"), "balance");
  await expect(node(page, "scale-right")).toBeVisible();
  await screenshot(page.locator(".library-case"), info, "balance-M028-ru-wide-unresolved");
  for (const suffix of ["opening-scale", "scale-left", "scale-right"]) {
    await expectTilesWithinTrays(node(page, suffix));
  }

  await opening(page).selectOption("B:A");
  await visibleBranches(page, allBranches);
  for (const outcome of allBranches) await expect(followUp(page, outcome)).toHaveValue("");
  await expect(feedback(page)).not.toHaveAttribute("data-result", "unresolved");
  await node(page, "undo").press("Enter");
  await expect(opening(page)).toHaveValue("AB:CD");
  await visibleBranches(page, ["left", "right"]);
  await expect(followUp(page, "left")).toHaveValue("A:B");
  await expect(followUp(page, "right")).toHaveValue("C:D");
  await node(page, "clear").press("Enter");
  await expect(opening(page)).toHaveValue("");
  await visibleBranches(page, []);
  await node(page, "undo").press("Enter");
  await expect(opening(page)).toHaveValue("AB:CD");
  await expect(followUp(page, "left")).toHaveValue("A:B");

  await opening(page).selectOption("B:A");
  await setFollowing(page, [["right", "AB:CD"], ["balance", "D:B"], ["left", "AB:CD"]]);
  await checkPlan(page, "guaranteed");
  await namedScale(page, "next-scale-balance", /\bD\b.*\bB\b/u);
  await screenshot(page.locator(".library-case"), info, "balance-M028-ru-wide-guaranteed");
  await expectTilesWithinTrays(node(page, "next-scale-left"));
  await expectTilesWithinTrays(node(page, "next-scale-right"));
  await verifyNoPaperResult(page);
  expect(await getEvidence(page)).toEqual(evidence);
});

test("W54 retains a checked plan through collapse, reload and language selection, and ordinary Retry clears it", async ({ page }) => {
  await start(page, "en");
  await openCase(page, "M028");
  await answer(page).fill("9");
  await page.locator("#library-hint-toggle").press("Enter");
  await expect(page.locator("#library-hint")).toBeVisible();
  const ordinaryEvidence = await getEvidence(page);
  await openPanel(page);
  await opening(page).selectOption("A:B");
  await setFollowing(page, [["left", "AB:CD"], ["right", "AB:CD"], ["balance", "D:B"]]);
  await checkPlan(page, "guaranteed");
  const englishFeedback = await feedback(page).innerText();
  await node(page, "toggle").press("Enter");
  await expect(panel(page)).toBeHidden();
  await expect(node(page, "toggle")).toBeFocused();
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await expect(page.locator("#library-question")).toContainText("M028");
  await openPanel(page);
  await expect(opening(page)).toHaveValue("A:B");
  await expect(followUp(page, "balance")).toHaveValue("D:B");
  await expect(feedback(page)).toHaveAttribute("data-result", "guaranteed");
  await switchLanguage(page, "en", "uk");
  await expect(followUp(page, "balance")).toHaveValue("D:B");
  await expect(feedback(page)).toHaveAttribute("data-result", "guaranteed");
  await expect(feedback(page)).not.toHaveText(englishFeedback);
  await verifyNoPaperResult(page, "9");
  await expect(page.locator("#library-hint")).toBeVisible();
  expect(await getEvidence(page)).toEqual(ordinaryEvidence);

  await answer(page).fill("2");
  const words = libraryWords("uk");
  await page.getByRole("button", { name: words.check, exact: true }).press("Enter");
  await expect(page.locator("#library-feedback")).toHaveAttribute("data-result", "correct");
  await expect(page.locator("#library-solution-heading")).toBeVisible();
  await restartProblem(page, "confirm");
  await verifyNoPaperResult(page);
  await expect(page.locator("#library-hint")).toHaveCount(0);
  await openPanel(page);
  await expect(opening(page)).toHaveValue("");
  await visibleBranches(page, []);
});

test("W54 an older or malformed plan leaves the ordinary draft usable", async ({ page }) => {
  await start(page, "en");
  await openCase(page, "M028");
  await answer(page).fill("9");
  await page.locator("#library-hint-toggle").press("Enter");
  await expect(page.locator("#library-hint")).toBeVisible();
  const ordinary = await getEvidence(page);
  for (const mode of ["older", "malformed"] as const) {
    await openPanel(page);
    await opening(page).selectOption("A:B");
    await followUp(page, "left").selectOption("A:C");
    await replaceStoredBalance(page, mode);
    expect((await page.reload())?.status()).toBe(200);
    await expect(page.locator("#library-question")).toContainText("M028");
    await expect(node(page, "toggle")).toHaveAttribute("aria-expanded", "false");
    await verifyNoPaperResult(page, "9");
    await expect(page.locator("#library-hint")).toBeVisible();
  }
  await openPanel(page);
  await expect(opening(page)).toHaveValue("");
  await visibleBranches(page, []);
  expect(await getEvidence(page)).toEqual(ordinary);
});

test("W54 adds a case-local planner and preserves the six original Activity results", async ({ page }) => {
  await start(page, "en");
  await page.locator("#library-activity").selectOption("interactive");
  await expect(page.locator(".library-count strong")).toHaveText("6");
  expect(await page.locator(".library-results .library-result").evaluateAll(nodes =>
    nodes.map(item => item.id.replace("library-item-", "")))).toEqual(interactive);
  await page.locator(".library-clear").press("Enter");
  await openCase(page, "M007");
  await expect(node(page, "toggle")).toHaveCount(0);
  await page.locator(".library-list-return").first().press("Enter");
  await openCase(page, "M028");
  await expect(node(page, "toggle")).toBeVisible();
});

test.describe("W54 localized narrow touch", () => {
  test.use({ viewport: { width: 320, height: 680 }, isMobile: true, hasTouch: true });

  for (const locale of locales) {
    test("keeps outcomes, scale labels and decisions usable at 320px and 200% in " + locale, async ({ page }, info) => {
      await start(page, locale);
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      await expect(page.locator("html")).toHaveCSS("font-size", "32px");
      await openCase(page, "M028", true);
      const evidence = await getEvidence(page);
      await openPanel(page, true);
      await assertNarrow(page, [node(page, "toggle"), opening(page), node(page, "check")]);
      await opening(page).tap();
      await opening(page).selectOption("AB:CD");
      await assertCompactLabel(page);
      await visibleBranches(page, ["left", "right"]);
      await setFollowing(page, [["left", "A:B"], ["right", "C:D"]]);
      await checkPlan(page, "unresolved", true);
      await expect(feedback(page)).toHaveAttribute("data-first", "left");
      await expect(feedback(page)).toHaveAttribute("data-second", "balance");
      await assertNarrow(page, [followUp(page, "left"), followUp(page, "right"), node(page, "undo")]);
      await screenshot(panel(page), info, "balance-M028-" + locale + "-320-200-unresolved");
      await screenshot(branch(page, "left"), info, "balance-M028-" + locale + "-320-200-branch-detail");
      for (const suffix of ["opening-scale", "scale-left", "scale-right"]) {
        await expectTilesWithinTrays(node(page, suffix));
      }
      await opening(page).selectOption("A:B");
      for (const outcome of allBranches) {
        await expectSpokenAB(page, locale, outcome);
        await expectTrayGeometry(node(page, "scale-" + outcome), outcome);
      }
      await setFollowing(page, [["right", "AB:CD"], ["balance", "D:B"], ["left", "AB:CD"]]);
      await checkPlan(page, "guaranteed", true);
      await expect(feedback(page)).toHaveText(locale === "en" ? /[a-z]{3}/iu : /\p{Script=Cyrillic}{3}/u);
      await namedScale(page, "next-scale-balance", /\bD\b.*\bB\b/u);
      await assertNarrow(page, [followUp(page, "balance"), node(page, "clear")]);
      await verifyNoPaperResult(page);
      expect(await getEvidence(page)).toEqual(evidence);
      await screenshot(panel(page), info, "balance-M028-" + locale + "-320-200-guaranteed");
      await expectTilesWithinTrays(node(page, "next-scale-left"));
      await expectTilesWithinTrays(node(page, "next-scale-right"));
    });
  }
});
