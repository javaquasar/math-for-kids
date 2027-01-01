import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import { readLibrary } from "../../src/content/library-publication";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, sizes, switchLanguage, type Locale } from "./workshop-controls";
import { restartProblem } from "./library-restart-controls";

const source = readLibrary("content");
const locales = ["en", "uk", "ru"] as const;
const amounts = [1, 2, 3, 4] as const;
const markers = "ABCDEFGHI".split("");
const triangleAndPairs = ["AB", "BC", "AC", "DE", "FG", "HI"];
const chainAndPairs = ["AB", "BC", "CD", "DE", "FG", "HI"];
const games = { M013: { opening: 2, lastWins: false }, M119: { opening: 3, lastWins: true } } as const;

type GameId = keyof typeof games;
type CaseId = GameId | "M022";
type Input = "key" | "touch";
const game = (page: Page, id: string) => page.locator("#library-game-" + id);
const graph = (page: Page, id: string) => page.locator("#library-graph-" + id);
const answer = (page: Page) => page.locator("#library-answer");
const question = (page: Page) => page.locator("#library-question");
const solution = (page: Page) => page.locator("#library-solution-heading");
const marker = (page: Page, letter: string) => graph(page, "marker-" + letter);
const activation = (locator: Locator, input: Input) =>
  input === "touch" ? locator.tap() : locator.press("Enter");
const inLibrary = (page: Page, locale: Locale, label: "hint" | "reveal") =>
  page.getByRole("button", { name: libraryWords(locale)[label], exact: true });

function record(id: CaseId) {
  const match = source?.find(item => item.id === id);
  if (!match) throw new Error("Missing authorised library case " + id);
  return match;
}

async function start(page: Page, locale: Locale) {
  await startLocale(page, locale);
  expect((await page.goto("practice/library/"))?.status()).toBe(200);
  await ready(page);
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
}

async function openCase(page: Page, id: CaseId, input: Input = "key") {
  await page.locator("#library-search").fill(id);
  await activation(page.locator("#library-item-" + id), input);
  await expect(question(page)).toContainText(id);
  await ready(page);
}

async function openPanel(toggle: Locator, input: Input = "key") {
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toHaveAccessibleName(/\p{L}{3}/u);
  await activation(toggle, input);
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  const controls = await toggle.getAttribute("aria-controls");
  expect(controls).toBeTruthy();
  const panel = toggle.page().locator("#" + controls);
  await expect(panel).toBeVisible();
  return panel;
}

async function assertOriginal(page: Page, id: GameId, locale: Locale) {
  const figure = page.getByRole("img", { name: record(id)[locale][3], exact: true });
  await expect(figure).toHaveCount(1);
  await expect(figure).toBeVisible();
  await expect(figure.locator("[data-cell]")).toHaveText(Array(18).fill(id === "M013" ? "●" : "★"));
}

async function noAnswerEffect(page: Page, typed = "") {
  await expect(answer(page)).toHaveValue(typed);
  await expect(page.locator("#library-feedback")).toBeEmpty();
  await expect(page.locator("#library-hint")).toHaveCount(0);
  await expect(solution(page)).toHaveCount(0);
}

const proof = {
  en: /each path has two ends/iu,
  uk: /кожна стежка має два кінці/iu,
  ru: /у каждой тропинки два конца/iu,
};

const leaks = {
  en: /\b(?:leave (?:15|16)|complement to (?:5|five)|triangle and|each path has two ends|digit sum|factor|remainder)\b/iu,
  uk: /залиш(?:и|ити|аємо)\s+(?:15|16)|трикутник.{0,30}пар[иі]|кожна стежка має два кінці|сума цифр|множник|остача/iu,
  ru: /остав(?:ь|ить|ляем)\s+(?:15|16)|треугольник.{0,30}пар[ыа]|у каждой тропинки два конца|сумма цифр|множитель|остаток/iu,
};

