import { hasRecordedExposure, matchesWorkedScenes, recordWorkedResult, restoreProblemComparisons, reviewedWorkedCase, type ReviewLocale, type ReviewState } from "./review";

function fields(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function isLocale(value: string): value is ReviewLocale {
  return value === "en" || value === "uk" || value === "ru";
}

export function matchesChoiceResult(identity: string, value: unknown) {
  if (identity !== "C04-D") return true;
  const solution = fields(value);
  const after = fields(fields(solution.after).values);
  return typeof solution.reason === "string" && after.total === 13 &&
    matchesWorkedScenes(identity, [{ ...after, kind: "sharing" }]);
}

export function restoreWorkedResults(state: ReviewState, slices: Readonly<Record<string, unknown>>) {
  let review = restoreProblemComparisons(state);
  // Earlier versions kept verified explanations in the locale-specific result draft.
  // Require earlier exposure evidence too. A saved success or solution can precede rendering.
  for (const [key, value] of Object.entries(fields(fields(slices.practice).drafts))) {
    const [locale, cardId, index, extra] = key.split("/");
    const run = fields(value);
    if (!isLocale(locale) || !/^(C01|C02|C03|C05|C06|C07|C08|C09|C11)$/.test(cardId) || !/^[0-5]$/.test(index) || extra !== undefined ||
      run.phase !== "explanation" || run.exposed !== true || run.index !== Number(index)) continue;
    const identity = cardId + "-" + "ABCDEF"[Number(index)];
    const item = reviewedWorkedCase(identity, locale);
    const solution = fields(run.solution);
    // C07 and C11 changed wording. Accept a prior review revision only with the same rendered geometry.
    const earlier = run.revision === 1 && (cardId === "C07" || cardId === "C11");
    const saved = earlier ? { ...item, revision: 1 } : item;
    if (!hasRecordedExposure(state, saved) || run.revision !== saved.revision || run.check !== item.checkId || run.identity !== identity ||
      solution.checkId !== item.checkId || solution.skillId !== item.skillId || solution.scope !== item.scope ||
      !Array.isArray(solution.scenes) || !solution.scenes.length || !matchesWorkedScenes(identity, solution.scenes)) continue;
    review = recordWorkedResult(review, { case: item, clock: { instant: "" } });
  }
  const choice = fields(slices.choice);
  const extras = fields(slices.choiceExtras);
  for (const locale of ["en", "uk", "ru"] as const) {
    const item = reviewedWorkedCase("C04-D", locale);
    const run = fields(fields(choice.drafts)[locale + item.caseId]);
    if (!hasRecordedExposure(state, item) || run.phase !== "explanation" || run.exposed !== true || run.caseId !== item.caseId || !Array.isArray(run.cases) ||
      !run.cases.some(value => {
        const identity = fields(value);
        return identity.locale === locale && identity.cardId === item.cardId && identity.caseId === item.caseId &&
          identity.equivalenceId === item.equivalenceId && identity.revision === item.revision && identity.checkId === item.checkId;
      })) continue;
    const key = [locale, item.caseId, item.revision, item.checkId, item.equivalenceId].join("/");
    if (!matchesChoiceResult(item.equivalenceId, fields(extras[key]).solution)) continue;
    review = recordWorkedResult(review, { case: item, clock: { instant: "" } });
  }
  // P01 used a separate draft and a verified solution resource, so join the exact draft to
  // the earlier disclosure or its successful receipt plus a separate exposure record.
  for (const locale of ["en", "uk", "ru"] as const) {
    const item = reviewedWorkedCase("P01-A", locale);
    if (!hasRecordedExposure(state, item)) continue;
    const key = ["problem", item.cardId, item.revision, item.checkId, item.caseId, item.equivalenceId, locale].join("/");
    const draft = fields(slices[key]);
    const decision = typeof draft.eventId === "string" ? state.events[draft.eventId] : undefined;
    const submitted = decision?.submission.case;
    const worked = draft.phase === "result" && !!decision && decision.outcome !== "miss" && !decision.submission.exposed &&
      submitted?.cardId === item.cardId && submitted.activityKind === item.activityKind && submitted.locale === locale &&
      submitted.caseId === item.caseId && submitted.equivalenceId === item.equivalenceId && submitted.revision === item.revision &&
      submitted.checkId === item.checkId && submitted.scope === item.scope && submitted.skillId === item.skillId;
    const revealed = draft.exposed === true && (draft.phase === "prompt" || draft.phase === "result");
    if (worked || revealed) review = recordWorkedResult(review, { case: item, clock: { instant: "" } });
  }
  return review;
}
