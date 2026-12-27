import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import type { LibraryFirstStepPlan } from "../../src/content/library";
import { libraryEdition, readLibrary } from "../../src/content/library-publication";

function contentOf(plan: LibraryFirstStepPlan) {
  return [plan.ownWhy, ...plan.methods.flatMap(({ title, start, why, benefit }) => [title, start, why, benefit])].join(" ");
}

test.runIf(existsSync("content/library.json"))("W31 presents two distinct, answer-free starts only on their owners", () => {
  const cases = readLibrary("content")!;
  for (const locale of ["en", "uk", "ru"] as const) {
    const { problems } = libraryEdition(cases, locale);
    const owners = problems.filter(problem => problem.firstSteps);
    expect(owners.map(problem => [problem.id, ...problem.firstSteps!.methods.map(method => method.key)])).toEqual([
      ["M045", "bounds", "carry"],
      ["M081", "group-together", "by-seven"],
      ["M090", "list-fives", "count-rounds"],
    ]);

    const [digits, seedlings, fives] = owners;
    expect(contentOf(digits.firstSteps!)).not.toMatch(/\b(?:2|21|99|126|594)\b/u);
    expect(contentOf(seedlings.firstSteps!)).not.toMatch(/\b(?:84|86|98|99|105|168|170)\b/u);
    expect(contentOf(fives.firstSteps!)).not.toMatch(/\b(?:6|7|25|125)\b/u);

    const methods = seedlings.firstSteps!.methods;
    expect(methods[0].start).toMatch(/\b3\b.*\b4\b.*\b7\b/u);
    expect(methods[1].start).toMatch(/\b100\b.*\b7\b.*\b3\b.*\b4\b.*\b7\b/u);
    for (const item of owners) {
      const guide = item.firstSteps!;
      expect(contentOf(guide)).not.toMatch(
        /\bremainders?\b|\bfactors?\b|\bdigit sum\b|остач|остат|множник|множител|сума цифр|сумма цифр/iu,
      );
      const questions = [guide.ownWhy, ...guide.methods.map(method => method.why)];
      expect(new Set(questions).size).toBe(3);
      expect(questions.every(question => question.endsWith("?"))).toBe(true);
      for (const stage of item.workedReasoning!.steps) {
        expect(contentOf(guide)).not.toContain(stage.explanation);
      }
    }
  }
});