const names = {
  en: { take: "Take 1", plan: "Check strategy", reflect: "Could a different first move also guarantee a win? Why?", draw: "Check drawing", marker: "Marker A, paths touching it 0",
    prompt: "Could exactly two markers have even counts?" },
  uk: { take: "Взяти 1", plan: "Перевірити план", reflect: "Чи може інший перший хід теж забезпечити перемогу? Чому?", draw: "Перевірити малюнок", marker: "Позначка A, кількість стежок біля неї 0",
    prompt: "Чи можуть рівно дві позначки мати парну кількість стежок?" },
  ru: { take: "Взять 1", plan: "Проверить план", reflect: "Может ли другой первый ход тоже гарантировать победу? Почему?", draw: "Проверить рисунок", marker: "Отметка A, число тропинок у неё 0",
    prompt: "Могут ли ровно две отметки иметь чётное число тропинок?" },
};

async function noDisclosure(page: Page, locale: Locale) {
  const exercise = page.locator(".library-case");
  await expect(exercise).not.toContainText(leaks[locale]);
  expect(await exercise.ariaSnapshot()).not.toMatch(leaks[locale]);
}

async function turn(page: Page, remaining: number, player?: "learner" | "opponent") {
  const status = game(page, "line-status");
  await expect(status).toHaveAttribute("data-remaining", String(remaining));
  if (player) await expect(status).toHaveAttribute("data-turn", player);
  await expect(status).toContainText(new RegExp("\\b" + remaining + "\\b", "u"));
  await expect(page.locator('.library-game-pile [data-left="true"]')).toHaveCount(remaining);
}

async function play(page: Page, moves: readonly number[], input: Input = "key") {
  let remaining = 18;
  for (const [index, take] of moves.entries()) {
    await activation(game(page, "take-" + take), input);
    remaining -= take;
    await turn(page, remaining, remaining > 0 ? (index % 2 === 0 ? "opponent" : "learner") : undefined);
  }
}

type MoveRow = { player: string | null; take: number; left: number };
async function movesFrom(list: Locator): Promise<MoveRow[]> {
  return list.locator("li").evaluateAll(rows => rows.map(row => ({
    player: row.getAttribute("data-player"),
    take: Number(row.getAttribute("data-amount")),
    left: Number(row.getAttribute("data-remaining")),
  })));
}

async function assertLog(page: Page, moves: readonly number[]) {
  let left = 18;
  const expected = moves.map((take, index) => {
    left -= take;
    return { player: index % 2 === 0 ? "learner" : "opponent", take, left };
  });
  const log = game(page, "move-log");
  await expect(log.locator("li")).toHaveCount(moves.length);
  expect(await movesFrom(log)).toEqual(expected);
  for (const [index, move] of expected.entries()) {
    await expect(log.locator("li").nth(index)).toContainText(new RegExp("\\b" + move.take + "\\b", "u"));
  }
}

async function inspectCounterexample(page: Page, opening: number, replyFor: (take: number) => number, lastWins: boolean) {
  const trace = game(page, "strategy-trace");
  await expect(trace).toBeVisible();
  const moves = await movesFrom(trace);
  expect(moves.length).toBeGreaterThan(1);
  expect(moves[0].take).toBe(opening);
  let left = 18;
  for (const [index, move] of moves.entries()) {
    expect(move.player).toBe(index % 2 === 0 ? "learner" : "opponent");
    expect(move.take).toBeGreaterThanOrEqual(1);
    expect(move.take).toBeLessThanOrEqual(Math.min(4, left));
    if (index > 0 && move.player === "learner") expect(move.take).toBe(replyFor(moves[index - 1].take));
    left -= move.take;
    expect(move.left).toBe(left);
  }
  const last = moves.at(-1);
  if (left > 0) {
    await expect(game(page, "strategy-feedback")).toHaveAttribute("data-result", "illegal-reply");
    expect(last?.player).toBe("opponent");
    expect(replyFor(last?.take ?? 0)).toBeGreaterThan(left);
  } else {
    expect(last?.player).toBe(lastWins ? "opponent" : "learner");
  }
}

async function verdict(page: Page, value: string, input: Input = "key") {
  await activation(game(page, "check"), input);
  const feedback = game(page, "strategy-feedback");
  await expect(feedback).toHaveAttribute("role", "status");
  await expect(feedback).toHaveAttribute("data-result", value);
  await expect(feedback).toHaveText(/\p{L}{3}/u);
}

