import { describe, expect, it } from "vitest";
import {
  applyReview, buildQueue, cancelReview, caseAssistance, emptyReview, finishRound, historyKey, isRecent, pauseRound, recordCue,
  recordExposure, repeatReview, reserveReview, resumeRound, reviewPolicy, reviewSkills, startRound, studyClock, switchReview,
  type ReviewCase, type ReviewChoice, type ReviewLocale, type ReviewOutcome, type ReviewState, type StudyClock,
} from "../../src/learning/review";

type CardId = keyof typeof reviewSkills;

function card(cardId: CardId, caseId = "A", locale: ReviewLocale = "uk", overrides: Partial<ReviewCase> = {}): ReviewCase {
  return {
    cardId, caseId, locale, revision: 1, checkId: `${cardId}-check`, skillId: reviewSkills[cardId],
    equivalenceId: `${cardId}-${caseId}`, scope: ["C01", "C06", "C08", "C11", "C15"].includes(cardId) ? "language" : "mathematics",
    topic: cardId <= "C06" ? "sharing" : cardId <= "C11" ? "arrays" : "digits", available: true,
    recallTerm: ["C06", "C11", "C15"].includes(cardId) ? cardId : undefined,
    suppliesTerms: cardId === "C01" ? ["C06"] : undefined,
    ...overrides,
  };
}

function day(value: string) {
  return studyClock(`2026-${value}T10:00:00Z`, "Europe/Malta");
}

function submit(state: ReviewState, item: ReviewCase, clock: StudyClock, eventId: string, outcome: ReviewOutcome = "independent") {
  return applyReview(state, { case: item, clock, eventId, outcome });
}

function queue(state: ReviewState, cases: ReviewCase[], date: string, locale: ReviewLocale = "uk", topic?: string) {
  return buildQueue(state, cases, { clock: day(date), locale, topic });
}

function choice(item: ReviewCase, kind: ReviewChoice["kind"] = "new"): ReviewChoice {
  return { case: item, key: historyKey(item), kind };
}

function commit(state: ReviewState, selected: ReviewChoice, clock: StudyClock, eventId: string, outcome: ReviewOutcome = "independent") {
  const reserved = reserveReview(state, selected);
  const round = reserved.round;
  if (!round?.active) throw new Error("Review position was not reserved");
  return applyReview(reserved, { eventId, case: round.active.choice.case, clock, outcome, roundId: round.id, position: round.active.position });
}

function skill(state: ReviewState, item: ReviewCase) {
  return state.skills[historyKey(item)];
}

