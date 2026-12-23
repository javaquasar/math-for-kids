import { canUpgradePractice, practiceRevision } from "./practice-revisions";

export const reviewPolicy = {
  version: 1,
  roundSize: 6,
  newSkills: 2,
  retryGap: 2,
  cueGap: 2,
  assistedDays: 1,
  intervals: [3, 7, 14, 30],
} as const;

export const reviewSkills = {
  C01: "division.recognize-remainder",
  C02: "division.distinguish-roles",
  C03: "division.reconstruct-total",
  C04: "division.explain-bound",
  C05: "division.find-remainder",
  C06: "vocabulary.remainder",
  C07: "exact-division.explain-zero",
  C08: "factors.recognize-pair",
  C09: "factors.distinguish-multiple",
  C10: "factors.verify-pair",
  C11: "vocabulary.factor",
  C12: "digit-sum.compute",
  C13: "multiple-of-three.explain-test",
  C14: "multiple-of-three.apply-test",
  C15: "vocabulary.digit-sum",
} as const;

export type ReviewLocale = "en" | "ru" | "uk";
export type ReviewOutcome = "independent" | "assisted" | "correction" | "miss";
export type ReviewCase = {
  activityKind?: "problem";
  cardId: string;
  revision: number;
  checkId: string;
  caseId: string;
  equivalenceId: string;
  skillId: string;
  scope: "language" | "mathematics";
  locale: ReviewLocale;
  topic: string;
  available: boolean;
  explored?: boolean;
  order?: number;
  recallTerm?: string;
  suppliesTerms?: string[];
};

export type StudyClock = { instant: string; zone: string; day: string };

export function studyClock(instant: string | Date = new Date(), zone = Intl.DateTimeFormat().resolvedOptions().timeZone): StudyClock {
  const date = new Date(instant);
  const format = new Intl.DateTimeFormat("en-CA", {
    timeZone: zone, calendar: "iso8601", numberingSystem: "latn", year: "numeric", month: "2-digit", day: "2-digit",
  });
  const parts = format.formatToParts(date);
  const part = (type: "year" | "month" | "day") => parts.find(item => item.type === type)?.value;
  return { instant: date.toISOString(), zone, day: `${part("year")}-${part("month")}-${part("day")}` };
}