async function draw(page: Page, edges: readonly string[], input: Input = "key") {
  for (const [a, b] of edges) {
    await activation(marker(page, a), input);
    await expect(marker(page, a)).toHaveAttribute("aria-pressed", "true");
    await activation(marker(page, b), input);
    await expect(marker(page, a)).toHaveAttribute("aria-pressed", "false");
  }
}

async function assertGraph(page: Page, edges: readonly string[]) {
  const canonical = [...edges].map(edge => edge.split("").sort().join("")).sort();
  const degrees = markers.map(letter => edges.filter(edge => edge.includes(letter)).length);
  for (const [index, letter] of markers.entries()) {
    const control = marker(page, letter);
    await expect(control).toHaveAttribute("data-degree", String(degrees[index]));
    await expect(control).toHaveAccessibleName(new RegExp(letter + ".*" + degrees[index], "u"));
  }
  const removes = graph(page, "edges").locator('button[id^="library-graph-remove-"]');
  await expect(removes).toHaveCount(edges.length);
  const actual = await removes.evaluateAll(nodes => nodes.map(node =>
    node.id.replace("library-graph-remove-", "").replace("-", "")).sort());
  expect(actual).toEqual(canonical);
  const lines = page.locator(".library-graph-lines line");
  await expect(lines).toHaveCount(edges.length);
  const drawings = await lines.evaluateAll(nodes => nodes.map(line => ({
    edge: (line.getAttribute("data-edge") ?? "").replace("-", ""),
    ends: [["x1", "y1"], ["x2", "y2"]].map(pair => pair.map(attribute =>
      Number(line.getAttribute(attribute))).join(",")),
  })));
  expect(drawings.map(({ edge }) => edge).sort()).toEqual(canonical);
  const positions = new Map<string, string>();
  for (const { edge, ends } of drawings) {
    for (const [index, letter] of [...edge].entries()) {
      if (positions.has(letter)) expect(positions.get(letter)).toBe(ends[index]);
      positions.set(letter, ends[index]);
    }
  }
  expect(new Set(positions.values()).size).toBe(positions.size);
  await expect(page.locator(".library-graph-degrees dd")).toHaveText(degrees.map(String));
  const count = degrees.filter(degree => degree > 0 && degree % 2 === 0).length;
  await expect(graph(page, "even-count")).toHaveAttribute("data-count", String(count));
  await expect(graph(page, "even-count")).toContainText(new RegExp("\\b" + count + "\\b", "u"));
}

async function graphResult(page: Page, value: string, input: Input = "key") {
  await activation(graph(page, "check"), input);
  const feedback = graph(page, "feedback");
  await expect(feedback).toHaveAttribute("role", "status");
  await expect(feedback).toHaveAttribute("data-result", value);
  await expect(feedback).toHaveText(/\p{L}{3}/u);
}

async function assertReachable(page: Page, controls: Locator[], width: number) {
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
  for (const control of controls) {
    await expect(control).toBeVisible();
    const box = await control.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
    expect(box?.x).toBeGreaterThanOrEqual(-1);
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(width + 1);
  }
}

async function checkFullPile(page: Page) {
  const tokens = page.locator('.library-game-pile [data-left="true"]');
  await expect(tokens).toHaveCount(18);
  const glyphs = await tokens.evaluateAll(nodes => nodes.map(node => {
    const range = document.createRange();
    range.selectNodeContents(node);
    const { left, right, top, bottom } = range.getBoundingClientRect();
    return { left, right, top, bottom };
  }));
  for (const [index, first] of glyphs.entries()) {
    for (const next of glyphs.slice(index + 1)) {
      const overlaps = first.left < next.right && next.left < first.right &&
        first.top < next.bottom && next.top < first.bottom;
      expect(overlaps, "Two full-pile token glyphs overlap").toBe(false);
    }
  }
}

