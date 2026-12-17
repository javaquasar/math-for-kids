import { expect, it } from "vitest";
import { progressView } from "../../src/learning/progress";
import { applyReview, emptyReview, finishRound, reviewSkills, startRound, studyClock, type ReviewCase } from "../../src/learning/review";

function item(cardId: keyof typeof reviewSkills, topic: string, caseId: string): ReviewCase {
  return { cardId, topic, caseId, revision: 1, checkId: cardId + "-check", skillId: reviewSkills[cardId],
    scope: "mathematics", equivalenceId: cardId + "-" + caseId, locale: "en", available: true };
}

it("keeps global ready counts and restricts guided and early offers during a lesson round", () => {
  const skills = [item("C05", "sharing", "A"), item("C12", "digits", "A"), item("C13", "digits", "A"), item("C04", "sharing", "A")];
  let state = emptyReview();
  for (const [index, example] of skills.entries()) {
    const clock = studyClock(index < 2 ? "2026-05-01T10:00:00Z" : "2026-05-02T10:00:00Z", "UTC");
    state = applyReview(state, { case: example, clock, eventId: example.cardId, outcome: "independent" }).state;
  }
  const cases = skills.map(example => item(example.cardId as keyof typeof reviewSkills, example.topic, "B"));
  const input = { locale: "en" as const, clock: studyClock("2026-05-04T10:00:00Z", "UTC") };
  const scoped = startRound(state, "sharing", "sharing");
  const view = progressView(scoped, cases, input);
  expect(view.rows.filter(row => row.ready).map(row => row.cardId)).toEqual(["C05", "C12"]);
  expect(view.queue.choices.map(choice => choice.case.cardId)).toEqual(["C05"]);
  expect(view.rows.find(row => row.cardId === "C04")?.early?.case.caseId).toBe("B");
  expect(view.rows.find(row => row.cardId === "C13")?.early).toBeUndefined();
  const after = progressView(finishRound(scoped), cases, input);
  expect(after.queue.choices.map(choice => choice.case.cardId)).toEqual(["C12", "C05"]);
  expect(after.rows.find(row => row.cardId === "C13")?.early?.case.caseId).toBe("B");
});
