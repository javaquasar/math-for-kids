import { expect, test } from "vitest";
import { publication } from "../../src/content/publication";

test("projects only the study and A prompt into the published client", () => {
  const { routes, media, workbook } = publication();
  expect(routes).toEqual(["/learn", "/topics/divisibility", "/learn/sharing/another-round", "/review", "/review/C04"]);
  expect(media).toEqual(["media/s.svg", "media/a.svg"]);
  expect(workbook.prompt.choices).toHaveLength(2);
  expect(workbook.prompt.question).toBe("Can we stop sharing these 17 oranges?");
  expect(JSON.stringify(workbook)).not.toMatch(
    /answerSet|optionId|explanation|final\.svg|How many oranges do we need|12 oranges|one of the 5 loose|sharing-round-/,
  );
});