async function checkSelectPlaceholder(select: Locator) {
  const metrics = await select.evaluate(node => {
    const field = node as HTMLSelectElement;
    const style = getComputedStyle(field);
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) throw new Error("Cannot measure the select placeholder");
    ctx.font = style.fontWeight + " " + style.fontSize + " " + style.fontFamily;
    return {
      placeholder: field.selectedOptions[0].textContent,
      textWidth: ctx.measureText(field.selectedOptions[0].textContent).width,
      available: field.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - 20,
    };
  });
  expect(metrics.textWidth, metrics.placeholder).toBeLessThanOrEqual(metrics.available);
}

async function screenshot(panel: Locator, info: TestInfo, name: string) {
  if (process.env.W56_SCREENSHOTS) await info.attach(name, { body: await panel.screenshot(), contentType: "image/png" });
}

test.use({ reducedMotion: "reduce" });
test.skip(!source, "The authorised problem library package is optional and its source is absent.");

for (const locale of locales) {
  for (const id of ["M013", "M119"] as const) {
    test("W56 " + id + " distinguishes a lucky line from an all-replies strategy in " + locale, async ({ page }, info) => {
      test.setTimeout(60_000);
      const { opening, lastWins } = games[id];
      await page.setViewportSize({ width: 1440, height: 1000 });
      await start(page, locale);
      await openCase(page, id);
      await assertOriginal(page, id, locale);
      const baseline = await getEvidence(page);
      await answer(page).fill("4");
      const panel = await openPanel(game(page, "toggle"));
      await noDisclosure(page, locale);
      await expect(game(page, "take-1")).toHaveAccessibleName(names[locale].take);
      await expect(game(page, "check")).toHaveAccessibleName(names[locale].plan);
      await turn(page, 18, "learner");
      await expect(game(page, "opening")).toHaveValue("");
      await expect(game(page, "reflection")).toHaveCount(0);
      for (const amount of amounts) {
        await expect(game(page, "take-" + amount)).toHaveAccessibleName(new RegExp(String(amount), "u"));
        await expect(game(page, "reply-" + amount)).toHaveValue("");
      }
      await verdict(page, "missing-opening");

      // The same last taker loses in M013 and wins in M119.
      await play(page, [4, 4, 4, 4, 2]);
      await assertLog(page, [4, 4, 4, 4, 2]);
      await expect(game(page, "line-status")).toHaveAttribute("data-winner", lastWins ? "learner" : "opponent");
      for (const amount of amounts) await expect(game(page, "take-" + amount)).toBeDisabled();
      await game(page, "undo").press("Enter");
      await turn(page, 2, "learner");
      await expect(game(page, "line-status")).not.toHaveAttribute("data-winner", /.+/u);
      await expect(game(page, "take-4")).toBeDisabled();
      await game(page, "take-4").press("Enter");
      await turn(page, 2);
      await game(page, "reset").press("Enter");
      await turn(page, 18, "learner");

      // This played line follows the cooperative plan submitted below.
      const lucky = lastWins ? [3, 4, 1, 4, 1, 4, 1] : [2, 1, 4, 1, 4, 1, 4, 1];
      await play(page, lucky);
      await assertLog(page, lucky);
      await expect(game(page, "line-status")).toHaveAttribute("data-winner", "learner");
      const oneReply = lastWins ? "1" : "4";
      await game(page, "opening").selectOption(String(opening));
      await game(page, "reply-" + (lastWins ? 4 : 1)).selectOption(oneReply);
      await verdict(page, "missing-reply");
      for (const reply of amounts) await game(page, "reply-" + reply).selectOption(oneReply);
      await verdict(page, "loss");
      await inspectCounterexample(page, opening, () => Number(oneReply), lastWins);
      await expect(game(page, "reflection")).toHaveCount(0);

      await game(page, "opening").selectOption("1");
      for (const reply of amounts) await game(page, "reply-" + reply).selectOption(String(5 - reply));
      await verdict(page, "illegal-reply");
      await inspectCounterexample(page, 1, take => 5 - take, lastWins);
      await game(page, "opening").selectOption(String(opening));
      await verdict(page, "guaranteed");
      await expect(game(page, "reflection")).toHaveText(names[locale].reflect);
      await game(page, "reply-4").selectOption("2");
      await expect(game(page, "strategy-feedback")).toBeEmpty();
      await verdict(page, lastWins ? "illegal-reply" : "loss");
      await inspectCounterexample(page, opening, take => take === 4 ? 2 : 5 - take, lastWins);
      await game(page, "reply-4").selectOption("1");
      await verdict(page, "guaranteed");
      await game(page, "replay").press("Enter");
      await turn(page, 18, "learner");
      await expect(game(page, "strategy-feedback")).toHaveAttribute("data-result", "guaranteed");
      await assertOriginal(page, id, locale);
      await noAnswerEffect(page, "4");
      expect(await getEvidence(page)).toEqual(baseline);
      await screenshot(panel, info, "w56-" + id + "-" + locale + "-plan");
    });
  }

  test("W56 M022 checks minimum witnesses and keeps the lower bound separate in " + locale, async ({ page }, info) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width: 1440, height: 1000 });
    await start(page, locale);
    await openCase(page, "M022");
    const baseline = await getEvidence(page);
    const panel = await openPanel(graph(page, "toggle"));
    await noDisclosure(page, locale);
    await expect(graph(page, "check")).toHaveAccessibleName(names[locale].draw);
    await expect(marker(page, "A")).toHaveAccessibleName(names[locale].marker);
    await expect(graph(page, "explanation")).toHaveAccessibleDescription(new RegExp(names[locale].prompt.replace("?", "\\?"), "u"));
    await assertGraph(page, []);
    await graphResult(page, "isolated");

    await marker(page, "A").press("Enter");
    await marker(page, "A").press("Escape");
    await expect(marker(page, "A")).toBeFocused();
    await expect(marker(page, "A")).toHaveCSS("outline-style", "solid");
    await expect(marker(page, "A")).toHaveAttribute("aria-pressed", "false");
    await marker(page, "A").press("Enter");
    await marker(page, "A").press("Enter");
    await expect(graph(page, "feedback")).toHaveAttribute("data-notice", "self");
    await assertGraph(page, []);
    await draw(page, triangleAndPairs.slice(0, -1));
    await graphResult(page, "isolated");
    await draw(page, ["HI", "BA"]);
    await expect(graph(page, "feedback")).toHaveAttribute("data-notice", "duplicate");
    await assertGraph(page, triangleAndPairs);
    await graphResult(page, "minimum");
    await screenshot(panel, info, "w56-M022-" + locale + "-triangle");

    await graph(page, "remove-A-B").press("Enter");
    await expect(marker(page, "A")).toBeFocused();
    await assertGraph(page, triangleAndPairs.filter(edge => edge !== "AB"));
    await graphResult(page, "too-few");
    await graph(page, "undo").press("Enter");
    await assertGraph(page, triangleAndPairs);
    await graph(page, "reset").press("Enter");
    await assertGraph(page, []);

    const star = markers.slice(1).map(letter => "A" + letter);
    await draw(page, star);
    await assertGraph(page, star);
    await graphResult(page, "too-few");
    await graph(page, "reset").press("Enter");

    const cycle = markers.map((letter, index) => letter + markers[(index + 1) % markers.length]);
    await draw(page, cycle);
    await assertGraph(page, cycle);
    await graphResult(page, "too-many");
    await graph(page, "reset").press("Enter");
    await draw(page, chainAndPairs);
    await assertGraph(page, chainAndPairs);
    await graphResult(page, "minimum");

    await expect(graph(page, "explanation")).toHaveAccessibleName(/\p{L}{3}/u);
    const note = { en: "My explanation", uk: "Моє пояснення", ru: "Моё объяснение" }[locale];
    await graph(page, "explanation").fill(note);
    await graph(page, "reset").press("Enter");
    await expect(graph(page, "explanation")).toHaveValue(note);
    await assertGraph(page, []);
    await noAnswerEffect(page);
    await noDisclosure(page, locale);
    expect(await getEvidence(page)).toEqual(baseline);
    await inLibrary(page, locale, "hint").press("Enter");
    await expect(page.locator("#library-hint")).toHaveText(record("M022")[locale][1]);
    await expect(solution(page)).toHaveCount(0);
    await inLibrary(page, locale, "reveal").press("Enter");
    await expect(solution(page)).toBeFocused();
    const worked = solution(page).locator("..");
    await expect(worked).toContainText(proof[locale]);
    await expect(worked).toContainText(record("M022")[locale][2]);
    await restartProblem(page, "confirm");
    await openPanel(graph(page, "toggle"));
    await assertGraph(page, []);
    await expect(graph(page, "explanation")).toHaveValue("");
    await noAnswerEffect(page);
    expect(await getEvidence(page)).toEqual(baseline);
  });
}

