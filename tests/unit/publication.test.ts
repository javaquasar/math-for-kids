import { createHash } from "node:crypto";
import { expect, test } from "vitest";
import { publication } from "../../src/content/publication";

test("keeps answers and later illustrations outside the initial workbook", () => {
  const { routes, media, workbook, steps } = publication();
  expect(routes.slice(0, 6)).toEqual(["/learn", "/topics/divisibility", "/learn/sharing/another-round",
    "/review", "/review/C04", "/reference/rule/R2"]);
  expect(media).toEqual(["media/s.svg", "media/a.svg", "media/a-final.svg", "media/b.svg", "media/b-final.svg"]);
  expect(workbook.prompts.map(p => p.identity.caseId)).toEqual(["A", "B"]);
  expect(Object.keys(steps)).toHaveLength(91);
  expect(routes).toHaveLength(22);
  expect(routes).toContain("/learn/arrays/rows-and-tiles");
  expect(routes).toContain("/learn/digits/adding-digits");
  for (const card of workbook.inventory.cards) {
    expect(routes).toContain("/review/" + card.id);
    for (const item of card.cases) {
      for (const resource of [item.prompt, item.clue, item.solution]) {
        expect(createHash("sha256").update(steps[resource.path]).digest("hex")).toBe(resource.sha256);
      }
    }
  }
  expect(JSON.stringify(workbook)).not.toMatch(
    /expectedOptionId|final\.svg|How many oranges do we need|one of the 5 loose|The loop is empty|fewer loose oranges|stoppingReason/,
  );
  for (const [index, prompt] of workbook.prompts.entries()) {
    for (const resource of [prompt.clue, prompt.solution]) {
      expect(createHash("sha256").update(steps[resource.path]).digest("hex")).toBe(resource.sha256);
    }
    const result = JSON.parse(steps[prompt.solution.path]);
    expect(result.expectedOptionId).toBe(prompt.choices[1 - index].id);
    expect(result.stoppingReason).toBe("We can stop now. There are fewer loose oranges than plates.");
    expect(result.before.picture.relativePath).toBe(prompt.picture.relativePath);
    expect(result.after.values.outside).toBe(index === 0 ? 1 : 0);
  }
});
