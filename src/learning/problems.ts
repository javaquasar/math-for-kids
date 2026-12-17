import type { ProblemCatalogue, ProblemExpected, ProblemId, ProblemSummary } from "../content/problem-schema";
import { caseAssistance, type ReviewCase, type ReviewLocale, type ReviewOutcome, type ReviewState } from "./review";

export type ProblemRating = "independent" | "assisted" | "miss";
type Rating = "" | ProblemRating;
type Fit = "" | "yes" | "no";
export type ReflectionPoint = "anotherRound" | "lastRound";
type Reflection = Partial<Record<ReflectionPoint, boolean>>;
export type FrozenWork = {
  id: string; text: string; paper: boolean; helped: boolean; exposed: boolean; rating: Rating;
  reflection?: Reflection;
};
export type ProblemDraft = {
  text: string;
  choice: Fit;
  paper: boolean;
  hints: number;
  helped: boolean;
  exposed: boolean;
  phase: "prompt" | "compare" | "result";
  rating: Rating;
  reflection?: Reflection;
  frozen: FrozenWork | null;
  comparison: "original" | "revised" | null;
  eventId: string | null;
};

export type ProblemAction =
  | { type: "text"; value: string }
  | { type: "choice"; value: Fit }
  | { type: "paper"; value: boolean }
  | { type: "hint" | "rule" | "reveal" | "edit" | "original" | "retry" }
  | { type: "compare"; id: string }
  | { type: "rating"; value: ProblemRating }
  | { type: "reflect"; point: ReflectionPoint; checked: boolean }
  | { type: "record"; eventId: string; feedback?: ProblemFeedback };

export function emptyProblemDraft(): ProblemDraft {
  return {
    text: "", choice: "", paper: false, hints: 0, helped: false, exposed: false,
    phase: "prompt", rating: "", frozen: null, comparison: null, eventId: null,
  };
}

function finished(text: string, paper: boolean) {
  return paper || !!text.trim();
}

// A reflection belongs to a displayed draft. It is separate from the checked response.
export function problemReflection(draft: ProblemDraft): Reflection {
  if (draft.phase !== "compare") return {};
  return (draft.comparison === "original" ? draft.frozen?.reflection : draft.reflection) ?? {};
}

export function reduceProblem(state: ProblemDraft, action: ProblemAction): ProblemDraft {
  if (state.phase === "result") {
    if (action.type === "hint") return { ...state, helped: true, hints: state.hints + 1 };
    if (action.type === "rule") return { ...state, helped: true };
    if (action.type === "reveal") return { ...state, exposed: true, helped: true };
    if (action.type !== "retry") return state;
    return { ...emptyProblemDraft(), hints: state.hints, helped: state.helped, exposed: state.exposed || !!state.frozen };
  }
  switch (action.type) {
    case "text": return state.phase === "prompt" ? { ...state, text: action.value } : state;
    case "choice": return state.phase === "prompt" ? { ...state, choice: action.value } : state;
    case "paper": return state.phase === "prompt" ? { ...state, paper: action.value } : state;
    case "hint": return { ...state, helped: true, hints: state.hints + 1 };
    case "rule": return { ...state, helped: true };
    case "reveal": return { ...state, exposed: true, helped: true };
    case "compare": {
      if (state.phase !== "prompt" || !action.id.trim() || !finished(state.text, state.paper)) return state;
      const { text, paper, helped, exposed } = state;
      const frozen = state.frozen ?? { id: action.id, text, paper, helped, exposed, rating: "" };
      return { ...state, frozen, phase: "compare", comparison: state.frozen ? "revised" : "original", rating: "", reflection: undefined };
    }
    case "edit": return state.phase === "compare"
      ? { ...state, phase: "prompt", comparison: null, rating: "", reflection: undefined } : state;
    case "original": return state.frozen ? { ...state, phase: "compare", comparison: "original" } : state;
    case "reflect": {
      if (state.phase !== "compare" || !state.comparison) return state;
      const previous = problemReflection(state);
      if ((previous[action.point] ?? false) === action.checked) return state;
      const reflection = { ...previous, [action.point]: action.checked };
      return state.comparison === "original"
        ? state.frozen ? { ...state, frozen: { ...state.frozen, reflection } } : state
        : { ...state, reflection };
    }
    case "rating": {
      if (state.phase !== "compare") return state;
      if (state.comparison === "original" && state.frozen) return { ...state, frozen: { ...state.frozen, rating: action.value } };
      return { ...state, rating: action.value };
    }
    case "record": return action.eventId.trim() ? { ...state, phase: "result", eventId: action.eventId, helped: state.helped || !!action.feedback } : state;
    case "retry": return state;
  }
}

