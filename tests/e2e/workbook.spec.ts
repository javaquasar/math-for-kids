import { expect, tabPastLanguage, test } from "./english-fixture";

test("keeps keyboard order and focus through clues, validation, editing and return", async ({ page }) => {
  await page.goto("./");
  const entry = page.getByRole("button", { name: "Try the workbook" });
  const heading = page.getByRole("heading", { name: "Make a pattern", level: 1 });
  const back = page.getByRole("button", { name: "Back to cover" });
  const shapeGroup = page.getByRole("group", { name: "Choose a shape" });
  const star = shapeGroup.getByRole("radio", { name: "Star" });
  const circle = shapeGroup.getByRole("radio", { name: "Circle" });
  const title = page.getByRole("textbox", { name: "Pattern title" });
  const hint = page.getByRole("button", { name: "Get a hint" });
  const hideHint = page.getByRole("button", { name: "Hide hint" });
  const finish = page.getByRole("button", { name: "Finish" });

  await entry.focus();
  await page.keyboard.press("Enter");
  await expect(heading).toBeFocused();
  await expect(shapeGroup.getByRole("radio")).toHaveCount(3);
  await expect(star).toBeChecked();

  await tabPastLanguage(page, "Shift+Tab");
  await expect(page.getByRole("button", { name: "Settings" })).toBeFocused();
  await tabPastLanguage(page, "Shift+Tab");
  await expect(back).toBeFocused();
  await tabPastLanguage(page);
  await expect(page.getByRole("button", { name: "Settings" })).toBeFocused();
  await tabPastLanguage(page);
  await expect(star).toBeFocused();
  const focusedRadioOutline = await star.evaluate((node) => {
    const label = node instanceof HTMLInputElement ? node.labels?.[0] : null;
    return getComputedStyle(label ?? node).outlineWidth;
  });
  expect(focusedRadioOutline).toBe("3px");
  await page.keyboard.press("ArrowRight");
  await expect(circle).toBeChecked();
  await expect(circle).toBeFocused();

  await page.keyboard.press("Tab");
  await expect(title).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(hint).toBeFocused();
  await page.keyboard.press("Space");
  await expect(hideHint).toBeFocused();
  await expect(hideHint).toHaveAttribute("aria-expanded", "true");
  const clueId = await hideHint.getAttribute("aria-controls");
  expect(clueId).toBeTruthy();
  const clue = page.locator(`[id="${clueId}"]`);
  await expect(clue).toBeVisible();
  const clueText = (await clue.innerText()).replace(/\s+/g, " ").trim();
  expect(clueText).toContain("Circle parade");
  const descriptionIds = (await title.getAttribute("aria-describedby"))?.split(/\s+/);
  expect(descriptionIds).toContain(clueId);
  await expect(title).toHaveAccessibleDescription(/\S/);

  await page.keyboard.press("Tab");
  await expect(finish).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(title).toHaveAttribute("aria-invalid", "true");
  await expect(title).toBeFocused();

  const draft = "My pattern";
  await page.keyboard.type(draft);
  await page.keyboard.press("Tab");
  await expect(hideHint).toBeFocused();
  await page.keyboard.press("Space");
  await expect(hint).toHaveAttribute("aria-expanded", "false");
  await expect(clue).toBeHidden();
  await page.keyboard.press("Tab");
  await expect(finish).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status").getByText("Your pattern is ready.", { exact: true })).toBeVisible();
  const edit = page.getByRole("button", { name: "Edit pattern" });
  await edit.press("Enter");
  await expect(title).toBeFocused();
  await expect(title).toHaveValue(draft);
  await expect(circle).toBeChecked();

  await back.press("Enter");
  await expect(entry).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(heading).toBeFocused();
  await expect(title).toHaveValue(draft);
  await expect(circle).toBeChecked();

  await page.reload();
  await entry.click();
  await expect(title).toHaveValue("");
  await expect(star).toBeChecked();
});