describe("QA10 review decisions", () => {
  it("reproduces the dated learner journey with locale-specific and shared histories", () => {
    const recognition = card("C01");
    const explaining = card("C04");
    const sharing = card("C05");
    const word = card("C06");
    const may1 = day("05-01");
    let state = recordCue(emptyReview(), { term: "C06", locale: "uk", clock: may1, eventId: "recognition shown" });
    state = submit(state, recognition, may1, "recognize").state;
    state = submit(state, explaining, may1, "explain with help", "assisted").state;
    state = submit(state, sharing, may1, "share").state;
    const early = submit(state, card("C05", "B"), may1, "early practice");
    expect(early.decision).toMatchObject({ change: "held", skill: { independent: 1, due: "2026-05-04" }, context: { eligibility: "early", fresh: true } });
    state = submit(early.state, word, may1, "recall miss", "miss").state;
    expect(skill(state, recognition)).toMatchObject({ independent: 1, due: "2026-05-04" });
    expect(skill(state, explaining)).toMatchObject({ independent: 0, due: "2026-05-02" });
    expect(skill(state, word).retry?.day).toBe("2026-05-01");

    const candidates = [card("C04", "B"), card("C01", "B"), card("C05", "C"), card("C06", "B")];
    state = startRound(state, "may-2");
    let due = queue(state, candidates, "05-02");
    expect(due.choices.map(item => item.case.cardId)).toEqual(["C06", "C04"]);
    state = commit(state, due.choices[0], day("05-02"), "fresh recall").state;
    due = queue(state, candidates, "05-02");
    state = commit(state, due.choices[0], day("05-02"), "fresh explanation").state;
    state = finishRound(state);
    expect(skill(state, word)).toMatchObject({ independent: 1, due: "2026-05-05", retry: null });
    expect(skill(state, explaining)).toMatchObject({ independent: 1, due: "2026-05-05" });
    expect(queue(state, candidates, "05-04").choices.map(item => item.case.cardId)).toEqual(["C05", "C01"]);
    state = submit(state, card("C05", "C", "en"), day("05-04"), "direct sharing review").state;
    expect(skill(state, sharing)).toMatchObject({ independent: 2, due: "2026-05-11" });
    const next = [...candidates, card("C04", "C"), card("C06", "C")];
    expect(queue(state, next, "05-05").choices.map(item => item.case.cardId)).toEqual(["C01", "C04", "C06"]);
    for (const locale of ["en", "ru"] as const) {
      expect(queue(state, next.map(item => ({ ...item, locale })), "05-05", locale).choices.map(item => item.case.cardId)).toEqual(["C04"]);
      expect(skill(state, card("C06", "A", locale))).toBeUndefined();
    }
  });

  it("advances once per due review, uses the late answer date, and holds the 30-day plateau", () => {
    const timeline = [
      ["05-01", "2026-05-04"], ["05-06", "2026-05-13"], ["05-13", "2026-05-27"],
      ["05-27", "2026-06-26"], ["06-26", "2026-07-26"],
    ];
    let state = emptyReview();
    for (const [index, [when, due]] of timeline.entries()) {
      const item = card("C04", String(index));
      state = submit(state, item, day(when), `attempt-${index}`).state;
      expect(skill(state, item)).toMatchObject({ independent: index + 1, due });
    }
    const earlyMiss = submit(state, card("C04", "early miss"), day("06-27"), "early miss", "miss");
    expect(earlyMiss.decision).toMatchObject({ change: "miss", skill: { independent: 0, due: null, retry: { day: "2026-06-27" } }, context: { previousDue: "2026-07-26" } });
  });

  it("respects calendar midnight, daylight changes, travel, and the original submission clock", () => {
    const before = studyClock("2026-05-01T21:59:00Z", "Europe/Malta");
    const after = studyClock("2026-05-01T22:01:00Z", "Europe/Malta");
    expect(before.day).toBe("2026-05-01");
    expect(after.day).toBe("2026-05-02");
    const pending = { case: card("C04"), clock: before, outcome: "assisted" as const, eventId: "pending-at-midnight" };
    const saved = applyReview(emptyReview(), pending);
    expect(saved.decision).toMatchObject({ submission: { clock: before }, context: { policyVersion: reviewPolicy.version }, skill: { due: "2026-05-02" } });
    expect(applyReview(saved.state, { ...pending, clock: after }).decision).toEqual(saved.decision);
    expect(submit(saved.state, card("C05"), after, "after midnight", "assisted").decision?.skill.due).toBe("2026-05-03");

    const spring = studyClock("2026-03-28T22:59:00Z", "Europe/Malta");
    const fallFirst = studyClock("2026-10-25T00:30:00Z", "Europe/Malta");
    const fallSecond = studyClock("2026-10-25T01:30:00Z", "Europe/Malta");
    expect(spring.day).toBe("2026-03-28");
    expect(fallFirst.day).toBe(fallSecond.day);
    expect(submit(emptyReview(), card("C04"), spring, "spring", "assisted").decision?.skill.due).toBe("2026-03-29");
    const otherZone = studyClock("2026-05-01T21:59:00Z", "Asia/Tokyo");
    const input = { clock: otherZone, locale: "uk" as const };
    expect(buildQueue(saved.state, [card("C04", "B")], input).choices[0]?.kind).toBe("due");
    expect(skill(saved.state, card("C04")).due).toBe("2026-05-02");
  });

  it("shares the strictest case exposure across equivalent revisions and restores exhausted supply", () => {
    const initial = submit(emptyReview(), card("C10"), day("05-01"), "initial").state;
    const same = card("C10", "localized-B", "en", { revision: 2, equivalenceId: "C10-B" });
    const exposed = recordExposure(initial, { case: card("C10", "B"), clock: day("05-03"), helped: true, exposed: true, studied: true });
    const waiting = queue(exposed, [same], "05-04", "en");
    expect(waiting.choices).toEqual([]);
    expect(waiting.held[0]?.reason).toBe("exhausted");
    expect(queue(exposed, [{ ...same, available: false }], "05-04", "en").held[0]?.reason).toBe("unavailable");
    expect(queue(exposed, [], "05-04", "ru").held[0]?.reason).toBe("unavailable");
    const restored = queue(exposed, [same, card("C10", "C", "en")], "05-04", "en");
    expect(restored.choices[0]).toMatchObject({ date: "2026-05-04", case: { caseId: "C" } });
    expect(submit(exposed, same, day("05-04"), "shared help").decision).toMatchObject({
      change: "assisted", skill: { independent: 0, due: "2026-05-05" }, context: { fresh: false, helped: true, exposed: true },
    });
    const studied = recordExposure(emptyReview(), { case: card("C05"), clock: day("05-01"), studied: true });
    const held = submit(studied, card("C05"), day("05-01"), "replay");
    expect(held.decision).toMatchObject({ change: "held", skill: { independent: 0, due: null } });
    expect(submit(held.state, card("C05", "B"), day("05-01"), "first fresh").decision?.change).toBe("independent");
  });

  it("keeps an explored edition usable while excluding it from fresh review", () => {
    const item = card("C05", "B", "uk", { explored: true });
    const initial = submit(emptyReview(), card("C05"), day("05-01"), "initial").state;
    expect(queue(initial, [item], "05-04").held[0]?.reason).toBe("exhausted");
    const result = submit(initial, item, day("05-04"), "direct replay");
    expect(result.decision).toMatchObject({ change: "held", context: { eligibility: "due", fresh: false }, skill: { due: "2026-05-04" } });
    const active = reserveReview(startRound(initial, "in progress"), choice({ ...item, explored: false }, "due"));
    expect(queue(active, [item], "05-04").active?.position).toBe(1);
  });
});