test("W56 preserves case game drafts and graph numerics with edition-specific explanations", async ({ page }) => {
  test.setTimeout(60_000);
  await start(page, "en");
  await openCase(page, "M013");
  const baseline = await getEvidence(page);
  await openPanel(game(page, "toggle"));
  await game(page, "take-2").press("Enter");
  await game(page, "opening").selectOption("2");
  await game(page, "reply-1").selectOption("4");
  await answer(page).fill("4");
  await game(page, "toggle").press("Enter");
  await openPanel(game(page, "toggle"));
  await turn(page, 16, "opponent");
  await game(page, "toggle").press("Enter");
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await expect(question(page)).toContainText("M013");
  await openPanel(game(page, "toggle"));
  await turn(page, 16, "opponent");
  await expect(game(page, "opening")).toHaveValue("2");
  await expect(game(page, "reply-1")).toHaveValue("4");
  await expect(answer(page)).toHaveValue("4");

  await page.locator("#library-related-open").press("Enter");
  await expect(question(page)).toContainText("M119");
  await openPanel(game(page, "toggle"));
  await turn(page, 18, "learner");
  await expect(game(page, "opening")).toHaveValue("");
  await expect(answer(page)).toHaveValue("");
  await game(page, "take-1").press("Enter");
  await inLibrary(page, "en", "reveal").press("Enter");
  await expect(solution(page)).toBeFocused();
  await restartProblem(page, "confirm");
  await openPanel(game(page, "toggle"));
  await turn(page, 18, "learner");
  await page.locator("#library-related-back").press("Enter");
  await expect(question(page)).toContainText("M013");
  await expect(game(page, "toggle")).toHaveAttribute("aria-expanded", "true");
  await turn(page, 16, "opponent");
  await expect(game(page, "reply-1")).toHaveValue("4");
  await expect(answer(page)).toHaveValue("4");
  await switchLanguage(page, "en", "uk");
  await expect(question(page)).toContainText("M013");
  await expect(game(page, "toggle")).toHaveAttribute("aria-expanded", "true");
  await turn(page, 16, "opponent");
  await expect(game(page, "reply-1")).toHaveValue("4");
  await assertOriginal(page, "M013", "uk");
  await switchLanguage(page, "uk", "en");

  await page.getByRole("button", { name: "Back to the list", exact: true }).press("Enter");
  await openCase(page, "M022");
  await openPanel(graph(page, "toggle"));
  await draw(page, ["AB"]);
  await graph(page, "explanation").fill("My explanation");
  await graph(page, "toggle").press("Enter");
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await openPanel(graph(page, "toggle"));
  await assertGraph(page, ["AB"]);
  await expect(graph(page, "explanation")).toHaveValue("My explanation");

  const texts = { en: "My explanation", uk: "Моє пояснення", ru: "Моё объяснение" };
  const path = ["en", "uk", "ru", "en", "ru", "uk", "en"] as const;
  const visited = new Set<Locale>(["en"]);
  for (const [index, to] of path.slice(1).entries()) {
    await switchLanguage(page, path[index], to);
    await expect(question(page)).toContainText("M022");
    await expect(graph(page, "toggle")).toHaveAttribute("aria-expanded", "true");
    await assertGraph(page, ["AB"]);
    await expect(graph(page, "explanation")).toHaveValue(visited.has(to) ? texts[to] : "");
    if (!visited.has(to)) await graph(page, "explanation").fill(texts[to]);
    visited.add(to);
  }
  await noAnswerEffect(page);
  expect(await getEvidence(page)).toEqual(baseline);
});

