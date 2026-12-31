import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { startLocale } from "./puzzle-controls";
import { switchLanguage } from "./workshop-controls";

const desktopWidths = [1120, 1121, 1123, 1126, 1152, 1216, 1217, 1271, 1272, 1273, 1279, 1280, 1281, 1440, 1920];
const navIds = ["learn", "review", "practice", "challenges", "my-progress"];
const routes = ["learn/", ...(existsSync("content/library.json") ? ["practice/library/"] : [])];

async function expectHeader(page: Page, width: number, oneRow: boolean) {
  const links = page.locator("#workbook-nav a");
  await expect(links).toHaveCount(navIds.length);
  const measured = await page.evaluate(async () => {
    await document.fonts.ready;
    const nav = document.getElementById("workbook-nav")!;
    const navRect = nav.getBoundingClientRect();
    const nodes = [...nav.querySelectorAll("a")];
    const box = (id: string) => document.getElementById(id)!.getBoundingClientRect();
    return {
      viewport: innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      homeRight: box("cover").right,
      navLeft: navRect.left,
      navRight: navRect.right,
      toolsLeft: document.querySelector(".language-tools")!.getBoundingClientRect().left,
      paperWidth: document.querySelector(".journey-paper")!.getBoundingClientRect().width,
      paperTop: document.querySelector(".journey-paper")!.getBoundingClientRect().top,
      links: nodes.map(link => {
        const rect = link.getBoundingClientRect();
        const text = [...link.childNodes].filter(node => node.nodeType === Node.TEXT_NODE && node.textContent?.trim());
        const ranges = text.flatMap(node => {
          const range = document.createRange();
          range.selectNodeContents(node);
          return [...range.getClientRects()].filter(line => line.width > 0);
        });
        return {
          id: link.id, top: rect.top, width: rect.width, height: rect.height,
          labels: ranges.length,
          clipped: ranges.some(line => line.left < Math.max(rect.left, 0) - 1 ||
            line.right > Math.min(rect.right, innerWidth) + 1),
          font: parseFloat(getComputedStyle(link).fontSize),
        };
      }),
    };
  });
  expect(measured.viewport).toBe(width);
  expect(measured.scrollWidth).toBeLessThanOrEqual(width + 1);
  expect(measured.links.map(link => link.id)).toEqual(navIds);
  for (const link of measured.links) {
    expect(link.width).toBeGreaterThanOrEqual(44);
    expect(link.height).toBeGreaterThanOrEqual(44);
    expect(link.clipped).toBe(false);
  }
  if (oneRow) {
    const tops = measured.links.map(link => link.top);
    expect(Math.max(...tops) - Math.min(...tops)).toBeLessThanOrEqual(1);
    expect(measured.navLeft + 1).toBeGreaterThanOrEqual(measured.homeRight);
    expect(measured.navRight).toBeLessThanOrEqual(measured.toolsLeft + 1);
    expect(measured.paperWidth).toBeCloseTo(1056, 0);
    for (const link of measured.links) {
      expect(link.labels).toBe(1);
      expect(link.font).toBeGreaterThanOrEqual(16);
    }
  }
  return measured;
}

test("all five workbook links stay on one row across desktop widths and editions", async ({ page }) => {
  await startLocale(page, "en");
  for (const route of routes) {
    await page.goto(route);
    await expect(page.locator(".journey-paper h1")).toBeVisible();
    for (const [from, to] of [["en", "uk"], ["uk", "ru"], ["ru", "en"]] as const) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await switchLanguage(page, from, to);
      await expect(page).toHaveURL(new RegExp(route + "$", "u"));
      await expect(page.locator("#workbook-nav a[aria-current=page]")).toHaveAttribute("id", route === "learn/" ? "learn" : "practice");
      for (const width of desktopWidths) {
        await page.setViewportSize({ width, height: 900 });
        await expectHeader(page, width, true);
      }
    }
  }

  await page.setViewportSize({ width: 1121, height: 900 });
  await page.locator("#cover").focus();
  for (const id of navIds) {
    await page.keyboard.press("Tab");
    await expect(page.locator("#" + id)).toBeFocused();
  }
  await page.keyboard.press("Tab");
  await expect(page.locator("#language")).toBeFocused();
});

test("enlarged workbook navigation and the compact trainer keep the links reachable", async ({ page }) => {
  await startLocale(page, "ru");
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("learn/");
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  await expect(page.locator("html")).toHaveCSS("font-size", "32px");
  expect((await expectHeader(page, 1280, false)).paperTop).toBeLessThan(600);
  await switchLanguage(page, "ru", "uk");
  expect((await expectHeader(page, 1280, false)).paperTop).toBeLessThan(600);
  await page.setViewportSize({ width: 320, height: 680 });
  await expectHeader(page, 320, false);

  await page.setViewportSize({ width: 375, height: 744 });
  await page.goto("practice/divisibility/");
  const menu = page.locator("#dv-menu");
  const nav = page.locator("#workbook-nav");
  await expect(menu).toBeVisible();
  await expect(nav).toBeHidden();
  await menu.press("Enter");
  await expect(nav).toBeVisible();
  await nav.locator("#learn").press("Escape");
  await expect(nav).toBeHidden();
  await expect(menu).toBeFocused();
});
