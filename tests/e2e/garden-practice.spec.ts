import { expect, test, type Page } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (location.protocol.startsWith("http") && !localStorage.getItem("math-for-kids.language")) {
      localStorage.setItem("math-for-kids.language", "en");
    }
  });
});

type Attempt = {
  eventId: string;
  activityKind: "problem";
  cardId: string;
  caseId: string;
  locale: string;
  method: string;
  outcome: string;
  rawOutcome?: string;
  equivalenceId: string;
  declaredChoice?: string;
};

function attempts(page: Page, store: "attempts" | "pending" = "attempts") {
  return page.evaluate((name) => new Promise<Attempt[]>((resolve, reject) => {
    const open = indexedDB.open("math-for-kids");
    open.onupgradeneeded = () => open.transaction?.abort();
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const connection = open.result;
      const read = connection.transaction(name).objectStore(name).getAll();
      read.onsuccess = () => {
        connection.close();
        resolve(read.result.map(({ attempt, decision }: { attempt: Attempt; decision?: { outcome: string } }) =>
          ({ ...attempt, rawOutcome: attempt.outcome, outcome: decision?.outcome ?? attempt.outcome }))
          .filter(attempt => attempt.activityKind === "problem"));
      };
      read.onerror = () => { connection.close(); reject(read.error); };
    };
  }), store);
}

function button(page: Page, name: string) {
  return page.getByRole("button", { name, exact: true });
}

function response(page: Page) {
  return page.locator("#problem-text");
}

async function submitNumber(page: Page, value: string) {
  await response(page).fill(value);
  const check = page.locator("#problem-check");
  await expect(check).toBeEnabled();
  await check.press("Enter");
}

async function changeLanguage(page: Page, from: string, name: string, apply: string) {
  await button(page, from).press("Enter");
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("radio", { name, exact: true }).check();
  await dialog.getByRole("button", { name: apply, exact: true }).press("Enter");
  await expect(dialog).toHaveCount(0);
}

async function expectRecording(page: Page, expected: Partial<Attempt>) {
  await expect.poll(() => attempts(page)).toEqual([expect.objectContaining(expected)]);
}

test("search, full set and visual rule preserve the original draft and return links", async ({ page }) => {
  await page.goto("practice/");
  const search = page.locator("#problem-search");
  await search.fill("seeds");
  await expect(page.locator("#problem-P01")).toBeVisible();
  await expect(page.locator("#problem-P02")).toBeVisible();
  await expect(page.locator("#problem-P03")).toHaveCount(0);
  await page.locator("#full-set").press("Enter");
  await expect(page).toHaveURL(/\/collections\/garden-club\/$/);
  await expect(page.locator("#entry-P03")).toBeVisible();
  await page.locator("#entry-P01").press("Enter");
  await expect(page).toHaveURL(/\/problems\/P01\/$/);
  const figures = page.locator("main [data-figure]");
  await expect(figures).toHaveCount(2);
  const sequence = () => figures.evaluateAll(items => items.map(item => item.getAttribute("data-figure")));
  const before = await sequence();
  expect(before.at(-1)).toBe("groups");
  await expect(response(page)).toHaveAccessibleName("Seeds left");
  await response(page).fill("3");
  await page.locator("#problem-hint").press("Enter");
  await page.locator("#problem-rule").press("Enter");
  await expect(page).toHaveURL(/\/reference\/rule\/R2\/$/);
  await expect(page.locator('[data-asset$="garden-rule.svg"] img')).toBeVisible();
  await expect(page.getByRole("heading", { name: "The remainder rule", exact: true, level: 1 })).toBeFocused();
  await page.getByRole("link", { name: "Back to my problem", exact: true }).press("Enter");
  await expect(page).toHaveURL(/\/problems\/P01\/$/);
  await expect(response(page)).toHaveValue("3");
  await expect(response(page)).toBeFocused();
  expect(await sequence()).toEqual(before);
  expect(await attempts(page)).toEqual([]);

  await submitNumber(page, " 002 ");
  await expectRecording(page, { cardId: "P01", locale: "en", method: "number", outcome: "assisted" });
  await page.locator("#back").press("Enter");
  await expect(page.locator("#entry-P01")).toBeFocused();
  await page.locator("#back").press("Enter");
  await expect(page.locator("#full-set")).toBeFocused();
  await expect(search).toHaveValue("seeds");
  await page.locator("#problem-clear").press("Enter");
  await expect(search).toHaveValue("");
  await expect(page.locator("#problem-P03")).toBeVisible();
});

