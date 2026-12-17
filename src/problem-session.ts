import { useCallback, useLayoutEffect, useMemo } from "react";
import type { ProblemSummary } from "./content/problem-schema";
import type { Locale, Workbook } from "./content/publication";
import { getProblemCase, problemResponse, emptyProblemDraft, reduceProblem,
  type ProblemDraft, type ProblemAction, type ProblemAttempt, type ProblemFeedback } from "./learning/problems";
import { caseAssistance, historyKey, recordComparison, recordExposure, studyClock, type StudyClock } from "./learning/review";
import { problemSubmission, setPlace, type Profile, type Submission } from "./storage/learner";
import { readSlice, writeSlice, useLearner, useProgress } from "./learner";
import { rememberOrigin, useTrail } from "./problem-navigation";
import { useLanguage } from "./language";
import { catalog } from "./review-catalog";

export type Work = ProblemDraft & { feedback?: ProblemFeedback; lastEdit?: string };
const caseKey = (id: string) => "garden-case/" + id;

export function chooseCase(profile: Profile, problem: ProblemSummary, index: number) {
  return writeSlice(profile, caseKey(problem.id), problem.cases[index].caseId);
}

export function problemIndex(profile: Profile, problem: ProblemSummary) {
  const selected = readSlice(profile, caseKey(problem.id), "A");
  return Math.max(0, problem.cases.findIndex(item => item.caseId === selected));
}

export function draftKey(problem: ProblemSummary, index: number, locale: Locale) {
  const item = problem.cases[index];
  return ["problem", problem.id, problem.revision, item.checkId, item.caseId, item.equivalenceId, locale].join("/");
}

export function problemCase(profile: Profile, book: Workbook, problem: ProblemSummary, index: number, locale: Locale) {
  const item = getProblemCase(problem, index, locale);
  const equivalent = catalog(book, profile).find(c =>
    c.equivalenceId === item.equivalenceId && c.skillId === item.skillId);
  return { ...item, explored: equivalent?.explored };
}

export function useProblem(problem: ProblemSummary, rule = false) {
  const { profile } = useProgress();
  const { workbook, locale, cases } = useLanguage();
  const trail = useTrail();
  const agent = useLearner();
  const index = problemIndex(profile, problem);
  const file = problem.cases[index];
  const key = draftKey(problem, index, locale);
  const draft = readSlice<Work>(profile, key, emptyProblemDraft());
  const item = useMemo(() => problemCase(profile, workbook, problem, index, locale),
    [profile, workbook, problem, index, locale]);
  const history = caseAssistance(profile.review, item, draft.comparison === "original" ? draft.frozen?.id : undefined);
  const assisted = history.helped || history.exposed || !!item.explored;
  const decision = draft.eventId ? profile.review.events[draft.eventId] : undefined;
  useLayoutEffect(() => {
    if (!decision || problem.method === "self-assessment") return;
    const exposed = decision.outcome !== "miss";
    if (!exposed && !draft.feedback) return;
    agent.edit(old => {
      const review = recordExposure(old.review, { case: decision.submission.case, clock: studyClock(),
        helped: !!draft.feedback, exposed });
      return review === old.review ? old : { ...old, review };
    });
  }, [decision, draft.feedback, agent, problem.method]);
  const stamp = "garden-version/" + problem.id + "/" + locale + "/" + file.caseId;
  const changed = readSlice(profile, stamp, key) !== key;
  useLayoutEffect(() => {
    cases.set(problem.id, index);
    if (rule || draft.phase === "result") return;
    agent.edit(old => {
      const saved = rememberOrigin(old, locale + problem.path, trail);
      return setPlace(saved, locale, { path: problem.path, origin: trail?.path });
    });
  }, [agent, cases, draft.phase, index, locale, problem, rule, trail]);

  const act = useCallback((action: ProblemAction) => agent.edit(old => {
    const current = readSlice<Work>(old, key, emptyProblemDraft());
    const clock = studyClock();
    const next = reduceProblem(current, action);
    if (current === next) return old;
    let review = old.review;
    const identity = getProblemCase(problem, index, locale);
    if (action.type === "compare" && !current.frozen && next.frozen) {
      review = recordComparison(review, { case: identity, comparisonId: next.frozen.id, clock });
    }
    if (action.type === "hint" || action.type === "rule" || action.type === "reveal") {
      review = recordExposure(review, { case: identity, clock, helped: true, exposed: action.type === "reveal" });
    }
    return writeSlice(writeSlice({ ...old, review }, stamp, key), key, { ...next, lastEdit: clock.instant });
  }), [agent, index, key, locale, problem, stamp]);

  function submit(attempt: ProblemAttempt, feedback: ProblemFeedback | undefined, clock: StudyClock) {
    let pending: Submission | undefined;
    agent.edit(old => {
      const current = readSlice<Work>(old, key, emptyProblemDraft());
      if (current.phase === "result" || current.lastEdit !== draft.lastEdit || problemIndex(old, problem) !== index) return old;
      const saved = { ...reduceProblem(current, { type: "record", eventId: attempt.eventId, feedback }), feedback };
      pending = problemSubmission(old, key, saved, attempt, item, problemResponse(current), clock);
      return old;
    }, () => pending);
  }

  function another() {
    agent.edit(old => chooseCase(old, problem, index === 0 ? 1 : 0));
  }
  const alternate = readSlice<Work | null>(profile, draftKey(problem, index === 0 ? 1 : 0, locale), null);

  const switched = readSlice(profile, caseKey(problem.id), "") !== "";
  // Receipts describe the original answer. Another activity can change the next review.
  const due = decision && profile.review.skills[historyKey(decision.submission.case)]?.due;
  return { item, file, index, draft, alternate, switched, history: profile.review, assisted, act, decision, due, submit, another, changed };
}
