import { activeReviewRound, buildQueue, caseAssistance, historyKey, isRecent, reviewPolicy, reviewSkills, type ReviewCase, type ReviewChoice, type ReviewDecision,
  type ReviewLocale, type ReviewQueue, type ReviewSkill, type ReviewState, type StudyClock } from "./review";

type HeldReason = ReviewQueue["held"][number]["reason"] | "skipped";
type EvidenceStatus = "untried" | "miss" | "assisted" | "correction" | "early" | "practice" | "independent";
type Availability = "ready" | "waiting" | "future" | "unavailable" | "practice";
export type ProgressRow = {
  cardId: string;
  topic: string;
  key: string;
  skillId: string;
  scope: ReviewCase["scope"];
  history: ReviewDecision[];
  latest?: ReviewDecision;
  ready?: ReviewChoice;
  early?: ReviewChoice;
  held?: HeldReason;
  due: string | null;
  retry: ReviewSkill["retry"];
  retired: boolean;
  status: EvidenceStatus;
  assessment?: "checked" | "self-check";
  availability: Availability;
};

const achievementVersion = 1;
export type ProgressAward = {
  kind: "own" | "word" | "return";
  cardId: string;
  topic: string;
  key: string;
  skillId: string;
  version: number;
  locale?: ReviewLocale;
  day: string;
  eventId: string;
};

const homeCards = new Map<string, string>(Object.entries(reviewSkills).map(([card, skill]) => [skill, card]));
const recallSkills = new Set<string>([reviewSkills.C06, reviewSkills.C11, reviewSkills.C15]);

function visible(item: ReviewCase, locale: ReviewLocale) {
  return item.scope === "mathematics" || item.locale === locale;
}

function compareEvents(a: ReviewDecision, b: ReviewDecision) {
  return a.context.order - b.context.order || a.submission.eventId.localeCompare(b.submission.eventId);
}

function committedEvents(state: ReviewState) {
  const sorted = Object.values(state.events).sort(compareEvents);
  const unique = new Map<string, ReviewDecision>();
  for (const event of sorted) {
    const { eventId } = event.submission;
    if (!unique.has(eventId)) unique.set(eventId, event);
  }
  return [...unique.values()];
}

type Histories = Map<string, ReviewDecision[]>;

function byHistory(events: ReviewDecision[]) {
  const histories: Histories = new Map();
  for (const event of events) {
    const key = historyKey(event.submission.case);
    const history = histories.get(key);
    if (history) history.push(event);
    else histories.set(key, [event]);
  }
  return histories;
}

function rebuildSkills(histories: Histories, events: ReviewDecision[]) {
  const skills: ReviewState["skills"] = {};
  const orders = new Map(events.map(event => [event.submission.eventId, event.context.order]));
  for (const [key, history] of histories) {
    const latest = history[history.length - 1].skill;
    const retry = latest.retry;
    if (!retry || !retry.roundId || retry.outsideRound) {
      skills[key] = latest;
      continue;
    }
    // Intervening responses update the retry gap without replacing the missed skill's decision.
    const gap = new Set<string>();
    const missOrder = orders.get(retry.eventId) ?? Number.POSITIVE_INFINITY;
    for (const event of events) {
      const { case: other, roundId } = event.submission;
      const otherKey = historyKey(other);
      if (event.context.order <= missOrder || roundId !== retry.roundId || otherKey === key) continue;
      if (retry.locale && other.locale !== retry.locale) continue;
      gap.add(otherKey);
      if (gap.size === reviewPolicy.retryGap) break;
    }
    skills[key] = { ...latest, retry: { ...retry, gap: [...gap] } };
  }
  return skills;
}

export function reconcileReview(state: ReviewState): ReviewState {
  const events = committedEvents(state);
  return {
    ...state,
    events: Object.fromEntries(events.map(event => [event.submission.eventId, event])),
    skills: rebuildSkills(byHistory(events), events),
    order: events.at(-1)?.context.order ?? 0,
  };
}

export function latestStatus(latest?: ReviewDecision): EvidenceStatus {
  if (!latest) return "untried";
  if (latest.outcome !== "independent" || latest.change === "independent") return latest.outcome;
  return latest.context.eligibility === "early" || latest.context.eligibility === "gap" ? "early" : "practice";
}

function availability(ready: ReviewChoice | undefined, held: HeldReason | undefined, due: string | null,
  waiting: boolean, local: boolean, day: string): Availability {
  if (ready) return "ready";
  if (!local || held === "unavailable" || held === "exhausted") return "unavailable";
  if (held || waiting) return "waiting";
  return due && due > day ? "future" : "practice";
}

