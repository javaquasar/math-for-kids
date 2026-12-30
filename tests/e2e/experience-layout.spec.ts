import { expect, test, type Locator, type Page } from "@playwright/test";
import { heading } from "./c04-fixture";

const editions = {
  en: { label: "Oranges left", select: "Select a loose orange", give: "Give to plate 1",
    correct: "You got it!", assisted: "You got it with help!", another: "Try another" },
  uk: { label: "Скільки залишилося апельсинів", select: "Вибрати апельсин поза тарілками", give: "Покласти на тарілку 1",
    correct: "Правильно!", assisted: "Правильно з підказкою!", another: "Інший приклад" },
  ru: { label: "Сколько осталось апельсинов", select: "Выбрать апельсин вне тарелок", give: "Положить на тарелку 1",
    correct: "Верно!", assisted: "Верно с подсказкой!", another: "Другой пример" },
};

type Locale = keyof typeof editions;

async function setLocale(page: Page, locale: Locale) {
  await page.addInitScript(active => localStorage.setItem("math-for-kids.language", active), locale);
}

async function open(page: Page, locale: Locale, card: "C05" | "C07") {
  await setLocale(page, locale);
  await page.goto(`review/${card}/`);
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
}

const keyboardTest = test.extend<{ keyboardLocale: Locale; keyboardCard: Page }>({
  keyboardLocale: ["en", { option: true }],
  keyboardCard: [async ({ page, keyboardLocale }, use) => {
    await setLocale(page, keyboardLocale);
    await page.goto("review/C05/", { waitUntil: "commit" });

    const input = page.locator('[data-save-state="ready"]').getByRole("textbox", {
      name: editions[keyboardLocale].label, exact: true,
    });
    await input.waitFor({ state: "visible" });
    await expect(input).toBeEditable();
    await expect(page.locator("html")).toHaveAttribute("lang", keyboardLocale);
    await page.locator("#sharing-work-tools").waitFor({ state: "visible" });
    await page.locator("#sharing-work-return").waitFor({ state: "visible" });
    await page.getByTestId("division-board").waitFor({ state: "visible" });

    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await expect(page.locator("html")).toHaveCSS("font-size", "32px");
    await page.evaluate(async () => { await document.fonts.ready; });
    await use(page);
  // Give cold startup a bounded budget of its own. Keyboard interactions keep the default test timeout.
  }, { timeout: 45_000 }],
});

async function expectTarget(control: Locator) {
  await expect(control).toBeVisible();
  const size = await control.boundingBox();
  expect(size?.width).toBeGreaterThanOrEqual(44);
  expect(size?.height).toBeGreaterThanOrEqual(44);
}

function overflow(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
}

async function expectBoardAndResponse(page: Page, nodes: Locator) {
  const bounds = () => nodes.evaluateAll(items => {
    const boxes = items.map(item => item.getBoundingClientRect());
    return { top: Math.min(...boxes.map(box => box.top)), bottom: Math.max(...boxes.map(box => box.bottom)) };
  });
  await expect(nodes).toHaveCount(3);
  const before = await bounds();
  const viewport = page.viewportSize()!;
  expect(before.bottom - before.top).toBeLessThanOrEqual(viewport.height);
  if (before.top < 0 || before.bottom > viewport.height) {
    // At most one scroll gesture starting with the answer focused.
    await page.mouse.wheel(0, Math.round(before.top < 0 ? before.top - 2 : before.bottom - viewport.height + 2));
  }
  await expect.poll(async () => {
    const after = await bounds();
    return after.top >= -1 && after.bottom <= viewport.height + 1;
  }).toBe(true);
}

test.use({ reducedMotion: "reduce", hasTouch: true });