function addDays(day: string, days: number) {
  const date = new Date(day + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

type Retry = { day: string; roundId: string | null; eventId: string; gap: string[]; outsideRound: boolean; locale?: ReviewLocale };
export type ReviewSkill = {
  independent: number;
  attempts: number;
  due: string | null;
  dueReason: "independent" | "assisted" | null;
  retry: Retry | null;
  lastEventId: string;
  lastOutcome: ReviewOutcome;
};

type CaseEvidence = {
  studied: boolean; helped: boolean; exposed: boolean; assessed: boolean; missed: boolean;
  revision: number; checkId: string; instant: string;
  comparison?: { id: string; case: ReviewCase; finished: boolean };
};
type Cue = { day: string; instant: string; gap: string[] };
export type ReviewChoice = { case: ReviewCase; key: string; kind: "due" | "retry" | "new" | "repeat"; date?: string };
export type ReviewPosition = { position: number; choice: ReviewChoice };
export type ReviewRound = {
  lesson?: string;
  id: string;
  status: "open" | "paused" | "closed";
  policyVersion: number;
  used: number;
  nextPosition: number;
  newKeys: string[];
  returnedKeys: string[];
  skippedKeys: string[];
  active: ReviewPosition | null;
  lastEventId: string | null;
};

export type ReviewSubmission = {
  eventId: string;
  case: ReviewCase;
  clock: StudyClock;
  outcome: ReviewOutcome;
  helped?: boolean;
  exposed?: boolean;
  roundId?: string;
  position?: number;
  recallStarted?: boolean;
  policyVersion?: number;
  method?: "number" | "combined" | "self-assessment";
  declaredChoice?: "independent" | "assisted" | "miss";
  comparisonId?: string;
};

export type ReviewDecision = {
  submission: ReviewSubmission;
  outcome: ReviewOutcome;
  change: "independent" | "assisted" | "miss" | "held";
  skill: ReviewSkill;
  context: {
    order: number;
    skillOrder: number;
    policyVersion: number;
    fresh: boolean;
    eligibility: "new" | "due" | "retry" | "early" | "gap";
    previousDue: string | null;
    previousMissId: string | null;
    helped: boolean;
    exposed: boolean;
  };
};

export type ReviewState = {
  skills: Record<string, ReviewSkill>;
  evidence: Record<string, CaseEvidence>;
  cues: Record<string, Cue>;
  cueEvents: Record<string, true>;
  events: Record<string, ReviewDecision>;
  order: number;
  round: ReviewRound | null;
};

export function emptyReview(): ReviewState {
  return { skills: {}, evidence: {}, cues: {}, cueEvents: {}, events: {}, order: 0, round: null };
}

export function historyKey(item: Pick<ReviewCase, "scope" | "skillId" | "locale">) {
  return item.scope === "language" ? `${item.skillId}/${item.locale}` : item.skillId;
}

function evidenceKey(item: ReviewCase) {
  return JSON.stringify([historyKey(item), item.equivalenceId]);
}

function cueKey(term: string, locale: ReviewLocale) {
  return `${locale}/${term}`;
}

function caseEvidence(state: ReviewState, item: ReviewCase): CaseEvidence {
  return state.evidence[evidenceKey(item)] ?? {
    studied: false, helped: false, exposed: false, assessed: false, missed: false,
    revision: item.revision, checkId: item.checkId, instant: "",
  };
}

function originalComparison(evidence: CaseEvidence, item: ReviewCase, id?: string) {
  const comparison = evidence.comparison;
  return !!id && item.activityKind === "problem" && comparison?.id === id && !comparison.finished && sameCase(comparison.case, item);
}

export function caseAssistance(state: ReviewState, item: ReviewCase, comparisonId?: string) {
  const evidence = caseEvidence(state, item);
  const { helped } = evidence;
  const compared = !!comparisonId || !!evidence.comparison;
  const exposed = evidence.exposed || (compared && !originalComparison(evidence, item, comparisonId));
  return { helped, exposed, fresh: !(item.explored || evidence.studied || helped || exposed || evidence.assessed) };
}

export function recordComparison(state: ReviewState, input: { case: ReviewCase; comparisonId: string; clock: StudyClock }): ReviewState {
  const item = input.case;
  const evidence = caseEvidence(state, item);
  if (item.activityKind !== "problem" || !input.comparisonId.trim() || evidence.comparison) return state;
  return recordWorkedResult({
    ...state, evidence: { ...state.evidence, [evidenceKey(item)]: {
      ...evidence, revision: item.revision, checkId: item.checkId, instant: input.clock.instant,
      comparison: { id: input.comparisonId, case: item, finished: false },
    } },
  }, input);
}

export function recordExposure(state: ReviewState, input: {
  case: ReviewCase; clock: Pick<StudyClock, "instant">; studied?: boolean; helped?: boolean; exposed?: boolean;
}): ReviewState {
  const prior = caseEvidence(state, input.case);
  if ((!input.studied || prior.studied) && (!input.helped || prior.helped) && (!input.exposed || prior.exposed)) return state;
  return {
    ...state,
    evidence: { ...state.evidence, [evidenceKey(input.case)]: {
      ...prior, studied: prior.studied || !!input.studied, helped: prior.helped || !!input.helped,
      exposed: prior.exposed || !!input.exposed, revision: input.case.revision,
      checkId: input.case.checkId, instant: input.clock.instant,
    } },
  };
}

// Only reviewed worked views of the same total AND divisor supply a later result.
// This table is directional. Evidence that a target was attempted cannot reveal its source.
const sharingWorkedTargets: Readonly<Record<string, {
  targets: readonly string[];
  scenes?: readonly (readonly [plates: number, each: number, outside: number])[];
}>> = {
  "P02-A": { targets: ["C05-C", "C03-B"] },
  "P02-B": { targets: ["P01-A", "C03-F"] },
  "C03-A": { scenes: [[3, 4, 1]], targets: ["C05-D"] },
  "C03-B": { scenes: [[4, 3, 2]], targets: ["C05-C"] },
  "C03-E": { scenes: [[4, 2, 3]], targets: ["C05-A"] },
  "C03-F": { scenes: [[5, 3, 2]], targets: ["P01-A"] },
  "C04-D": { scenes: [[3, 4, 1]], targets: ["C05-D", "C03-A"] },
  "C02-A": { scenes: [[3, 4, 0], [4, 3, 0]], targets: ["C05-B"] },
  "C02-D": { scenes: [[3, 5, 0], [5, 3, 0]], targets: ["P01-B"] },
  "C02-E": { scenes: [[5, 4, 0], [4, 5, 0]], targets: ["C03-D"] },
  "C05-A": { scenes: [[4, 2, 3]], targets: ["C03-E"] },
  "C05-C": { scenes: [[4, 3, 2]], targets: ["C03-B"] },
  "C05-D": { scenes: [[3, 4, 1]], targets: ["C03-A"] },
  "C01-C": { scenes: [[5, 3, 2]], targets: ["P01-A", "C03-F"] },
  "C06-D": { scenes: [[5, 3, 2]], targets: ["P01-A", "C03-F"] },
  "P01-A": { targets: ["C03-F"] },
};

// These views show capacity and the spare count for a specific pair of sides.
// A transposed frame uses the same dimensions and supply. A matching product alone does not.
const arrayWorkedTargets: Readonly<Record<string, {
  rows: number; columns: number; spare: number; targets: readonly string[];
}>> = {
  "C07-B": { rows: 3, columns: 4, spare: 2, targets: ["C05-C", "C03-B"] },
  "C07-C": { rows: 3, columns: 5, spare: 0, targets: ["C10-H", "P01-B"] },
  "C07-F": { rows: 4, columns: 3, spare: 1, targets: ["C10-E", "C05-D", "C03-A"] },
  "C08-A": { rows: 3, columns: 5, spare: 0, targets: ["C10-H"] },
  "C08-B": { rows: 4, columns: 6, spare: 0, targets: ["C10-F"] },
  "C08-E": { rows: 5, columns: 4, spare: 0, targets: ["C10-B"] },
  "C08-F": { rows: 5, columns: 5, spare: 0, targets: ["C10-D"] },
  "C08-L": { rows: 5, columns: 6, spare: 0, targets: ["C10-L"] },
  "C08-P": { rows: 3, columns: 2, spare: 0, targets: ["C10-O"] },
  "C11-C": { rows: 3, columns: 5, spare: 0, targets: ["C10-H"] },
  "C11-E": { rows: 5, columns: 5, spare: 0, targets: ["C10-D"] },
  "C11-K": { rows: 4, columns: 5, spare: 0, targets: ["C10-B"] },
  "C11-M": { rows: 5, columns: 6, spare: 0, targets: ["C10-L"] },
  "C11-O": { rows: 4, columns: 6, spare: 0, targets: ["C10-F"] },
  "C11-P": { rows: 3, columns: 2, spare: 0, targets: ["C10-O"] },
};

const factWorkedTargets: Readonly<Record<string, {
  left: number; right: number; product: number; target: string;
}>> = {
  "C09-B": { left: 4, right: 5, product: 20, target: "C10-B" },
  "C09-D": { left: 6, right: 4, product: 24, target: "C10-F" },
};

export function matchesWorkedScenes(identity: string, scenes: readonly unknown[]) {
  const sharing = sharingWorkedTargets[identity]?.scenes;
  if (sharing) return scenes.length === sharing.length && sharing.every(([plates, each, outside], index) => {
    const scene = scenes[index];
    return !!scene && typeof scene === "object" && "kind" in scene && scene.kind === "sharing" &&
      "plates" in scene && scene.plates === plates && "each" in scene && scene.each === each &&
      "outside" in scene && scene.outside === outside;
  });
  const array = arrayWorkedTargets[identity];
  const fact = factWorkedTargets[identity];
  if (!array && !fact) return true;
  if (scenes.length !== 1) return false;
  const [scene] = scenes;
  if (!scene || typeof scene !== "object" || !("kind" in scene)) return false;
  if (fact) return scene.kind === "fact" && "left" in scene && "right" in scene && "product" in scene &&
    scene.left === fact.left && scene.right === fact.right && scene.product === fact.product;
  if (!array || scene.kind !== "array" ||
    !("rows" in scene) || !("columns" in scene) || !("spare" in scene)) return false;
  // Historical views keep the source orientation. For division, columns are the divisor.
  return scene.spare === array.spare && scene.rows === array.rows && scene.columns === array.columns;
}

// Identities of the reviewed revision used by live and recovered worked views.
export function reviewedWorkedCase(identity: string, locale: ReviewLocale): ReviewCase {
  const [cardId, caseId] = identity.split("-");
  const activityKind = cardId.startsWith("P") ? "problem" : undefined;
  const skillId = cardId === "P01" ? reviewSkills.C05 : cardId === "P02" ? reviewSkills.C04 :
    reviewSkills[cardId as keyof typeof reviewSkills];
  const revision = practiceRevision(cardId);
  const scope = revision?.scope ?? (["C06", "C08"].includes(cardId) ? "language" : "mathematics");
  const topic = ["C07", "C08", "C09", "C10", "C11"].includes(cardId) ? "arrays" :
    ["C12", "C13", "C14", "C15"].includes(cardId) ? "digits" : "sharing";
  return { cardId, caseId, locale, revision: revision?.current ?? 1, checkId: cardId === "C04" ? "can-stop" : cardId + "-check",
    equivalenceId: identity, skillId, scope,
    topic, available: true, activityKind };
}

export function recordWorkedResult(state: ReviewState, input: { case: ReviewCase; clock: Pick<StudyClock, "instant"> }) {
  const { case: item, clock } = input;
  const array = arrayWorkedTargets[item.equivalenceId];
  const fact = factWorkedTargets[item.equivalenceId];
  const targets = array?.targets ?? (fact ? [fact.target] : sharingWorkedTargets[item.equivalenceId]?.targets);
  if (!targets) return state;
  const source = reviewedWorkedCase(item.equivalenceId, item.locale);
  if (!sameCase(source, item) || source.skillId !== item.skillId || source.scope !== item.scope ||
    source.activityKind !== item.activityKind) return state;
  return targets.reduce((review, target) =>
    recordExposure(review, { case: reviewedWorkedCase(target, item.locale), clock, exposed: true }), state);
}

export function hasRecordedExposure(state: ReviewState, item: ReviewCase) {
  const evidence = caseEvidence(state, item);
  // A verified saved display can outlive a compatible revision of its evidence entry.
  return evidence.exposed && evidence.checkId === item.checkId && (evidence.revision === item.revision ||
    canUpgradePractice(item.cardId, evidence.revision, item.revision) ||
    canUpgradePractice(item.cardId, item.revision, evidence.revision));
}

export function restoreProblemComparisons(state: ReviewState) {
  let review = state;
  for (const id of ["P02-A", "P02-B"]) {
    const item = reviewedWorkedCase(id, "en");
    const evidence = caseEvidence(state, item);
    // The old compare and reveal paths verified the reviewed explanation before changing phase.
    if (evidence.revision === item.revision && evidence.checkId === item.checkId &&
      (evidence.exposed || evidence.comparison)) {
      review = recordWorkedResult(review, { case: item, clock: { instant: evidence.instant } });
    }
  }
  return review;
}

export function recordCue(state: ReviewState, input: { term: string; locale: ReviewLocale; clock: StudyClock; eventId?: string }): ReviewState {
  const key = cueKey(input.term, input.locale);
  const eventKey = input.eventId && JSON.stringify([key, input.eventId]);
  if (eventKey && Object.hasOwn(state.cueEvents, eventKey)) return state;
  const prior = state.cues[key];
  const cues = prior && prior.instant > input.clock.instant ? state.cues : {
    ...state.cues, [key]: { day: input.clock.day, instant: input.clock.instant, gap: [] },
  };
  return {
    ...state,
    cues,
    cueEvents: eventKey ? { ...state.cueEvents, [eventKey]: true } : state.cueEvents,
  };
}

export function isRecent(state: ReviewState, term: string, locale: ReviewLocale, clock: StudyClock) {
  const cue = state.cues[cueKey(term, locale)];
  return !!cue && clock.day <= cue.day && cue.gap.length < reviewPolicy.cueGap;
}

export function activeReviewRound(state: ReviewState) {
  return state.round?.status === "closed" ? null : state.round;
}

export function startRound(state: ReviewState, id: string, lesson?: string): ReviewState {
  if (state.round && (state.round.status !== "closed" || state.round.id === id)) return state;
  return { ...state, round: {
    id, lesson, status: "open", policyVersion: reviewPolicy.version, used: 0, nextPosition: 1, newKeys: [], returnedKeys: [],
    skippedKeys: [], active: null, lastEventId: null,
  } };
}

export function pauseRound(state: ReviewState): ReviewState {
  return state.round?.status === "open" ? { ...state, round: { ...state.round, status: "paused" } } : state;
}

export function resumeRound(state: ReviewState): ReviewState {
  return state.round?.status === "paused" ? { ...state, round: { ...state.round, status: "open" } } : state;
}

export function finishRound(state: ReviewState): ReviewState {
  if (!state.round || state.round.status === "closed") return state;
  return { ...state, round: { ...state.round, status: "closed", active: null } };
}

export function reserveReview(state: ReviewState, choice: ReviewChoice): ReviewState {
  const round = state.round;
  if (round?.status !== "open" || round.active || round.used >= reviewPolicy.roundSize || !choice.case.available) return state;
  if (round.lesson && choice.case.topic !== round.lesson) return state;
  if (choice.key !== historyKey(choice.case) || round.skippedKeys.includes(choice.key)) return state;
  if (!state.skills[choice.key] && round.newKeys.length >= reviewPolicy.newSkills) return state;
  return { ...state, round: { ...round, active: { position: round.nextPosition, choice }, nextPosition: round.nextPosition + 1 } };
}

export function cancelReview(state: ReviewState, skip = false): ReviewState {
  const round = state.round;
  if (!round?.active) return state;
  const skippedKeys = skip ? [...round.skippedKeys, round.active.choice.key] : round.skippedKeys;
  return { ...state, round: { ...round, active: null, skippedKeys } };
}

export function repeatReview(state: ReviewState, locale?: ReviewLocale, cases: readonly ReviewCase[] = [], clock = studyClock()): ReviewState {
  const id = state.round?.lastEventId;
  if (!id) return state;
  const previous = state.events[id].submission.case;
  const item = !locale || locale === previous.locale ? previous : translatedCase(previous, locale, cases);
  if (!item || (item.locale !== previous.locale && item.recallTerm && isRecent(state, item.recallTerm, item.locale, clock))) return state;
  return reserveReview(state, { case: item, key: historyKey(item), kind: "repeat" });
}

export function switchReview(state: ReviewState, locale: ReviewLocale, cases: readonly ReviewCase[], clock = studyClock()): ReviewState {
  const round = state.round;
  const current = round?.active;
  if (!round || !current) return state;
  const item = translatedCase(current.choice.case, locale, cases);
  if (!item || (round.lesson && item.topic !== round.lesson)) return cancelReview(state);
  if (current.choice.case.locale === locale) return state;
  if (item.recallTerm && isRecent(state, item.recallTerm, locale, clock)) return cancelReview(state);
  const key = historyKey(item);
  const skill = state.skills[key];
  if ((!skill && round.newKeys.length >= reviewPolicy.newSkills) || round.skippedKeys.includes(key)) return cancelReview(state);
  const choice: ReviewChoice = key === current.choice.key ? { ...current.choice, case: item } : {
    case: item, key, kind: skill?.retry ? "retry" : skill?.due ? "due" : "new", date: skill?.retry?.day ?? skill?.due ?? undefined,
  };
  return { ...state, round: { ...round, active: { choice, position: round.nextPosition }, nextPosition: round.nextPosition + 1 } };
}

function compare(left: string, right: string) {
  return left < right ? -1 : Number(left > right);
}

function compareCases(left: ReviewCase, right: ReviewCase) {
  return (left.order ?? 0) - (right.order ?? 0) || compare(left.caseId, right.caseId) || compare(left.cardId, right.cardId);
}

function sameCase(left: ReviewCase, right: ReviewCase) {
  // Wording and layout changes keep the same response, skill and equivalence group.
  const revisedClaims = canUpgradePractice(left.cardId, left.revision, right.revision) &&
    left.scope === practiceRevision(left.cardId)?.scope &&
    left.skillId === reviewSkills[left.cardId as keyof typeof reviewSkills] &&
    left.checkId === left.cardId + "-check" && left.equivalenceId === left.cardId + "-" + left.caseId;
  return left.cardId === right.cardId && left.activityKind === right.activityKind &&
    (left.revision === right.revision || revisedClaims) && left.checkId === right.checkId &&
    left.caseId === right.caseId && left.equivalenceId === right.equivalenceId && left.locale === right.locale &&
    historyKey(left) === historyKey(right);
}

function translatedCase(original: ReviewCase, locale: ReviewLocale, cases: readonly ReviewCase[]) {
  return cases.find(item => item.available && item.locale === locale && sameCase({ ...original, locale }, item));
}

function retryStatus(retry: Retry, key: string, round: ReviewRound | null) {
  if (!round || retry.roundId !== round.id) return "ready";
  if (round.returnedKeys.includes(key)) return "returned";
  return retry.outsideRound || retry.gap.length < reviewPolicy.retryGap ? "gap" : "ready";
}

type HeldReview = { key: string; case: ReviewCase; reason: "unavailable" | "exhausted" | "cue" | "gap" | "returned" };
export type ReviewQueue = {
  choices: ReviewChoice[];
  held: HeldReview[];
  nextDue: string | null;
  remaining: number;
  active: ReviewPosition | null;
};

export function buildQueue(state: ReviewState, cases: readonly ReviewCase[], input: {
  clock: StudyClock; locale: ReviewLocale; topic?: string; lesson?: string; allLessons?: boolean;
}): ReviewQueue {
  const round = activeReviewRound(state);
  const lesson = input.allLessons ? undefined : round?.lesson ?? input.lesson;
  const remaining = reviewPolicy.roundSize - (round?.used ?? 0);
  const groups = new Map<string, ReviewCase[]>();
  for (const item of cases) {
    if (item.locale !== input.locale || (lesson && item.topic !== lesson)) continue;
    const key = historyKey(item);
    const group = groups.get(key) ?? [];
    group.push(item);
    groups.set(key, group);
  }
  // Keep the schedule visible when an assessed edition or its media is removed.
  for (const [key, skill] of Object.entries(state.skills)) {
    const item = state.events[skill.lastEventId]?.submission.case;
    if (!groups.has(key) && item && (item.scope === "mathematics" || item.locale === input.locale) && (!lesson || item.topic === lesson)) {
      groups.set(key, [{ ...item, locale: input.locale, available: false }]);
    }
  }
  const position = round?.active;
  const active = position?.choice.case.locale === input.locale &&
    cases.some(item => item.available && (!round?.lesson || item.topic === round.lesson) && sameCase(position.choice.case, item)) ? position : null;
  const due: ReviewChoice[] = [];
  const newWork: ReviewChoice[] = [];
  const held: HeldReview[] = [];
  let nextDue: string | null = null;

  for (const [key, group] of groups) {
    if (key === active?.choice.key || round?.skippedKeys.includes(key)) continue;
    group.sort(compareCases);
    const skill = state.skills[key];
    const available = group.filter(item => item.available && (skill?.due || skill?.retry || !input.topic || input.topic === item.topic));
    if (skill?.due && skill.due > input.clock.day) {
      if (available.length && (!nextDue || skill.due < nextDue)) nextDue = skill.due;
      continue;
    }
    const fresh = available.filter(item => caseAssistance(state, item).fresh);
    const ready = fresh.find(item => !item.recallTerm || !isRecent(state, item.recallTerm, item.locale, input.clock));
    if (!skill?.due && !skill?.retry) {
      if (ready && (skill || !round || round.newKeys.length < reviewPolicy.newSkills)) newWork.push({ case: ready, key, kind: "new" });
      continue;
    }
    const date = skill.retry?.day ?? skill.due;
    if (!date) continue;
    const retry = skill.retry ? retryStatus(skill.retry, key, round) : "ready";
    if (ready && retry === "ready") {
      due.push({ case: ready, key, kind: skill.retry ? "retry" : "due", date });
      continue;
    }
    const reason = !available.length ? "unavailable" : !fresh.length ? "exhausted" : !ready ? "cue" : retry;
    if (reason !== "ready") held.push({ key, case: ready ?? fresh[0] ?? available[0] ?? group[0], reason });
  }

  due.sort((left, right) => compare(left.date!, right.date!) || Number(right.kind === "retry") - Number(left.kind === "retry") ||
    compare(left.case.skillId, right.case.skillId) || compare(left.case.cardId, right.case.cardId));
  newWork.sort((left, right) => (left.case.order ?? 0) - (right.case.order ?? 0) || compare(left.case.cardId, right.case.cardId));
  return { choices: due.length ? due : newWork, held, nextDue, remaining, active };
}

type ReviewResult =
  | { status: "committed" | "duplicate"; state: ReviewState; decision: ReviewDecision }
  | { status: "stale" | "guided"; state: ReviewState; decision: null };

function skillEligibility(skill: ReviewSkill | undefined, key: string, day: string, round: ReviewRound | null): ReviewDecision["context"]["eligibility"] {
  if (!skill?.due && !skill?.retry) return "new";
  if (skill.retry) return retryStatus(skill.retry, key, round) === "ready" ? "retry" : "gap";
  return skill.due && skill.due <= day ? "due" : "early";
}

function appendGap(gap: string[], key: string, limit: number) {
  return gap.length < limit && !gap.includes(key) ? [...gap, key] : gap;
}

function nextCues(state: ReviewState, key: string, submission: ReviewSubmission) {
  const { locale, suppliesTerms = [] } = submission.case;
  const prefix = `${locale}/`;
  const cues = { ...state.cues };
  for (const [termKey, cue] of Object.entries(cues)) {
    if (!termKey.startsWith(prefix) || submission.clock.instant < cue.instant) continue;
    const term = termKey.slice(prefix.length);
    const recalled = submission.case.recallTerm === term || reviewSkills[term as keyof typeof reviewSkills] === submission.case.skillId;
    if (recalled || suppliesTerms.includes(term)) continue;
    const gap = appendGap(cue.gap, key, reviewPolicy.cueGap);
    if (gap !== cue.gap) cues[termKey] = { ...cue, gap };
  }
  return cues;
}

function nextSkills(state: ReviewState, key: string, skill: ReviewSkill, submission: ReviewSubmission, round: ReviewRound | null) {
  const skills = { ...state.skills, [key]: skill };
  if (!round) return skills;
  for (const [otherKey, otherSkill] of Object.entries(state.skills)) {
    const retry = otherSkill.retry;
    if (otherKey === key || !retry || retry.roundId !== round.id || retry.outsideRound) continue;
    if (retry.locale && retry.locale !== submission.case.locale) continue;
    const gap = appendGap(retry.gap, key, reviewPolicy.retryGap);
    if (gap !== retry.gap) skills[otherKey] = { ...otherSkill, retry: { ...retry, gap } };
  }
  return skills;
}

function nextRound(round: ReviewRound, key: string, eventId: string, newSkill: boolean, automaticReturn: boolean): ReviewRound {
  const used = round.used + 1;
  return {
    ...round, used, status: used === reviewPolicy.roundSize ? "closed" : "open", active: null, lastEventId: eventId,
    newKeys: newSkill ? [...round.newKeys, key] : round.newKeys,
    returnedKeys: automaticReturn ? [...round.returnedKeys, key] : round.returnedKeys,
  };
}

export function applyReview(state: ReviewState, submission: ReviewSubmission): ReviewResult {
  const { eventId, case: item, clock, roundId, position } = submission;
  if (Object.hasOwn(state.events, eventId)) return { status: "duplicate", state, decision: state.events[eventId] };
  const open = activeReviewRound(state);
  const round = roundId === undefined ? null : open;
  if (!item.available || !eventId || ((roundId !== undefined || position !== undefined) &&
      (round?.status !== "open" || round.id !== roundId || (round.lesson && item.topic !== round.lesson) ||
      !round.active || round.active.position !== position ||
      !sameCase(round.active.choice.case, item)))) return { status: "stale", state, decision: null };

  const key = historyKey(item);
  const prior = state.skills[key];
  if (round && !prior && round.newKeys.length >= reviewPolicy.newSkills) return { status: "stale", state, decision: null };
  if (item.recallTerm && !round && !submission.recallStarted && isRecent(state, item.recallTerm, item.locale, clock)) {
    return { status: "guided", state, decision: null };
  }

  const evidence = caseEvidence(state, item);
  const assistance = caseAssistance(state, item, submission.comparisonId);
  const exposed = !!submission.exposed || assistance.exposed;
  const helped = !!submission.helped || assistance.helped || (submission.outcome === "assisted" && !exposed);
  const fresh = assistance.fresh && !helped && !exposed;
  const outcome = submission.outcome === "miss" ? "miss" : helped || exposed ? "assisted" :
    evidence.missed ? "correction" : submission.outcome;
  const eligibility = skillEligibility(prior, key, clock.day, open);
  const skill: ReviewSkill = {
    independent: prior?.independent ?? 0, attempts: (prior?.attempts ?? 0) + 1,
    due: prior?.due ?? null, dueReason: prior?.dueReason ?? null, retry: prior?.retry ?? null,
    lastEventId: eventId, lastOutcome: outcome,
  };
  let change: ReviewDecision["change"] = "held";
  if (outcome === "miss") {
    change = "miss";
    skill.independent = 0;
    skill.due = skill.dueReason = null;
    skill.retry = { day: prior?.retry?.day ?? clock.day, roundId: open?.id ?? null, eventId, gap: [], outsideRound: !round,
      locale: item.scope === "language" ? item.locale : undefined };
  } else if (outcome === "assisted") {
    change = "assisted";
    skill.independent = 0;
    skill.due = addDays(clock.day, reviewPolicy.assistedDays);
    skill.dueReason = "assisted";
    skill.retry = null;
  } else if (outcome === "independent" && fresh && eligibility !== "early" && eligibility !== "gap") {
    change = "independent";
    skill.independent += 1;
    const interval = reviewPolicy.intervals[Math.min(skill.independent, reviewPolicy.intervals.length) - 1];
    skill.due = addDays(clock.day, interval);
    skill.dueReason = "independent";
    skill.retry = null;
  }

  const order = state.order + 1;
  const decision: ReviewDecision = {
    submission, outcome, change, skill,
    context: { order, skillOrder: skill.attempts, policyVersion: submission.policyVersion ?? round?.policyVersion ?? reviewPolicy.version,
      fresh, eligibility, previousDue: prior?.due ?? null, previousMissId: prior?.retry?.eventId ?? null, helped, exposed },
  };
  const automaticReturn = !!round && round.active?.choice.kind === "retry" && prior?.retry?.roundId === round.id && eligibility === "retry";
  const comparison = evidence.comparison && originalComparison(evidence, item, submission.comparisonId)
    ? { ...evidence.comparison, finished: true } : evidence.comparison;
  const updated: ReviewState = {
    ...state, order, events: { ...state.events, [eventId]: decision },
    evidence: { ...state.evidence, [evidenceKey(item)]: {
      ...evidence, comparison, studied: evidence.studied || !!item.explored, helped, exposed: evidence.exposed || !!submission.exposed,
      assessed: true, missed: evidence.missed || outcome === "miss",
      revision: item.revision, checkId: item.checkId, instant: clock.instant,
    } },
    cues: nextCues(state, key, submission), skills: nextSkills(state, key, skill, submission, round),
    round: round ? nextRound(round, key, eventId, !prior, automaticReturn) : state.round,
  };
  return { status: "committed", state: updated, decision };
}
