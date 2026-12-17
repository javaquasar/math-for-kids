import { expect, test, type Locator, type Page } from "@playwright/test";

const editions = {
  en: { settings: "Settings", pause: "Pause", enlarge: /^Enlarge/ },
  uk: { settings: "Налаштування", pause: "Пауза", enlarge: /^Збільшити/ },
  ru: { settings: "Настройки", pause: "Пауза", enlarge: /^Увеличить/ },
};

async function checkFocus(dialog: Locator, step: string) {
  const visibility = await dialog.evaluate(async element => {
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    const active = document.activeElement;
    if (!(active instanceof HTMLElement) || !element.contains(active)) {
      return { active: active?.tagName, withinDialog: false, withinViewport: false };
    }
    const region = element.getBoundingClientRect();
    const box = active.getBoundingClientRect();
    const { outlineStyle, outlineWidth, outlineOffset } = getComputedStyle(active);
    const outline = outlineStyle === "none" ? 0 : Math.max(0, parseFloat(outlineWidth) + parseFloat(outlineOffset));
    const bounds = { top: box.top - outline, right: box.right + outline, bottom: box.bottom + outline, left: box.left - outline };
    const viewport = { top: 0, right: innerWidth, bottom: innerHeight, left: 0 };
    const scrollport = {
      top: region.top + element.clientTop, left: region.left + element.clientLeft,
      right: region.left + element.clientLeft + element.clientWidth,
      bottom: region.top + element.clientTop + element.clientHeight,
    };
    const fits = (outer: typeof bounds) => bounds.top >= outer.top - 1 && bounds.left >= outer.left - 1 &&
      bounds.right <= outer.right + 1 && bounds.bottom <= outer.bottom + 1;
    return {
      active: active.getAttribute("aria-label") ?? (active.textContent?.trim() || active.tagName),
      bounds, scrollport, viewport, outline,
      withinDialog: fits(scrollport), withinViewport: fits(viewport),
    };
  });
  expect.soft(visibility, step).toMatchObject({ withinDialog: true, withinViewport: true });
  expect.soft(visibility.outline, step).toBeGreaterThan(0);
}

async function inspectDialog(page: Page, opener: Locator, name: string) {
  await opener.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await checkFocus(dialog, `${name}: initial focus`);
  if (name === "Pause") {
    await expect(page.locator('[data-save-state="ready"]')).toBeAttached();
    await checkFocus(dialog, "Pause: after saving");
  }
  for (const key of ["Tab", "Tab", "Shift+Tab", "Shift+Tab"]) {
    await page.keyboard.press(key);
    await checkFocus(dialog, `${name}: ${key}`);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
  await expect(opener).toBeInViewport();
}

async function recordedOutcomes(page: Page) {
  return page.evaluate(() => new Promise<unknown[]>((resolve, reject) => {
    const open = indexedDB.open("math-for-kids");
    open.onupgradeneeded = () => open.transaction?.abort();
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const read = db.transaction("attempts").objectStore("attempts").getAll();
      read.onsuccess = () => {
        db.close();
        resolve(read.result.map(({ attempt, decision }) => ({ cardId: attempt.cardId, outcome: decision.outcome })));
      };
      read.onerror = () => { db.close(); reject(read.error); };
    };
  }));
}

test.use({ viewport: { width: 320, height: 480 }, reducedMotion: "reduce" });

for (const [locale, copy] of Object.entries(editions)) {
  for (const textSize of [100, 200]) {
    test(`${locale} dialogs keep keyboard focus visible at ${textSize}% text`, async ({ page }) => {
      await page.addInitScript(active => localStorage.setItem("math-for-kids.language", active), locale);
      const visit = async (path: string) => {
        await page.goto(path);
        await page.addStyleTag({ content: `html { font-size: ${textSize}% !important; }` });
        await expect(page.locator("html")).toHaveAttribute("lang", locale);
      };
      await visit("./");
      await inspectDialog(page, page.getByRole("button", { name: copy.settings, exact: true }), "Settings");

      await visit("review/C04/");
      const choice = page.getByRole("main").getByRole("radio").last();
      await choice.press("Space");
      await inspectDialog(page, page.getByRole("button", { name: copy.pause, exact: true }), "Pause");
      await expect(choice).toBeChecked();
      await expect(page.locator("#hint")).toHaveAttribute("aria-expanded", "false");

      await visit("problems/P01/");
      const draft = page.locator("#problem-text");
      await draft.fill("3");
      const figure = page.locator("[data-figure='groups']").getByRole("button", { name: copy.enlarge });
      await inspectDialog(page, figure, "Picture zoom");
      await inspectDialog(page, page.locator("#problem-reveal"), "Show why");
      await expect(draft).toHaveValue("3");
      await expect(page.locator("#problem-text")).toBeEditable();
      expect(await recordedOutcomes(page)).toEqual([]);

      await draft.fill("2");
      await page.locator("#problem-check").press("Enter");
      await expect.poll(() => recordedOutcomes(page)).toEqual([{ cardId: "P01", outcome: "independent" }]);
    });
  }
}
