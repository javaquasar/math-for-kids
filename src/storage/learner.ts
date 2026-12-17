import { restoreWorkedResults } from "../learning/worked-history";
import { reconcileReview } from "../learning/progress";
import Dexie, { type Table } from "dexie";
import type { Attempt } from "../learning/practice";
import type { Attempt as ChoiceAttempt } from "../learning/c04";
import type { ProblemAttempt, problemResponse } from "../learning/problems";
import { applyReview, emptyReview, reviewPolicy, type ReviewState, type ReviewCase, studyClock } from "../learning/review";
import type { Locale } from "../content/publication";

type Place = { path: string; origin?: string; focus?: string; top?: number; paused?: boolean };
export type Profile = {
  id: "profile";
  revision: number;
  review: ReviewState;
  slices: Record<string, unknown>;
  places: Partial<Record<Locale, Place>>;
  last?: string;
};
export type Submission = {
  eventId: string;
  position: string;
  attempt: Attempt | ChoiceAttempt | ProblemAttempt;
  clock: ReturnType<typeof studyClock>;
  input: Parameters<typeof applyReview>[1];
  response: unknown;
  slice: string;
  result: unknown;
};
export type Change = (profile: Profile) => Profile;
type Receipt = Omit<Submission, "slice" | "result" | "response"> & {
  decision: NonNullable<ReturnType<typeof applyReview>["decision"]>;
};
export function blankProfile(): Profile {
  return { id: "profile", revision: 0, review: emptyReview(), slices: {}, places: {} };
}

function validate(profile: Profile) {
  const object = (value: unknown) => !!value && typeof value === "object" && !Array.isArray(value);
  const review = profile.review;
  const round = review?.round;
  if (profile.id !== "profile" || !Number.isSafeInteger(profile.revision) || !review ||
      ![review.skills, review.events, review.cues, review.cueEvents, review.evidence,
        profile.slices, profile.places].every(object) ||
      (round !== null && (!round?.id || !Number.isSafeInteger(round.used) ||
        ![round.newKeys, round.skippedKeys, round.returnedKeys].every(Array.isArray) ||
        (round.active && !round.active.choice?.case?.equivalenceId))) ||
      Object.values(review.events).some(event => !event?.submission?.eventId || !event.submission.case?.skillId ||
        !event.submission.clock?.day || !event.skill || !Number.isSafeInteger(event.context?.order)) ||
      Object.values(review.cues).some(cue => !Array.isArray(cue.gap))) throw new Error("Unsupported learner record");
  const restored = reconcileReview(review);
  if (Object.keys(review.skills).some(key => !Object.hasOwn(restored.skills, key))) {
    throw new Error("Missing confirmed skill history");
  }
  return { ...profile, review: restoreWorkedResults(restored, profile.slices) };
}

export class LearnerStore extends Dexie {
  state!: Table<Profile, string>;
  attempts!: Table<Receipt, string>;
  pending!: Table<Submission, string>;
  constructor() {
    super("math-for-kids");
    // V1 is a migration fixture. W10 shipped only a localStorage preference.
    this.version(1).stores({ state: "id", attempts: "eventId", pending: "eventId" });
    this.version(2).stores({ pending: "eventId,&position" }).upgrade(async tx => {
      const records: Profile[] = await tx.table("state").toArray();
      records.forEach(validate);
      const pending: Submission[] = await tx.table("pending").toArray();
      if (pending.length > 1 || pending.some(item => !item.position || !item.attempt ||
        item.eventId !== item.attempt.eventId || item.input?.eventId !== item.eventId || !item.clock?.day ||
        !item.result || !item.input?.case?.equivalenceId || !records.length ||
        !applyReview(records[0].review, item.input).decision)) {
        throw new Error("Cannot recover the earlier submission");
      }
    });
  }

  async current() {
    return validate(await this.state.get("profile") ?? blankProfile());
  }

  load() {
    return this.transaction("r", this.state, this.pending, async () => ({
      profile: await this.current(), pending: await this.pending.toCollection().first(),
    }));
  }

  // Serialise all local drafts. Never let a delayed write replace another tab's result.
  save(snapshot: Profile, expected: number, event?: Submission) {
    return this.transaction("rw", this.state, this.pending, async () => {
      const latest = await this.current();
      const reserved = await this.pending.toCollection().first();
      if (latest.revision !== expected || reserved) return false;
      if (event) await this.pending.add(event);
      await this.state.put({ ...snapshot, revision: expected + 1 });
      return true;
    });
  }

  commit(eventId: string) {
    return this.transaction("rw", this.state, this.attempts, this.pending, async () => {
      const latest = await this.current();
      if (await this.attempts.get(eventId)) return latest;
      const event = await this.pending.get(eventId);
      if (!event) throw new Error("Missing staged submission");
      const { attempt, input, clock, position, slice, result } = event;
      const change = applyReview(latest.review, input);
      if (!change.decision) throw new Error("Incompatible response position");
      await this.attempts.add({ eventId, attempt, input, clock, position, decision: change.decision });
      const places = { ...latest.places };
      delete places[attempt.locale];
      const saved = { ...latest, places, review: change.state, revision: latest.revision + 1,
        last: eventId, slices: { ...latest.slices, [slice]: result } };
      await this.state.put(saved);
      await this.pending.delete(eventId);
      return saved;
    });
  }
}

export function setPlace(profile: Profile, locale: Locale, place?: Place): Profile {
  return { ...profile, places: { ...profile.places, [locale]: place } };
}

export function submission(profile: Profile, slice: string, result: unknown, attempt: Submission["attempt"],
  item: ReviewCase, response: unknown, recallStarted: boolean, clock = studyClock()): Submission {
  const { eventId, outcome, exposed, helped } = attempt;
  const problem = "activityKind" in attempt;
  const round = profile.review.round;
  const active = round?.active;
  const guided = !problem && active && active.choice.case.cardId === item.cardId &&
    active.choice.case.equivalenceId === item.equivalenceId && active.choice.case.locale === item.locale;
  const seat = guided ? { roundId: round.id, position: active.position } : {};
  const declared = problem ? { method: attempt.method, declaredChoice: attempt.declaredChoice, comparisonId: attempt.comparisonId } : {};
  return {
    eventId, attempt, slice, response, result, clock,
    position: guided ? round.id + "/" + active.position : "practice/" + profile.revision,
    input: { eventId, case: item, outcome, clock, exposed, helped, recallStarted, policyVersion: reviewPolicy.version, ...seat, ...declared },
  };
}

export function problemSubmission(profile: Profile, slice: string, result: unknown, attempt: ProblemAttempt,
  item: ReviewCase, response: ReturnType<typeof problemResponse>, clock = studyClock()): Submission {
  return submission(profile, slice, result, attempt, item, response, false, clock);
}
