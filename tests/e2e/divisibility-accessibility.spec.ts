import { expect, test, type Locator, type Page } from "@playwright/test";
import { chooseActivity } from "./workbook-controls";

const trainer = "practice/divisibility/";
const sizes = [[320, 640], [360, 744], [768, 1024], [944, 720]] as const;
const activities = [
  ["practice", "#dv-question", ".dv-choices button:enabled"],
  ["combine", "#lab-question", ".lab-digit:enabled"],
  ["build", "#lab-question", ".lab-tile:enabled"],
  ["reason", "#reason-question", ".rs-choice"],
  ["mixed", "#mixed-heading", ".mx-option"],
  ["groups", "#groups-heading", "#groups-loose"],
  ["solutions", "#solutions-heading", "#solutions-number"],
  ["stories", "#stories-heading", ".st-option"],
] as const;
const paths = [
  ["digits", "#transfer-rule-ending"],
  ["arrays", "#transfer-test-9"],
  ["sharing", "#transfer-direction-add"],
] as const;
const press = (page: Page, id: string) => page.locator("#" + id).press("Enter");
const ready = (page: Page) => expect(page.locator('[data-save-state="ready"]')).toBeVisible();
const html = (page: Page) => page.locator("html");
const panel = (page: Page) => page.locator(".dv");

async function open(page: Page, locale: string, route = trainer, zoom = 100) {
  await page.addInitScript(active => localStorage.setItem("math-for-kids.language", active), locale);
  await page.goto(route);
  await expect(html(page)).toHaveAttribute("lang", locale);
  if (zoom === 200) await page.addStyleTag({ content: "html { font-size: 200% !important }" });
}

async function dimensions(area: Locator, width: number, step: string) {
  await expect(area).toBeVisible();
  const observed = await area.evaluate(async surface => {
    await document.fonts.ready;
    const controls = [...surface.querySelectorAll("a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), summary")];
    return {
      width: document.documentElement.scrollWidth,
      small: controls.filter(control => {
        const closed = control.closest("details:not([open])");
        if (closed && control !== closed.querySelector(":scope > summary")) return false;
        const box = control.getBoundingClientRect();
        return control.checkVisibility({ checkVisibilityCSS: true }) && (box.width < 43.98 || box.height < 43.98);
      }).map(control => ({ name: control.id || control.textContent?.trim().slice(0, 40),
        width: control.getBoundingClientRect().width, height: control.getBoundingClientRect().height })),
    };
  });
  expect.soft(observed.width, step + " page width").toBeLessThanOrEqual(width);
  expect.soft(observed.small, step + " controls below 44 × 44").toEqual([]);
}

async function focusInView(target: Locator, step: string) {
  await expect(target, step).toBeFocused();
  await expect.poll(() => target.evaluate(element => {
    const box = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    const ring = style.outlineStyle === "none" ? 0 : parseFloat(style.outlineWidth) + Math.max(0, parseFloat(style.outlineOffset));
    const pixel = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    return {
      visible: box.left - ring >= -1 && box.top - ring >= -1 &&
        box.right + ring <= innerWidth + 1 && box.bottom + ring <= innerHeight + 1,
      unobscured: element.contains(pixel),
      focusVisible: element.matches(":focus-visible") && (ring > 0 || style.boxShadow !== "none"),
    };
  }), { message: step }).toEqual({ visible: true, unobscured: true, focusVisible: true });
}

async function targetAnswer(page: Page, question: Locator, firstAnswer: Locator, step: string) {
  await press(page, "dv-jump");
  await expect(question, step).toBeFocused();
  await expect(question, step).toBeInViewport();
  await page.keyboard.press("Tab");
  await expect(firstAnswer, step).toHaveAccessibleName(/\S/);
  await focusInView(firstAnswer, step + " first available answer");
}

async function tapAnswer(page: Page, firstAnswer: Locator) {
  const id = await firstAnswer.getAttribute("id");
  const stable = id ? page.locator("#" + id) : firstAnswer;
  const pressed = await stable.getAttribute("aria-pressed");
  await firstAnswer.tap();
  if (pressed === null) await expect(stable).toBeFocused();
  else await expect(stable).toHaveAttribute("aria-pressed", pressed === "true" ? "false" : "true");
}

test.use({ viewport: { width: 360, height: 744 }, hasTouch: true, reducedMotion: "reduce" });