test("W56 old and malformed model drafts preserve the ordinary answer", async ({ page }) => {
  await start(page, "en");
  await openCase(page, "M013");
  await answer(page).fill("4");
  await openPanel(game(page, "toggle"));
  await game(page, "take-2").press("Enter");
  await page.getByRole("button", { name: libraryWords("en").backToList, exact: true }).press("Enter");
  await openCase(page, "M022");
  await answer(page).fill("2");
  await openPanel(graph(page, "toggle"));
  await draw(page, ["AB"]);
  await ready(page);
  await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const open = indexedDB.open("math-for-kids");
      open.onerror = () => reject(open.error);
      open.onsuccess = () => resolve(open.result);
      open.onupgradeneeded = () => open.transaction?.abort();
    });
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction("state", "readwrite");
        const store = tx.objectStore("state");
        const read = store.get("profile");
        read.onsuccess = () => {
          const saved = read.result;
          delete saved.slices["library-v1/case/M013"].game;
          const item = saved.slices["library-v1/case/M022"];
          item.graph = { ...item.graph, edges: [["A", "A"]], checked: true };
          store.put(saved);
        };
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      });
    } finally { db.close(); }
  });

  expect((await page.reload())?.status()).toBe(200);
  await expect(question(page)).toContainText("M022");
  await expect(answer(page)).toHaveValue("2");
  await openPanel(graph(page, "toggle"));
  await assertGraph(page, []);
  await expect(graph(page, "feedback")).toBeEmpty();
  await page.getByRole("button", { name: libraryWords("en").backToList, exact: true }).press("Enter");
  await openCase(page, "M013");
  await expect(answer(page)).toHaveValue("4");
  await openPanel(game(page, "toggle"));
  await turn(page, 18, "learner");
  await expect(game(page, "opening")).toHaveValue("");
});