type Method = ProblemSummary["method"];
export type ProblemFeedback = "perPot" | "capacityCorrect" | "fitCorrect";
export type ProblemAttempt = {
  activityKind: "problem";
  eventId: string;
  cardId: string;
  revision: number;
  locale: ReviewLocale;
  caseId: string;
  equivalenceId: string;
  checkId: string;
  skillId: string;
  scope: ReviewCase["scope"];
  method: Method;
  declaredChoice?: ProblemRating;
  comparisonId?: string;
  helped: boolean;
  exposed: boolean;
  outcome: ReviewOutcome;
};

type InvalidProblem = {
  kind: "invalid";
  field: "text" | "choice" | "rating";
  key: "blankCount" | "wholeNumber" | "fitChoice" | "finishWork" | "selfRating";
};
type ProblemCheck = InvalidProblem | { kind: "blocked" } |
  { kind: "graded"; attempt: ProblemAttempt; feedback?: ProblemFeedback };

// Comparing canonical digit strings also grades valid integers beyond numeric precision.
function exactCount(text: string) {
  return text.replace(/^0+(?=[0-9])/, "");
}

export function problemResponse(draft: ProblemDraft) {
  const original = draft.comparison === "original" ? draft.frozen : null;
  return { text: original?.text ?? draft.text, choice: draft.choice, paper: original?.paper ?? draft.paper };
}

export function checkProblem(input: {
  draft: ProblemDraft; item: ReviewCase; kind: Method; history?: ReviewState; answer?: ProblemExpected; eventId: string; mediaReady: boolean; dontKnow?: boolean;
}): ProblemCheck {
  const { draft, item, kind, answer, eventId, mediaReady, dontKnow } = input;
  if (!mediaReady || !item.available || !eventId.trim() || draft.phase === "result") return { kind: "blocked" };
  const original = draft.comparison === "original" ? draft.frozen : null;
  const prior = input.history && caseAssistance(input.history, item, original?.id);
  const helped = (original?.helped ?? draft.helped) || !!prior?.helped;
  const exposed = (original?.exposed ?? (draft.exposed || !!draft.frozen)) || !!prior?.exposed || !!item.explored;
  const attempt: ProblemAttempt = {
    activityKind: "problem", eventId, cardId: item.cardId, revision: item.revision, locale: item.locale,
    caseId: item.caseId, equivalenceId: item.equivalenceId, checkId: item.checkId, skillId: item.skillId,
    scope: item.scope, method: kind, outcome: "miss", helped, exposed,
  };
  if (dontKnow) return { kind: "graded", attempt };
  if (answer && answer.kind !== kind) return { kind: "blocked" };
  if (kind === "self-assessment") {
    if (!finished(original?.text ?? draft.text, original?.paper ?? draft.paper) || draft.phase !== "compare") {
      return { kind: "invalid", field: "text", key: "finishWork" };
    }
    const declaredChoice = original?.rating ?? draft.rating;
    if (!declaredChoice) return { kind: "invalid", field: "rating", key: "selfRating" };
    const outcome = declaredChoice === "independent" && (helped || exposed) ? "assisted" : declaredChoice;
    return { kind: "graded", attempt: { ...attempt, outcome, declaredChoice, comparisonId: original?.id } };
  }

  const text = draft.text.trim();
  if (!text) return { kind: "invalid", field: "text", key: "blankCount" };
  if (!/^[0-9]+$/.test(text)) return { kind: "invalid", field: "text", key: "wholeNumber" };
  if (kind === "combined" && draft.choice !== "yes" && draft.choice !== "no") {
    return { kind: "invalid", field: "choice", key: "fitChoice" };
  }
  const right: ReviewOutcome = helped || exposed ? "assisted" : "independent";
  const count = exactCount(text);
  if (answer?.kind === "number") {
    if (count === String(answer.count)) return { kind: "graded", attempt: { ...attempt, outcome: right } };
    return { kind: "graded", attempt, feedback: count === String(answer.perPot) ? "perPot" : undefined };
  }
  if (answer?.kind === "combined") {
    const capacity = count === String(answer.capacity);
    const fit = draft.choice === answer.fit;
    if (capacity && fit) return { kind: "graded", attempt: { ...attempt, outcome: right } };
    return { kind: "graded", attempt, feedback: capacity ? "capacityCorrect" : fit ? "fitCorrect" : undefined };
  }
  return { kind: "blocked" };
}