test("Garden Back keeps keyboard focus while the R2 picture finishes loading", async ({ page }) => {
  let releasePicture!: () => void;
  const heldPicture = new Promise<void>(resolve => { releasePicture = resolve; });
  await page.route("**/media/garden-rule.svg", async route => {
    await heldPicture;
    await route.continue();
  });
  const back = page.getByRole("link", { name: "Back to my problem", exact: true });
  const picture = page.locator('[data-asset$="garden-rule.svg"] img');
  try {
    await page.goto("problems/P01/");
    await response(page).fill("3");
    await page.locator("#problem-rule").press("Enter");
    await expect(page).toHaveURL(/\/reference\/rule\/R2\/$/);
    await back.focus();
    await expect(back).toBeFocused();
    await expect(picture).toHaveCount(0);
  } finally {
    releasePicture();
  }

  await expect(picture).toBeVisible();
  // Garden updates the title in the same frame as its entry focus.
  await expect(page).toHaveTitle("The remainder rule · Math for Kids");
  await expect(back).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/problems\/P01\/$/);
  await expect(response(page)).toHaveValue("3");
  await expect(response(page)).toBeFocused();
});

test("missing P01 pots block grading and retry restores the original figure", async ({ page }) => {
  let blocked = true;
  await page.route("**/media/p01-a-pots.svg", route => blocked ? route.abort() : route.continue());
  await page.goto("problems/P01/");
  const groups = page.locator("[data-figure='groups']");
  const retry = button(page, "Try loading again");
  await expect(retry).toBeVisible();
  const check = page.locator("#problem-check");
  if (await check.count()) await expect(check).toBeDisabled();
  expect(await attempts(page)).toEqual([]);
  blocked = false;
  await retry.press("Enter");
  await expect(groups).toHaveAttribute("data-asset", /p01-a-pots\.svg$/);
  const pots = groups.locator("img");
  await expect(pots).toBeVisible();
  await expect.poll(() => pots.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);

  await submitNumber(page, "2 seeds");
  await expect(page.getByText("Enter a whole number using digits.", { exact: true })).toBeVisible();
  await expect(response(page)).toBeFocused();
  await expect(response(page)).toHaveValue("2 seeds");
  expect(await attempts(page)).toEqual([]);
  await submitNumber(page, "2");
  await expectRecording(page, { cardId: "P01", caseId: "A", outcome: "independent" });
});