function awardsFor(rows: ProgressRow[], events: ReviewDecision[]): ProgressAward[] {
  const firstAwards = new Map<string, ProgressAward>();
  const earlierSuccess = new Map<string, string>();
  const rowsByKey = new Map(rows.map(row => [row.key, row]));
  for (const event of events) {
    const { submission, context } = event;
    if (submission.method === "self-assessment" || event.outcome !== "independent" || event.change !== "independent" ||
        !context.fresh || context.helped || context.exposed || !["new", "due", "retry"].includes(context.eligibility)) continue;
    const { case: item, eventId, clock: { day } } = submission;
    const key = historyKey(item);
    const row = rowsByKey.get(key);
    if (!row) continue;
    const base = { cardId: row.cardId, topic: row.topic, skillId: row.skillId, key, day, eventId, version: achievementVersion };
    if (item.scope === "language") {
      if (recallSkills.has(item.skillId) && !firstAwards.has(`word/${key}`)) {
        firstAwards.set(`word/${key}`, { ...base, kind: "word", locale: item.locale });
      }
      continue;
    }
    if (!firstAwards.has(`own/${key}`)) firstAwards.set(`own/${key}`, { ...base, kind: "own" });
    const earlier = earlierSuccess.get(key);
    if (earlier && earlier < day && context.eligibility === "due" && context.previousDue && context.previousDue <= day &&
        !firstAwards.has(`return/${key}`)) {
      firstAwards.set(`return/${key}`, { ...base, kind: "return" });
    }
    if (!earlier || day < earlier) earlierSuccess.set(key, day);
  }
  return [...firstAwards.values()].reverse();
}

export function progressView(state: ReviewState, cases: readonly ReviewCase[], input: { locale: ReviewLocale; clock: StudyClock }) {
  const { locale, clock } = input;
  const review = reconcileReview(state);
  const events = Object.values(review.events).filter(event => visible(event.submission.case, locale)).sort(compareEvents);
  const histories = byHistory(events);
  const queue = buildQueue(review, cases, input);
  const round = activeReviewRound(review);
  const overall = round?.lesson ? buildQueue(review, cases, { ...input, allLessons: true }) : queue;
  const choices = new Map(overall.choices.filter(choice => choice.kind !== "new").map(choice => [choice.key, choice]));
  const held = new Map<string, HeldReason>(overall.held.map(item => [item.key, item.reason]));
  for (const key of round?.skippedKeys ?? []) held.set(key, "skipped");

  const roster = new Map<string, { item: ReviewCase; available: boolean }>();
  const localCases = new Map<string, ReviewCase[]>();
  for (const item of cases) {
    const key = historyKey({ ...item, locale });
    const prior = roster.get(key);
    const local = item.locale === locale;
    const canonical = item.cardId === homeCards.get(item.skillId);
    const chosen = !prior || (local && prior.item.locale !== locale) || (item.locale === prior.item.locale && canonical);
    roster.set(key, { item: chosen ? item : prior.item, available: !!prior?.available || (local && item.available) });
    if (local && item.available) {
      const offered = localCases.get(key);
      if (offered) offered.push(item);
      else localCases.set(key, [item]);
    }
  }
  const retired = new Set<string>();
  for (const [key, history] of histories) {
    if (roster.has(key)) continue;
    roster.set(key, { item: history[history.length - 1].submission.case, available: false });
    retired.add(key);
  }

  const rows: ProgressRow[] = [];
  for (const [key, { item, available }] of roster) {
    const history = [...histories.get(key) ?? []].reverse();
    const latest = history[0];
    const due = review.skills[key]?.due ?? null;
    const retry = review.skills[key]?.retry ?? null;
    const ready = choices.get(key);
    const reason = held.get(key);
    const waiting = !!retry || queue.active?.choice.key === key || (!!due && due <= clock.day);
    const next = availability(ready, reason, due, waiting, available, clock.day);
    const offered = next === "future" && !round?.active && queue.remaining > 0 && (!round?.lesson || item.topic === round.lesson) && localCases.get(key);
    const early = offered && offered.sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.caseId.localeCompare(b.caseId) ||
      a.cardId.localeCompare(b.cardId)).find(item => caseAssistance(review, item).fresh &&
      (!item.recallTerm || !isRecent(review, item.recallTerm, locale, clock)));
    rows.push({
      key, cardId: homeCards.get(item.skillId) ?? item.cardId, skillId: item.skillId, topic: item.topic, scope: item.scope,
      history, latest, ready, held: reason, due, retry, retired: retired.has(key), status: latestStatus(latest),
      early: early && due ? { key, kind: "due", case: early, date: due } : undefined,
      assessment: latest && (latest.submission.method === "self-assessment" ? "self-check" : "checked"),
      availability: next,
    });
  }
  rows.sort((a, b) => a.cardId.localeCompare(b.cardId) || a.key.localeCompare(b.key));
  return { rows, awards: awardsFor(rows, events), queue };
}