test("respects OS and workbook motion preferences and returns Settings focus on Escape", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("./");
  await page.getByRole("button", { name: "Try the workbook" }).click();
  const settings = page.getByRole("button", { name: "Settings" });
  const dialog = page.getByRole("dialog", { name: "Settings" });
  const stillSteps = dialog.getByRole("checkbox", { name: "Still steps" });
  const stamps = page.locator(".pattern-stamp");
  const manualMotionSetting = () => page.getByRole("main").evaluate((element) =>
    element.closest("[data-still]")?.getAttribute("data-still"));
  const hasAnimation = () => stamps.evaluateAll((elements) =>
    elements.some((element) => getComputedStyle(element).animationName !== "none"));

  await expect(stamps.first()).toBeVisible();
  await expect.poll(manualMotionSetting).not.toBe("true");
  await expect.poll(hasAnimation).toBe(true);
  await settings.focus();
  await page.keyboard.press("Enter");
  await expect(dialog).toBeVisible();
  await expect(stillSteps).not.toBeChecked();
  await expect(stillSteps).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(dialog.getByRole("button", { name: "Close", exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(stillSteps).toBeFocused();
  await page.keyboard.press("Space");
  await expect(stillSteps).toBeChecked();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(settings).toBeFocused();
  await expect.poll(manualMotionSetting).toBe("true");
  await expect.poll(hasAnimation).toBe(false);

  await page.keyboard.press("Enter");
  await expect(stillSteps).toBeChecked();
  await stillSteps.click();
  await page.keyboard.press("Escape");
  await expect(settings).toBeFocused();
  await expect.poll(manualMotionSetting).not.toBe("true");
  await expect.poll(hasAnimation).toBe(true);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(hasAnimation).toBe(false);
  const triangle = page.getByRole("radio", { name: "Triangle" });
  await triangle.press("Space");
  await expect(triangle).toBeChecked();
  await expect(stamps.first()).toBeVisible();
});

test.describe("touch activity", () => {
  test.use({ hasTouch: true });

  test("reflows at supported widths and keeps touch controls reachable", async ({ page }, testInfo) => {
    await page.goto("./");
    await page.getByRole("button", { name: "Try the workbook" }).tap();
    const shapeGroup = page.getByRole("group", { name: "Choose a shape" });
    const title = page.getByRole("textbox", { name: "Pattern title" });
    const figure = page.getByRole("figure");

    for (const { width, height, sideBySide } of [
      { width: 320, height: 640, sideBySide: false },
      { width: 360, height: 744, sideBySide: false },
      { width: 768, height: 1024, sideBySide: false },
      { width: 1024, height: 768, sideBySide: true },
      { width: 944, height: 720, sideBySide: true },
    ]) {
      await test.step(`${width} × ${height} CSS px`, async () => {
        await page.setViewportSize({ width, height });
        const layout = await figure.boundingBox();
        const response = await title.boundingBox();
        expect(layout).not.toBeNull();
        expect(response).not.toBeNull();
        if (layout && response) {
          if (sideBySide) {
            expect(layout.width).toBeGreaterThanOrEqual(440);
            expect(response.width).toBeGreaterThanOrEqual(320);
            expect(layout.x + layout.width).toBeLessThanOrEqual(response.x);
            expect(response.y).toBeLessThan(layout.y + layout.height);
          } else {
            expect(layout.y + layout.height).toBeLessThanOrEqual(response.y);
          }
        }

        for (const control of [
          page.getByRole("button", { name: "Back to cover" }),
          page.getByRole("button", { name: "Settings" }),
          page.getByRole("button", { name: "Get a hint" }),
          page.getByRole("button", { name: "Finish" }),
          title,
        ]) {
          const target = await control.boundingBox();
          expect(target?.width).toBeGreaterThanOrEqual(44);
          expect(target?.height).toBeGreaterThanOrEqual(44);
        }
        for (const radio of await shapeGroup.getByRole("radio").all()) {
          const target = await radio.evaluate((node) => {
            const label = node instanceof HTMLInputElement ? node.labels?.[0] : null;
            const { width, height } = (label ?? node).getBoundingClientRect();
            return { width, height };
          });
          expect(target.width).toBeGreaterThanOrEqual(44);
          expect(target.height).toBeGreaterThanOrEqual(44);
        }

        expect(await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
        )).toBe(false);
        if (width === 360 || width === 944) {
          await title.focus();
          await testInfo.attach(`Activity at ${width} CSS px`, {
            body: await page.screenshot({ fullPage: true, animations: "disabled" }),
            contentType: "image/png",
          });
        }
      });
    }

    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    for (const width of [320, 360]) {
      await test.step(`${width} CSS px at 200% text size and reduced height`, async () => {
        await page.setViewportSize({ width, height: 400 });
        await shapeGroup.getByText("Triangle", { exact: true }).tap();
        await expect(shapeGroup.getByRole("radio", { name: "Triangle" })).toBeChecked();
        await title.tap();
        await expect(title).toBeFocused();
        await expect(title).toBeInViewport();
        await page.getByRole("button", { name: "Get a hint" }).tap();
        const close = page.getByRole("button", { name: "Hide hint" });
        await expect(close).toBeInViewport();

        for (const region of [page.locator("html"), page.getByRole("main"), figure, shapeGroup]) {
          const { clientWidth, scrollWidth } = await region.evaluate((node) => ({
            clientWidth: node.clientWidth,
            scrollWidth: node.scrollWidth,
          }));
          expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
        }
        await close.tap();
      });
    }

    await page.setViewportSize({ width: 944, height: 720 });
    const zoomedFigure = await figure.boundingBox();
    const zoomedResponse = await title.boundingBox();
    expect(zoomedFigure).not.toBeNull();
    expect(zoomedResponse).not.toBeNull();
    if (zoomedFigure && zoomedResponse) {
      expect(zoomedFigure.y + zoomedFigure.height).toBeLessThanOrEqual(zoomedResponse.y);
    }
  });
});