describe("QA12 C10 and P03 case evidence", () => {
  const c10 = card("C10", "A", "uk");
  const p03: ReviewCase = { ...c10, activityKind: "problem", cardId: "P03", checkId: "P03-check", locale: "en" };
  const clock = day("05-01");

  it.each([[c10, p03], [p03, c10]])("shares a hint or reveal in either direction without scoring a visit", (original, equivalent) => {
    for (const flags of [{ helped: true, exposed: false }, { helped: false, exposed: true }]) {
      const state = recordExposure(emptyReview(), { case: original, clock, ...flags });
      expect(state.events).toEqual({});
      expect(state.skills).toEqual({});
      expect(caseAssistance(state, equivalent)).toEqual({ ...flags, fresh: false });
      expect(caseAssistance(state, { ...equivalent, caseId: "B", equivalenceId: "C10-B" }).fresh).toBe(true);
      expect(caseAssistance(state, card("C09", "A", "en", { equivalenceId: "C10-A" })).fresh).toBe(true);
      const translated = submit(state, equivalent, clock, "after sharing assistance");
      expect(translated.decision).toMatchObject({
        outcome: "assisted", change: "assisted", context: { ...flags, fresh: false },
        skill: { attempts: 1, independent: 0, due: "2026-05-02" },
      });
    }
  });

  it.each([[c10, p03], [p03, c10]])("keeps the first result independent after its explanation is shown", (original, equivalent) => {
    const first = submit(emptyReview(), original, clock, "independent check");
    const shown = recordExposure(first.state, { case: original, clock, exposed: true });
    const reloaded = JSON.parse(JSON.stringify(shown)) as ReviewState;
    expect(reloaded.skills).toEqual(first.state.skills);
    expect(reloaded.events["independent check"]).toMatchObject({
      outcome: "independent", context: { exposed: false, helped: false }, skill: { independent: 1, due: "2026-05-04" },
    });
    const later = submit(reloaded, equivalent, clock, "after seeing worked answer", "assisted");
    expect(later.decision).toMatchObject({
      outcome: "assisted", context: { exposed: true, helped: false }, skill: { attempts: 2, due: "2026-05-02" },
    });
    expect(caseAssistance(later.state, card("C10", "B", "ru")).fresh).toBe(true);
  });
});