async function openMatrixProfile(page: Page, locale: string, zoom: number) {
  await open(page, locale, trainer, zoom);
  await expect(page.locator("#dv-jump")).toBeVisible();
  expect(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(true);
}

async function checkFirstAnswer(page: Page, question: Locator, firstAnswer: Locator, step: string, zoom: number) {
  await expect(firstAnswer, step).toBeVisible();
  for (const [width, height] of sizes) {
    const size = step + `/${width}×${height}`;
    await page.setViewportSize({ width, height });
    await dimensions(panel(page), width, size);
    await targetAnswer(page, question, firstAnswer, size);
  }
  if (zoom === 200) {
    await page.setViewportSize({ width: 320, height: 640 });
    await tapAnswer(page, firstAnswer);
  }
}

const activityGroups = [activities.slice(0, 4), activities.slice(4)];

for (const locale of ["en", "uk", "ru"]) for (const zoom of [100, 200]) {
  const profile = `D20 ${locale} at ${zoom}%`;
  for (const group of activityGroups) {
    test(`${profile} reaches the first answer in ${group.map(([view]) => view).join(", ")}`, async ({ page }) => {
      await openMatrixProfile(page, locale, zoom);
      for (const [view, heading, selector] of group) {
        await chooseActivity(page, view);
        await checkFirstAnswer(page, page.locator(heading), page.locator(selector).first(), `${locale}/${zoom}%/${view}`, zoom);
      }
    });
  }

  test(`${profile} reaches the first answer in every workbook lesson path`, async ({ page }) => {
    await openMatrixProfile(page, locale, zoom);
    await chooseActivity(page, "stories");
    await expect(page.locator("#stories-heading")).toBeVisible();
    await press(page, "back");
    await expect(page).toHaveURL(/\/practice\/$/);

    for (const [path, selector] of paths) {
      const entry = page.locator("#dv-path-" + path);
      await entry.tap();
      await expect(page.locator("#dv-path")).toHaveAttribute("data-path", path);
      if (path !== "digits" && zoom === 200) {
        await page.setViewportSize({ width: 320, height: 640 });
        const intro = page.locator("#dv-path summary");
        await expect(intro).toHaveAccessibleName(/\S/);
        await dimensions(panel(page), 320, `${locale}/${path} introduction`);
        await intro.press("Enter");
        await focusInView(intro, `${locale}/${path} open introduction disclosure`);
      }
      await press(page, "path-step-transfer");
      await checkFirstAnswer(page, page.locator("#transfer-heading"), page.locator(selector), `${locale}/${zoom}%/${path}`, zoom);
      await press(page, "back");
      await expect(entry).toBeFocused();
    }
  });
}

test("D20 keeps a focused numeric answer and draft through rotation and a shortened visual viewport", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await open(page, "uk", trainer, 200);
  await chooseActivity(page, "groups");
  const answer = page.locator("#groups-loose");
  await targetAnswer(page, page.locator("#groups-heading"), answer, "portrait tablet");
  await answer.press("2");
  await expect(answer).toHaveValue("2");
  await ready(page);
  await page.setViewportSize({ width: 944, height: 768 });
  await focusInView(answer, "landscape tablet");
  await page.setViewportSize({ width: 320, height: 640 });
  await focusInView(answer, "phone before keyboard proxy");
  await page.setViewportSize({ width: 320, height: 320 });
  await focusInView(answer, "phone with shortened viewport");
  await expect(answer).toHaveValue("2");
  await page.keyboard.press("Tab");
  await focusInView(page.locator("#groups-remove"), "next response while viewport shortened");
});

test("D20 exposes selected choices and proof disclosures with labels in grayscale and announces one settled retry", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await open(page, "en", trainer, 200);
  await panel(page).evaluate(element => { (element as HTMLElement).style.filter = "grayscale(1)"; });
  await chooseActivity(page, "mixed");
  const choice = page.locator('.mx-option[data-divisor="2"]');
  await expect(choice).toHaveAccessibleName("2");
  await choice.tap();
  await expect(choice).toHaveAttribute("aria-pressed", "true");
  await expect(choice).toContainText("✓");
  await press(page, "mixed-reveal");
  await expect(page.locator(".mx-work")).toBeVisible();

  await chooseActivity(page, "solutions");
  await press(page, "solutions-reveal");
  const firstRow = page.locator(".sl-row").first();
  const summary = firstRow.locator("summary");
  await expect(summary).toHaveAccessibleName(/1304/);
  await expect(firstRow.locator(".sl-rule").first()).toBeHidden();
  await dimensions(panel(page), 320, "D8 worked proof");
  await summary.press("Enter");
  await expect(firstRow.locator(".sl-rule").first()).toBeVisible();
  await focusInView(summary, "open math disclosure");
  await summary.tap();
  await expect(firstRow.locator(".sl-rule").first()).toBeHidden();

  await chooseActivity(page, "groups");
  const announcements = await page.evaluateHandle(() => {
    const status = document.querySelector('.gp-task [role="status"]')!;
    const messages: string[] = [];
    new MutationObserver(() => {
      const message = status.textContent?.trim();
      if (message) messages.push(message);
    }).observe(status, { childList: true, characterData: true, subtree: true });
    return messages;
  });
  await press(page, "groups-check");
  const warning = page.locator("#groups-feedback");
  await expect(warning).toBeFocused();
  await ready(page);
  await expect(page.locator('.gp-task [role="status"]')).toHaveCount(1);
  expect(await announcements.jsonValue()).toEqual([await warning.innerText()]);
});

test("D20 a failed trainer load leaves a keyboard-visible return in a shortened viewport", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 420 });
  await page.route(url => /\/assets\/divisibility-[\w-]{8}\.css$/.test(url.pathname), route => route.abort());
  await open(page, "ru", "practice/", 200);
  const entry = page.locator("#dv-path-arrays");
  await entry.press("Enter");
  const error = page.locator("#dv-load-error");
  await expect(error).toBeFocused();
  await expect(error).toBeInViewport();
  const back = page.locator("#back");
  await expect(back).toHaveAccessibleName(/\S/);
  await dimensions(panel(page), 320, "failed stylesheet shell");
  await back.press("Enter");
  await expect(page).toHaveURL(/\/practice\/$/);
  await focusInView(entry, "restored link after failed stylesheet");
});