test("P02 cancels early disclosure and records only the final revised rating from Challenges", async ({ page }) => {
  await page.goto("collections/garden-club/");
  await page.locator("#entry-P02").press("Enter");
  await expect(page.locator("[data-figure='context']")).toHaveCount(1);
  const original = "One more seed fits in each of the four pots. Then two seeds remain.";
  await response(page).fill(original);
  await page.locator("#problem-reveal").press("Enter");
  const warning = page.getByRole("dialog");
  await expect(warning.getByRole("button", { name: "Show solution", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(warning).toHaveCount(0);
  await expect(response(page)).toHaveValue(original);
  await page.goto("challenges/");
  await page.locator("#challenge-P02").press("Enter");
  await expect(response(page)).toHaveValue(original);
  await page.locator("#problem-compare").press("Enter");
  const rating = page.locator("#rating-independent");
  await expect(rating).not.toBeChecked();
  await expect(page.locator("#rating-assisted")).not.toBeChecked();
  await expect(page.locator("#rating-miss")).not.toBeChecked();
  await expect(page.getByText(original, { exact: true })).toBeVisible();
  await button(page, "Edit my idea").press("Enter");
  await response(page).fill("Six minus four leaves two. Two cannot fill all four pots.");
  await button(page, "Return to my original work").press("Enter");
  await expect(page.getByText(original, { exact: true })).toBeVisible();
  await button(page, "Edit my idea").press("Enter");
  await page.locator("#problem-compare").press("Enter");
  await rating.check();
  expect(await attempts(page)).toEqual([]);
  await page.locator("#problem-save").press("Enter");
  await expectRecording(page, { cardId: "P02", method: "self-assessment", declaredChoice: "independent", outcome: "assisted" });
  await page.locator("#back").press("Enter");
  await expect(page.locator("#challenge-P02")).toBeFocused();
});

test("P02 paper work compares without requiring text and saves a self-reported miss", async ({ page }) => {
  await page.goto("problems/P02/");
  await expect(page.locator("[data-figure='context']")).toHaveCount(1);
  await expect(response(page)).toHaveValue("");
  await page.locator("#problem-paper").check();
  await page.locator("#problem-compare").press("Enter");
  await page.locator("#rating-miss").check();
  expect(await attempts(page)).toEqual([]);
  await page.locator("#problem-save").press("Enter");
  await expectRecording(page, { cardId: "P02", method: "self-assessment", declaredChoice: "miss", outcome: "miss" });
  await page.reload();
  await expect(page.locator("#problem-save")).toHaveCount(0);
  expect(await attempts(page)).toHaveLength(1);
});

test("P03 checks both controls together and inherits C10 disclosure in Challenges", async ({ page }) => {
  await page.goto("review/C10/");
  await button(page, "Get a hint").press("Enter");
  await button(page, "Show why").press("Enter");
  await expect(page.getByText("Let’s look together", { exact: true })).toBeVisible();
  await page.goto("challenges/");
  await page.locator("#challenge-P03").press("Enter");
  await expect(page).toHaveURL(/\/problems\/P03\/$/);
  await expect(page.locator("#challenges")).toHaveAttribute("aria-current", "page");
  await expect(page.locator("#practice")).not.toHaveAttribute("aria-current", "page");
  await expect(response(page)).toHaveAccessibleName("Tray capacity");
  await expect(page.locator("[data-figure='context']")).toHaveCount(1);
  await submitNumber(page, "18");
  await expect(page.locator("main :focus")).toHaveAttribute("type", "radio");
  await expect(response(page)).toHaveValue("18");
  expect(await attempts(page)).toEqual([]);
  await page.locator("#fit-no").check();
  await page.locator("#problem-check").press("Enter");
  await expectRecording(page, { cardId: "P03", caseId: "A", method: "combined", equivalenceId: "C10-A", rawOutcome: "assisted", outcome: "assisted" });
});

test("P03 records one miss for a correct capacity and incorrect fit decision", async ({ page }) => {
  await page.goto("problems/P03/");
  await page.locator("#fit-yes").check();
  await page.locator("#problem-check").press("Enter");
  await expect(response(page)).toBeFocused();
  await expect(page.locator("#fit-yes")).toBeChecked();
  expect(await attempts(page)).toEqual([]);
  await submitNumber(page, "18");
  await expectRecording(page, { cardId: "P03", method: "combined", outcome: "miss" });
});

test("P01 retries a miss and accepts zero on a fresh case", async ({ page }) => {
  await page.goto("problems/P01/");
  await submitNumber(page, "3");
  await expectRecording(page, { cardId: "P01", caseId: "A", outcome: "miss" });

  await page.locator("#problem-retry").press("Enter");
  await expect(response(page)).toBeFocused();
  expect(await attempts(page)).toHaveLength(1);
  await submitNumber(page, "2");
  await expect.poll(async () => (await attempts(page)).map(({ caseId, outcome }) => `${caseId}/${outcome}`).sort())
    .toEqual(["A/assisted", "A/miss"]);

  await page.locator("#problem-another").press("Enter");
  await expect(response(page)).toHaveValue("");
  await expect(page.locator('[data-asset$="p01-b-pots.svg"] img')).toBeVisible();
  await submitNumber(page, "0");
  await expect.poll(async () => (await attempts(page)).map(({ caseId, outcome }) => `${caseId}/${outcome}`).sort())
    .toEqual(["A/assisted", "A/miss", "B/independent"]);
});

test("revealing P03 carries assistance back to the equivalent C10 case", async ({ page }) => {
  // Keep the existing A draft so this tests transfer of help on a return, not fresh-case selection.
  await page.goto("review/C10/");
  await page.getByRole("textbox", { name: "Product", exact: true }).fill("18");
  await expect(page.locator('[data-save-state="ready"]')).toBeVisible();
  await page.goto("problems/P03/");
  await expect(page.locator("#problem-reveal")).toBeEnabled();
  await page.locator("#problem-reveal").press("Enter");
  await page.getByRole("dialog").getByRole("button", { name: "Show solution", exact: true }).press("Enter");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator(".garden-answer [data-figure=solution] img")).toBeVisible();
  expect(await attempts(page)).toEqual([]);

  await page.goto("review/C10/");
  await expect(page.getByRole("textbox", { name: "Product", exact: true })).toHaveValue("18");
  await page.getByRole("radio", { name: "No", exact: true }).check();
  await button(page, "Check").press("Enter");
  await expect(page.getByRole("heading", { name: "You got it with help!", exact: true })).toBeVisible();
});

test("language-specific drafts survive reload and interrupted submission retains its original receipt", async ({ page }) => {
  await page.goto("problems/P01/");
  await response(page).fill("02");
  await changeLanguage(page, "Change language, English", "Українська", "Apply");
  await expect(response(page)).toHaveValue("");
  await response(page).fill("3");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "uk");
  await expect(response(page)).toHaveValue("3");
  await changeLanguage(page, "Змінити мову, Українська", "English", "Застосувати");
  await expect(page.locator("#language")).toBeFocused();
  await expect(response(page)).toHaveValue("02");

  await page.evaluate(() => {
    const original = IDBObjectStore.prototype.add;
    IDBObjectStore.prototype.add = function (...args) {
      const request = original.apply(this, args);
      if (this.name === "attempts") {
        IDBObjectStore.prototype.add = original;
        const transaction = this.transaction;
        request.addEventListener("success", () => transaction.abort(), { once: true });
      }
      return request;
    };
  });
  const check = page.locator("#problem-check");
  await expect(check).toBeEnabled();
  await check.press("Enter");
  const recovery = button(page, "Try saving again");
  await expect(recovery).toBeVisible();
  const [staged] = await attempts(page, "pending");
  expect(staged).toMatchObject({ cardId: "P01", locale: "en", outcome: "independent" });
  expect(await attempts(page)).toEqual([]);
  await page.reload();
  await recovery.press("Enter");
  await expectRecording(page, { eventId: staged.eventId, cardId: "P01", locale: "en", outcome: "independent" });
  expect(await attempts(page, "pending")).toEqual([]);
});

for (const width of [320, 360, 768, 944]) {
  test(`P01 figure zoom and keyboard return fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("problems/P01/");
    if (width <= 360) await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    const enlarge = page.locator("[data-figure='groups']").getByRole("button", { name: /^Enlarge/ });
    await expect(enlarge).toBeVisible();
    const bounds = await enlarge.boundingBox();
    expect(bounds?.width).toBeGreaterThanOrEqual(44);
    expect(bounds?.height).toBeGreaterThanOrEqual(44);
    const viewportFits = () => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
    expect(await viewportFits()).toBe(true);
    await enlarge.press("Enter");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Zoom in", exact: true }).press("Enter");
    expect(await viewportFits()).toBe(true);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(enlarge).toBeFocused();
    expect(await attempts(page)).toEqual([]);
  });
}

test("reopening an edited first comparison from the second version restores the original", async ({ page }) => {
  await page.goto("problems/P02/");
  await response(page).fill("Six seeds for four pots.");
  await page.locator("#problem-compare").click();
  await button(page, "Edit my idea").click();
  await response(page).fill("Four in the pots, two left over.");
  await page.locator("#problem-another").click();
  await expect(response(page)).toHaveValue("");
  await page.reload();
  await page.locator("#problem-another").click();
  await expect(response(page)).toHaveValue("Four in the pots, two left over.");
  await button(page, "Return to my original work").click();
  await expect(page.getByText("Six seeds for four pots.")).toBeVisible();
  expect(await attempts(page)).toEqual([]);
});

test("canceling a protected term in a rule returns to the problem without giving help", async ({ page }) => {
  await page.goto("review/C06/");
  await page.getByRole("textbox").fill("unfinished");
  await page.locator("#practice").click();
  await page.locator("#problem-P01").click();
  await response(page).fill("2");
  await page.locator("#problem-rule").click();
  await page.locator("#keep-trying").click();
  await expect(response(page)).toBeFocused();
  await expect(response(page)).toHaveValue("2");
  await page.locator("#problem-check").click();
  await expectRecording(page, { cardId: "P01", outcome: "independent" });
  await page.locator("#back").click();
  await expect(page.locator("#problem-P01")).toBeFocused();
});

test("a missing worked figure cannot grade a later edit on retry", async ({ page }) => {
  let blocked = true;
  await page.route("**/media/p01-a-distribution.svg", route => blocked ? route.abort() : route.continue());
  await page.goto("problems/P01/");
  await submitNumber(page, "3");
  const retry = button(page, "Try loading again");
  await expect(retry).toBeVisible();
  blocked = false;
  await retry.click();
  await expect(page.locator("#problem-check")).toBeEnabled();
  await expect(response(page)).toHaveValue("3");
  expect(await attempts(page)).toEqual([]);
  await submitNumber(page, "2");
  await expectRecording(page, { outcome: "independent" });
});

test("switching languages keeps case B and restores only that language's work", async ({ page }) => {
  await page.goto("problems/P01/");
  await submitNumber(page, "2");
  await page.locator("#problem-another").click();
  await response(page).fill("00");
  await changeLanguage(page, "Change language, English", "Українська", "Apply");
  await expect(page.locator('[data-asset$="p01-b-packs-uk.svg"] img')).toBeVisible();
  await expect(response(page)).toHaveValue("");
  await response(page).fill("7");
  await changeLanguage(page, "Змінити мову, Українська", "Русский", "Застосувати");
  await expect(page.locator('[data-asset$="p01-b-packs-ru.svg"] img')).toBeVisible();
  await expect(response(page)).toHaveValue("");
  await changeLanguage(page, "Сменить язык, Русский", "English", "Применить");
  await expect(page.locator('[data-asset$="p01-b-packs-en.svg"] img')).toBeVisible();
  await expect(response(page)).toHaveValue("00");
  expect(await attempts(page)).toHaveLength(1);
});

test("checking the transposed array records assisted work for P03 A", async ({ page }) => {
  await page.goto("learn/arrays/rows-and-tiles/");
  await button(page, "Check a frame").click();
  for (const [name, value] of [["Frame columns", "3"], ["Frame rows", "6"], ["Tiles", "19"]]) {
    await page.getByRole("combobox", { name, exact: true }).selectOption(value);
  }
  await button(page, "Check fit").click();
  await expect(page.getByRole("status")).toContainText("1 spare");
  await page.locator("#challenges").click();
  await page.locator("#challenge-P03").click();
  await page.locator("#fit-no").check();
  await submitNumber(page, "18");
  await expectRecording(page, { cardId: "P03", caseId: "A", rawOutcome: "assisted", outcome: "assisted" });
});

for (const [locale, language, paper, capacity] of [
  ["uk", "Українська", "Моя відповідь на папері", "Кількість місць у лотку"],
  ["ru", "Русский", "Мой ответ на бумаге", "Количество мест в лотке"],
]) {
  test(`complete the three set entries in ${locale} using a touch viewport`, async ({ browser, baseURL }) => {
    const page = await browser.newPage({ baseURL, hasTouch: true, viewport: { width: 360, height: 800 } });
    try {
      await page.goto("collections/garden-club/");
      const dialog = page.getByRole("dialog");
      await dialog.getByRole("radio", { name: language }).check();
      await dialog.getByRole("button", { name: locale === "uk" ? "Продовжити" : "Продолжить", exact: true }).tap();
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await page.locator("#entry-P01").tap();
      await expect(page.locator(`[data-asset$="p01-a-packs-${locale}.svg"] img`)).toBeVisible();
      await response(page).fill("2");
      await page.locator("#problem-check").tap();
      await page.locator("#problem-next").tap();
      await expect(page.locator("#problem-paper")).toHaveAccessibleName(paper);
      await page.locator("#problem-paper").tap();
      await page.locator("#problem-compare").tap();
      await page.locator("#rating-independent").tap();
      await page.locator("#problem-save").tap();
      await page.locator("#problem-next").tap();
      await expect(response(page)).toHaveAccessibleName(capacity);
      await response(page).fill("18");
      await page.locator("#fit-no").tap();
      await page.locator("#problem-check").tap();
      await page.locator("#finish-set").tap();
      await expect(page.locator("#entry-P03")).toBeFocused();
      const saved = await attempts(page);
      expect(saved.map(item => item.cardId).sort()).toEqual(["P01", "P02", "P03"]);
      expect(saved.every(item => item.locale === locale && item.outcome === "independent")).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    } finally {
      await page.close();
    }
  });
}