describe("QA10 queue and round limits", () => {
  it("orders eight due skills and preserves the two left after six answers", () => {
    const ids: CardId[] = ["C04", "C12", "C03", "C05", "C06", "C08", "C10", "C13"];
    let state = emptyReview();
    for (const id of ids) {
      const date = id === "C03" ? "04-27" : "04-28";
      state = submit(state, card(id), day(date), id).state;
    }
    const candidates = [...ids.map(id => card(id, "B")), card("C01"), card("C11")];
    state = startRound(state, "six oldest");
    const delivered: string[] = [];
    for (let slot = 1; slot <= reviewPolicy.roundSize; slot++) {
      const next = queue(state, candidates, "05-01");
      expect(next.remaining).toBe(reviewPolicy.roundSize + 1 - slot);
      expect(next.choices.every(item => item.kind === "due")).toBe(true);
      const selected = next.choices[0];
      delivered.push(selected.case.cardId);
      state = commit(state, selected, day("05-01"), `review-${slot}`).state;
    }
    expect(delivered).toEqual(["C03", "C12", "C04", "C05", "C08", "C10"]);
    expect(state.round).toMatchObject({ status: "closed", used: 6, newKeys: [] });
    expect(queue(state, candidates, "05-01").choices.map(item => item.case.cardId)).toEqual(["C13", "C06"]);
  });

  it("orders equal-date retries before reviews, collapses duplicate routes, and uses authored case order", () => {
    let state = submit(emptyReview(), card("C04"), day("04-28"), "regular").state;
    state = submit(state, card("C06"), day("05-01"), "missed", "miss").state;
    const ordered = card("C04", "Z", "uk", { order: 0 });
    const next = queue(state, [card("C04", "B", "uk", { order: 1 }), ordered, ordered, card("C06", "B")], "05-01");
    expect(next.choices.map(item => [item.kind, item.case.caseId])).toEqual([["retry", "B"], ["due", "Z"]]);
  });

  it("allows at most two new skills in the selected topic and a voluntary early finish", () => {
    const candidates = [card("C01"), card("C02"), card("C03"), card("C10"), card("C12")];
    let state = startRound(emptyReview(), "new round");
    expect(queue(state, candidates, "05-01", "uk", "arrays").choices.map(item => item.case.cardId)).toEqual(["C10"]);
    const sharing = queue(state, candidates, "05-01", "uk", "sharing");
    const first = commit(state, sharing.choices[0], day("05-01"), "first new").state;
    expect(finishRound(first).round).toMatchObject({ status: "closed", used: 1 });
    expect(Object.keys(first.events)).toHaveLength(1);
    state = commit(first, sharing.choices[1], day("05-01"), "second new").state;
    expect(queue(state, candidates, "05-01", "uk", "sharing").choices).toEqual([]);
    expect(reserveReview(state, sharing.choices[2])).toBe(state);
  });

  it("preserves a paused gap, counts distinct guided skills, and carries a second automatic miss", () => {
    const c04 = card("C04", "B");
    const c12 = card("C12", "B");
    const term = card("C06");
    const freshTerm = card("C06", "B");
    const may1 = day("05-01");
    let state = submit(emptyReview(), card("C04"), day("04-28"), "due-c04").state;
    state = submit(state, card("C12"), day("04-28"), "due-c12").state;
    state = startRound(state, "retry round");
    const initialMiss = commit(state, choice(term), may1, "first miss", "miss");
    state = commit(initialMiss.state, choice(c04, "due"), may1, "other skill").state;
    state = JSON.parse(JSON.stringify(pauseRound(state))) as ReviewState;
    expect(skill(state, term).retry?.gap).toEqual([historyKey(c04)]);
    expect(state.round).toMatchObject({ status: "paused", used: 2 });
    const duplicate = applyReview(state, initialMiss.decision!.submission);
    expect(duplicate.status).toBe("duplicate");
    expect(duplicate.state).toBe(state);
    state = resumeRound(state);
    state = repeatReview(state);
    const repeat = state.round!.active!;
    state = applyReview(state, { eventId: "repeat other skill", case: c04, clock: may1, outcome: "independent", roundId: "retry round", position: repeat.position }).state;
    expect(queue(state, [freshTerm], "05-01").held[0]?.reason).toBe("gap");
    state = commit(state, choice(c12, "due"), may1, "different other skill").state;
    const next = queue(state, [freshTerm], "05-01").choices[0];
    expect(next.kind).toBe("retry");
    state = commit(state, next, may1, "second miss", "miss").state;
    expect(state.round).toMatchObject({ used: 5, returnedKeys: [historyKey(term)] });
    expect(skill(state, term).retry).toMatchObject({ day: "2026-05-01", gap: [], eventId: "second miss" });
    expect(queue(state, [card("C06", "C")], "05-01").held[0]?.reason).toBe("returned");
    const restarted = startRound(finishRound(state), "explicit next round");
    expect(queue(restarted, [card("C06", "C")], "05-01").choices[0]?.kind).toBe("retry");
  });

  it("records corrections without clearing a waiting retry, even after reloading", () => {
    const item = card("C06");
    const may1 = day("05-01");
    let state = startRound(emptyReview(), "correction");
    state = commit(state, choice(item), may1, "wrong", "miss").state;
    state = repeatReview(JSON.parse(JSON.stringify(state)) as ReviewState);
    const corrected = applyReview(state, { eventId: "corrected", case: item, clock: may1, outcome: "independent", roundId: "correction", position: state.round!.active!.position });
    expect(corrected.decision).toMatchObject({ outcome: "correction", change: "held", skill: { independent: 0, due: null, retry: { eventId: "wrong", gap: [] } } });
    expect(corrected.state.round?.used).toBe(2);
    const assisted = applyReview(repeatReview(corrected.state), { eventId: "helped correction", case: item, clock: may1, outcome: "independent", helped: true, roundId: "correction", position: corrected.state.round!.nextPosition });
    expect(assisted.decision).toMatchObject({ outcome: "assisted", change: "assisted", skill: { independent: 0, due: "2026-05-02", retry: null } });
  });

  it("carries a miss on answer six and restores the original date when another case arrives", () => {
    const ids: CardId[] = ["C02", "C03", "C04", "C05", "C07", "C09"];
    let state = emptyReview();
    for (const id of ids) state = submit(state, card(id), day("04-28"), id).state;
    state = startRound(state, "last slot");
    const cases = ids.map(id => card(id, "B"));
    for (const [index, item] of cases.entries()) {
      state = commit(state, choice(item, "due"), day("05-01"), `done-${index}`, index === 5 ? "miss" : "independent").state;
    }
    expect(state.round).toMatchObject({ status: "closed", used: 6 });
    expect(queue(state, cases, "05-01").held).toMatchObject([{ reason: "exhausted", case: { cardId: "C09" } }]);
    expect(queue(state, [...cases, card("C09", "C")], "05-01").choices[0]).toMatchObject({ kind: "retry", date: "2026-05-01" });
  });
});