for (const locale of Object.keys(editions) as Locale[]) {
  const copy = editions[locale];
  test(`C05 keeps the full picture and labelled response together at 360 × 744 (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 744 });
    await open(page, locale, "C05");
    const input = page.getByRole("textbox", { name: copy.label, exact: true });
    const tools = page.locator("#sharing-work-tools");
    const board = page.getByTestId("division-board");
    const select = page.getByRole("button", { name: copy.select, exact: true });
    const give = page.getByRole("button", { name: copy.give, exact: true });
    await expect(select).toBeHidden();
    await expect(board).toHaveAttribute("data-total", "11");
    await expect(input).toHaveValue("");
    await input.tap();
    await expect(input).toBeFocused();
    await expect(page.locator("main h1")).toBeInViewport({ ratio: 1 });
    await expectBoardAndResponse(page, board.or(input).or(page.locator("label:has(#text) .wb-field-label")));
    expect(await overflow(page)).toBe(false);

    await expectTarget(tools);
    await tools.tap();
    await expectTarget(select);
    await expectTarget(give);
    await select.tap();
    await give.tap();
    await expect(board).toHaveAttribute("data-loose", "10");
    await expect(input).toHaveValue("");
    await tools.tap();
    await expect(select).toBeHidden();
    await expect(board).toHaveAttribute("data-loose", "10");
    await tools.tap();
    await expect(select).toBeVisible();
    await expect(board.locator('[data-count="1"]')).toHaveCount(1);
    await tools.tap();

    await input.fill("3");
    await page.locator("#check").press("Enter");
    await expect(heading(page, copy.correct)).toBeVisible();
    await page.getByRole("button", { name: copy.another, exact: true }).press("Enter");
    await expect(input).toHaveValue("");
    await expect(board).toHaveAttribute("data-total", "12");
    await page.locator("#hint").press("Enter");
    await expect(page.locator("#hint")).toHaveAttribute("aria-expanded", "true");
    await expect(input).toHaveValue("");
    await input.fill("0");
    await page.locator("#check").press("Enter");
    await expect(heading(page, copy.assisted)).toBeVisible();
  });

  keyboardTest.describe(() => {
    keyboardTest.use({ keyboardLocale: locale, viewport: { width: 320, height: 640 } });

    keyboardTest(`C05 can reach the same board by keyboard at 320 × 640 and 200% text (${locale})`, async ({ keyboardCard: page }) => {
      const input = page.getByRole("textbox", { name: copy.label, exact: true });
      const tools = page.locator("#sharing-work-tools");
      const returnLink = page.locator("#sharing-work-return");
      const target = page.locator("#sharing-work-board");
      const board = page.getByTestId("division-board");
      const select = page.getByRole("button", { name: copy.select, exact: true });
      const give = page.getByRole("button", { name: copy.give, exact: true });

      await input.focus();
      await expect(input).toBeInViewport({ ratio: 1 });
      await expect(input).toHaveValue("");
      await expectTarget(returnLink);
      await returnLink.press("Enter");
      await expect(target).toBeFocused();
      await expect(board).toBeInViewport();
      expect(await overflow(page)).toBe(false);

      await tools.press("Enter");
      await expectTarget(select);
      await expectTarget(give);
      await select.press("Enter");
      await give.press("Enter");
      await expect(board).toHaveAttribute("data-loose", "10");
      await expect(input).toHaveValue("");
      await input.fill("3");
      await tools.press("Enter");
      await expect(select).toBeHidden();
      await returnLink.press("Enter");
      await expect(target).toBeFocused();
      await expect(board).toHaveAttribute("data-loose", "10");
      await expect(input).toHaveValue("3");
      expect(await overflow(page)).toBe(false);
    });
  });

  test(`C07 idle choice boundaries maintain contrast and selection (${locale})`, async ({ page }) => {
    await open(page, locale, "C07");
    const radios = page.getByRole("main").getByRole("radio");
    const choice = radios.first();
    await expect(radios).toHaveCount(2);
    for (const width of [320, 360, 768, 944]) {
      await page.setViewportSize({ width, height: 744 });
      for (const radio of await radios.all()) {
        const colors = await radio.evaluate(node => {
          const label = (node as HTMLInputElement).labels?.[0];
          if (!label) throw new Error("C07 radio has no choice row label");
          const style = getComputedStyle(label);
          const luminance = (color: string) => {
            const parts = color.match(/[\d.]+/g)?.map(Number) ?? [];
            if (parts.length !== 3 && !(parts.length === 4 && parts[3] === 1)) throw new Error(`Expected solid color: ${color}`);
            const rgb = parts.slice(0, 3).map(value => value / 255)
              .map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
            return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
          };
          const first = luminance(style.borderTopColor);
          const second = luminance(style.backgroundColor);
          return { edge: style.borderTopColor, fill: style.backgroundColor, width: parseFloat(style.borderTopWidth),
            ratio: (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05) };
        });
        expect(colors.width).toBeGreaterThan(0);
        expect(colors.ratio, `${width}px: ${colors.edge} against ${colors.fill}`).toBeGreaterThanOrEqual(3);
      }
      expect(await overflow(page)).toBe(false);
    }
    await choice.press("Space");
    await expect(choice).toBeChecked();
    await expect(choice).toBeFocused();
    expect(await choice.evaluate(node => node.matches(":focus-visible"))).toBe(true);
    await page.keyboard.press("Tab");
    await expect(choice).toBeChecked();
    await page.keyboard.press("Shift+Tab");
    await expect(choice).toBeFocused();
    await expect(choice).toBeChecked();
  });
}