export function getProblemCase(summary: ProblemSummary, caseIndex: number, locale: ReviewLocale): ReviewCase {
  const { caseId, equivalenceId, checkId } = summary.cases[caseIndex];
  return {
    activityKind: "problem", cardId: summary.id, revision: summary.revision, skillId: summary.skillId, scope: "mathematics",
    topic: summary.topic, locale, caseId, equivalenceId, checkId, available: true, order: caseIndex,
  };
}

export type ProblemFilters = { query: string; topic: string; collectionId: string; pictures: "any" | "with" | "without" };
type TopicLabels = Partial<Record<ProblemSummary["topic"], string>>;
const topicOrder = ["sharing", "arrays"];

function words(text: string, locale: ReviewLocale) {
  return text.normalize("NFC").toLocaleLowerCase(locale).match(/[\p{L}\p{M}\p{N}]+(?:['’ʼ][\p{L}\p{M}\p{N}]+)*/gu) ?? [];
}

export function findProblems(catalogue: ProblemCatalogue, filters: ProblemFilters, topicLabels: TopicLabels = {}) {
  const { problems, collection, locale } = catalogue;
  const { query, topic, collectionId, pictures } = filters;
  if (collectionId && collectionId !== collection.id) return [];
  const needles = words(query, locale);
  if (query.trim() && !needles.length) return [];
  const order = new Map(collection.entries.map((entry, index) => [entry.problemId, index] as const).reverse());
  const seen = new Set<ProblemId>();
  const matches = problems.filter(problem => {
    if (seen.has(problem.id) || (collectionId && !order.has(problem.id)) || (topic && problem.topic !== topic)) return false;
    if (pictures !== "any" && problem.hasPictures !== (pictures === "with")) return false;
    const haystack = new Set(words([problem.title, problem.description, problem.searchText, topicLabels[problem.topic]].join(" "), locale));
    if (!needles.every(word => haystack.has(word))) return false;
    seen.add(problem.id);
    return true;
  });
  const position = (id: ProblemId) => order.get(id) ?? Number.MAX_SAFE_INTEGER;
  return matches.sort((a, b) => {
    const topics = collectionId ? 0 : topicOrder.indexOf(a.topic) - topicOrder.indexOf(b.topic);
    return topics || position(a.id) - position(b.id) || a.id.localeCompare(b.id);
  });
}

export function selectChallenge(catalogue: ProblemCatalogue, input: {
  review: ReviewState; topic?: string; unfinished?: { problemId: string; caseId: string };
  available?: (problem: ProblemSummary, caseIndex: number) => boolean;
}) {
  const { review, topic, unfinished, available = () => true } = input;
  const problems = findProblems(catalogue, { topic: "", collectionId: catalogue.collection.id, pictures: "any", query: "" })
    .filter(problem => problem.challenge);
  const saved = unfinished && problems.find(problem => problem.id === unfinished.problemId);
  if (saved) {
    const caseIndex = saved.cases.findIndex(item => item.caseId === unfinished?.caseId);
    if (caseIndex >= 0 && available(saved, caseIndex)) return { problem: saved, caseIndex };
  }
  for (const problem of problems) {
    if (topic && problem.topic !== topic) continue;
    const caseIndex = problem.cases.findIndex((_, index) =>
      available(problem, index) && caseAssistance(review, getProblemCase(problem, index, catalogue.locale)).fresh);
    if (caseIndex >= 0) return { problem, caseIndex };
  }
  return null;
}