describe("QA10 locale scope and recent cues", () => {
  it("guards the term across reload, rejects repeats and other languages in the cue gap, and expires next day", () => {
    const may1 = day("05-01");
    const term = card("C06");
    let state = recordCue(emptyReview(), { term: "C06", locale: "uk", clock: may1, eventId: "glossary-view" });
    expect(submit(state, term, may1, "blocked").status).toBe("guided");
    expect(queue(state, [term], "05-01").choices).toEqual([]);
    expect(isRecent(state, "C06", "en", may1)).toBe(false);
    state = submit(state, card("C04"), may1, "first skill").state;
    state = submit(state, card("C04", "B"), may1, "same skill again").state;
    state = submit(state, card("C05", "A", "en"), may1, "other locale").state;
    state = submit(state, card("C01"), may1, "supplied term").state;
    state = JSON.parse(JSON.stringify(state)) as ReviewState;
    expect(isRecent(state, "C06", "uk", may1)).toBe(true);
    expect(isRecent(state, "C06", "uk", day("05-02"))).toBe(false);
    expect(recordCue(state, { term: "C06", locale: "uk", clock: may1, eventId: "glossary-view" })).toBe(state);
    state = finishRound(startRound(state, "new round"));
    expect(isRecent(state, "C06", "uk", may1)).toBe(true);
    state = submit(state, card("C12"), may1, "second skill").state;
    expect(isRecent(state, "C06", "uk", may1)).toBe(false);
    state = recordCue(state, { term: "C06", locale: "uk", clock: may1, eventId: "new mention" });
    expect(isRecent(state, "C06", "uk", may1)).toBe(true);
  });

  it("separates the locale retry gap from the cue guard and from other rounds", () => {
    const may1 = day("05-01");
    const target = card("C06");
    const next = card("C06", "B");
    let state = startRound(emptyReview(), "uk review");
    state = commit(state, choice(target), may1, "uk miss", "miss").state;
    state = recordCue(state, { term: "C06", locale: "uk", clock: may1, eventId: "answer revealed" });
    state = submit(state, card("C05"), may1, "direct exercise").state;
    state = commit(state, choice(card("C05", "B", "en")), may1, "en round step").state;
    state = commit(state, choice(card("C12")), may1, "uk round step").state;
    expect(isRecent(state, "C06", "uk", may1)).toBe(false);
    expect(skill(state, target).retry?.gap).toEqual([reviewSkills.C12]);
    expect(queue(state, [next], "05-01").held[0]?.reason).toBe("gap");
    state = recordCue(state, { term: "C06", locale: "uk", clock: may1, eventId: "another mention" });
    expect(queue(startRound(finishRound(state), "new round"), [next], "05-01").held[0]?.reason).toBe("cue");
    expect(queue(startRound(finishRound(state), "next day"), [next], "05-02").choices[0]?.kind).toBe("retry");
    expect(queue(state, [card("C06", "A", "ru")], "05-01", "ru").held).toEqual([]);
  });

  it("lets an already started recall finish and retains help separately from the cue guard", () => {
    const may1 = day("05-01");
    for (const id of ["C06", "C11", "C15"] as const) {
      const item = card(id);
      let state = reserveReview(startRound(emptyReview(), id), choice(item));
      state = recordCue(state, { term: id, locale: "uk", clock: may1, eventId: `${id}-cue` });
      state = recordExposure(state, { case: item, clock: may1, exposed: true });
      const result = applyReview(state, { case: item, clock: may1, outcome: "independent", eventId: id, roundId: id, position: state.round!.active!.position });
      expect(result.decision).toMatchObject({ outcome: "assisted", change: "assisted", skill: { due: "2026-05-02" } });
      expect(result.state.round?.used).toBe(1);
      const afterOneOtherSkill = submit(result.state, card("C04"), may1, "another skill").state;
      expect(isRecent(afterOneOtherSkill, id, "uk", may1)).toBe(true);
    }
  });

  it("keeps drafts in place across dates and invalidates a stale position on language switch or skip", () => {
    const item = card("C04");
    const local = card("C04", "A", "en");
    const roundId = "switching";
    const may1 = day("05-01");
    let state = reserveReview(startRound(emptyReview(), roundId), choice(item));
    state = recordExposure(state, { case: item, clock: may1, helped: true });
    expect(queue(state, [item], "05-02").active?.position).toBe(1);
    state = switchReview(state, "en", [item, local], may1);
    expect(state.round).toMatchObject({ id: roundId, used: 0, active: { position: 2, choice: { case: { locale: "en" } } } });
    const stale = applyReview(state, { eventId: "stale", case: item, clock: may1, outcome: "miss", roundId, position: 1 });
    expect(stale.status).toBe("stale");
    expect(stale.state).toBe(state);
    state = applyReview(state, { eventId: "english", case: local, clock: may1, outcome: "independent", roundId, position: 2 }).state;
    expect(skill(state, item)).toMatchObject({ independent: 0, due: "2026-05-02" });
    state = repeatReview(state, "uk", [item, local], may1);
    expect(state.round?.active?.choice.case.locale).toBe("uk");
    state = cancelReview(state, true);
    expect(applyReview(state, { eventId: "late-skip", case: item, clock: may1, outcome: "independent", roundId, position: 3 }).status).toBe("stale");
    expect(state.round).toMatchObject({ used: 1, active: null });
  });

  it("does not introduce a third new history when switching an active vocabulary card", () => {
    const may1 = day("05-01");
    let state = submit(emptyReview(), card("C06"), day("04-28"), "established term").state;
    state = startRound(state, "switch after new skills");
    state = commit(state, choice(card("C04")), may1, "new math").state;
    state = commit(state, choice(card("C08")), may1, "new term").state;
    state = reserveReview(state, choice(card("C06", "B"), "due"));
    state = switchReview(state, "en", [card("C06", "B", "en")], may1);
    expect(state.round).toMatchObject({ used: 2, active: null, newKeys: [reviewSkills.C04, `${reviewSkills.C08}/uk`] });
  });

  it("invalidates an incompatible saved revision and keeps skipped choices out of the round", () => {
    const first = card("C04");
    const revised = { ...first, revision: 2 };
    let state = reserveReview(startRound(emptyReview(), "revision"), choice(first));
    expect(switchReview(state, "uk", [first], day("05-01"))).toBe(state);
    state = switchReview(state, "uk", [revised], day("05-01"));
    expect(state.round).toMatchObject({ active: null, used: 0 });
    state = reserveReview(state, choice(revised));
    expect(state.round?.active?.position).toBe(2);
    state = cancelReview(state, true);
    expect(reserveReview(state, choice(revised))).toBe(state);
    expect(queue(state, [revised], "05-01").choices).toEqual([]);
    const closed = finishRound(state);
    expect(reserveReview(closed, choice(card("C05")))).toBe(closed);
    expect(queue(closed, [revised], "05-01").choices[0]?.case).toEqual(revised);
  });

  it("does not count a delayed pre-cue response or replace a more recent presentation", () => {
    const cueClock = studyClock("2026-05-01T22:15:00Z", "Europe/Malta");
    const earlier = studyClock("2026-05-01T21:59:00Z", "Europe/Malta");
    let state = recordCue(emptyReview(), { term: "C06", locale: "uk", clock: cueClock, eventId: "current" });
    state = recordCue(state, { term: "C06", locale: "uk", clock: earlier, eventId: "older" });
    state = submit(state, card("C04"), earlier, "delayed answer").state;
    state = submit(state, card("C05"), cueClock, "answer after cue").state;
    expect(isRecent(state, "C06", "uk", cueClock)).toBe(true);
    state = submit(state, card("C12"), cueClock, "second answer after cue").state;
    expect(isRecent(state, "C06", "uk", cueClock)).toBe(false);
  });
});