test.describe("W56 emulated touch and text enlargement", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 640 } });

  for (const locale of locales) {
    test("game turns and graph drawing fit and work in " + locale, async ({ page }, info) => {
      test.setTimeout(60_000);
      await start(page, locale);
      for (const id of ["M013", "M119"] as const) {
        await openCase(page, id, "touch");
        const panel = await openPanel(game(page, "toggle"), "touch");
        for (const [width, height, size] of sizes) {
          await page.setViewportSize({ width, height });
          const text = await page.addStyleTag({ content: "html { font-size: " + size + "% !important; }" });
          await assertReachable(page, [
            game(page, "toggle"), ...amounts.map(amount => game(page, "take-" + amount)),
            game(page, "opening"), game(page, "reply-4"), game(page, "check"),
          ], width);
          if (width === 320) {
            expect(await page.evaluate(() => innerWidth)).toBe(320);
            await screenshot(panel, info, "w56-" + id + "-" + locale + "-320-initial");
            await checkFullPile(page);
            await checkSelectPlaceholder(game(page, "opening"));
            await play(page, [games[id].opening, 4, 1], "touch");
            await screenshot(panel, info, "w56-" + id + "-" + locale + "-320-touch");
          }
          await text.evaluate(style => style.parentNode?.removeChild(style));
        }
        await page.getByRole("button", { name: libraryWords(locale).backToList, exact: true }).tap();
      }

      await page.setViewportSize({ width: 320, height: 640 });
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      await openCase(page, "M022", "touch");
      const panel = await openPanel(graph(page, "toggle"), "touch");
      await draw(page, chainAndPairs, "touch");
      await assertGraph(page, chainAndPairs);
      await graphResult(page, "minimum", "touch");
      await assertReachable(page, [
        graph(page, "toggle"), ...markers.map(letter => marker(page, letter)),
        graph(page, "check"), graph(page, "remove-A-B"), graph(page, "undo"),
        graph(page, "reset"), graph(page, "explanation"),
      ], 320);
      await noAnswerEffect(page);
      await screenshot(panel, info, "w56-M022-" + locale + "-320-touch");
      await graph(page, "reset").tap();
      await draw(page, ["AC"], "touch");
      await marker(page, "B").tap();
      await expect(marker(page, "B")).toHaveAttribute("aria-pressed", "true");
      await screenshot(page.locator(".library-graph-board"), info, "w56-M022-" + locale + "-320-nonendpoint");
    });
  }
});