it("accepts only the same C07 decision across the wording upgrade in an active round", () => {
  const old = card("C07", "D");
  const latest = { ...old, revision: 2 };
  const state = reserveReview(startRound(emptyReview(), "W14"), choice(old));
  const active = queue(state, [latest], "12-17").active;
  expect(active).toEqual(state.round?.active);
  const event = { clock: day("12-17"), roundId: "W14", position: active!.position, eventId: "decision", outcome: "independent" } as const;
  for (const wrong of [{ revision: 3 }, { caseId: "C" }, { checkId: "other" }, { equivalenceId: "C07-C" }, { locale: "en" }] as const) {
    expect(applyReview(state, { ...event, case: { ...latest, ...wrong } }).status).toBe("stale");
  }
  const result = applyReview(state, { ...event, case: latest });
  expect(result.decision?.submission.case.revision).toBe(2);
  expect(applyReview(result.state, { ...event, case: old }).status).toBe("duplicate");
  expect(applyReview(state, { ...event, case: old }).decision?.submission.case.revision).toBe(1);
});

describe("Lesson-scoped review rounds", () => {
  it("keeps all guided choices in the lesson until a deliberate end", () => {
    let state = submit(emptyReview(), card("C12"), day("04-30"), "digits earlier").state;
    state = submit(state, card("C05"), day("05-01"), "sharing earlier").state;
    const digits = card("C12", "B");
    const sharing = card("C05", "B");
    const cases = [digits, sharing, card("C04"), card("C14")];
    const options = { clock: day("05-04"), locale: "uk" as const };
    expect(buildQueue(state, cases, { ...options, lesson: "sharing" }).choices.map(c => c.case.cardId)).toEqual(["C05"]);
    state = startRound(state, "sharing", "sharing");
    // A later click or stale page cannot change an existing round's lesson.
    expect(startRound(state, "different", "digits")).toBe(state);
    expect(buildQueue(state, cases, { ...options, lesson: "digits" }).choices.map(c => c.case.cardId)).toEqual(["C05"]);
    expect(buildQueue(state, cases, { ...options, allLessons: true }).choices.map(c => c.case.cardId)).toEqual(["C12", "C05"]);
    for (const kind of ["due", "new", "retry", "repeat"] as const) {
      expect(reserveReview(state, choice(digits, kind))).toBe(state);
    }
    state = commit(state, choice(sharing, "due"), options.clock, "sharing finished").state;
    expect(buildQueue(state, cases, options).choices.map(c => [c.kind, c.case.cardId])).toEqual([["new", "C04"]]);
    expect(buildQueue(finishRound(state), cases, options).choices.map(c => c.case.cardId)).toEqual(["C12"]);
    const general = startRound(finishRound(state), "general");
    expect(buildQueue(general, cases, options).choices[0]?.case.cardId).toBe("C12");
  });

  it("preserves a paused position, a miss gap and the budget through reload and separate practice", () => {
    const clock = day("05-01");
    const first = card("C04");
    const other = card("C05");
    const term = card("C06");
    let state = submit(emptyReview(), card("C05", "B"), day("04-28"), "familiar skill").state;
    state = startRound(state, "guided", "sharing");
    state = commit(state, choice(first), clock, "missed", "miss").state;
    state = commit(state, choice(other, "due"), clock, "first gap step").state;
    state = reserveReview(state, choice(term));
    const paused = JSON.parse(JSON.stringify(pauseRound(state))) as ReviewState;
    expect(paused.round).toMatchObject({ lesson: "sharing", used: 2, status: "paused",
      active: { choice: { case: { equivalenceId: term.equivalenceId, locale: term.locale } } } });
    const optional = submit(paused, card("C12"), clock, "optional digits");
    expect(optional.status).toBe("committed");
    expect(optional.state.round).toEqual(paused.round);
    expect(skill(optional.state, first).retry?.gap).toEqual([historyKey(other)]);
    const active = resumeRound(optional.state);
    const event = { case: { ...term, topic: "digits" }, clock, eventId: "outside", outcome: "independent" as const,
      roundId: "guided", position: active.round!.active!.position };
    expect(applyReview(active, event).status).toBe("stale");
    const saved = applyReview(active, { ...event, case: term, eventId: "second gap step" }).state;
    expect(saved.round).toMatchObject({ lesson: "sharing", used: 3 });
    expect(queue(saved, [card("C04", "B"), card("C12", "B")], "05-01").choices[0]).toMatchObject({ kind: "retry", case: { cardId: "C04" } });
  });
});

it("keeps a C11 recall seat across the wording changes only in the same edition", () => {
  const old = card("C11", "E");
  const latest = { ...old, revision: 3 };
  const state = reserveReview(startRound(emptyReview(), "clue"), choice(old));
  const active = queue(state, [latest], "12-17").active;
  expect(active).toEqual(state.round?.active);
  const event = { clock: day("12-17"), roundId: "clue", position: active!.position, eventId: "word", outcome: "independent" } as const;
  for (const wrong of [{ revision: 4 }, { caseId: "B" }, { checkId: "other" }, { equivalenceId: "C11-C" }, { locale: "ru" }]) {
    expect(applyReview(state, { ...event, case: { ...latest, ...wrong } as ReviewCase }).status).toBe("stale");
  }
  const saved = applyReview(state, { ...event, case: latest });
  expect(saved.decision?.submission.case.revision).toBe(3);
  expect(applyReview(saved.state, { ...event, case: old }).status).toBe("duplicate");
  expect(saved.state.skills["vocabulary.factor/uk"].attempts).toBe(1);
});
