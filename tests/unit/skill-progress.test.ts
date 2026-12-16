import { describe, expect, it } from "vitest";
import { progressView, reconcileReview } from "../../src/learning/progress";
import { applyReview, emptyReview, finishRound, historyKey, recordComparison, recordCue, recordExposure, reserveReview,
  reviewSkills, startRound, studyClock, type ReviewCase, type ReviewChoice, type ReviewLocale, type ReviewState,
  type ReviewSubmission } from "../../src/learning/review";

type CardId = keyof typeof reviewSkills;

function card(cardId: CardId, caseId = "A", locale: ReviewLocale = "en"): ReviewCase {
  return {
    cardId, caseId, locale, revision: 1, checkId: `${cardId}-check`, skillId: reviewSkills[cardId],
    equivalenceId: `${cardId}-${caseId}`, scope: ["C01", "C06", "C08", "C11", "C15"].includes(cardId) ? "language" : "mathematics",
    topic: cardId <= "C06" ? "sharing" : cardId <= "C11" ? "arrays" : "digits", available: true,
    recallTerm: ["C06", "C11", "C15"].includes(cardId) ? cardId : undefined,
    suppliesTerms: cardId === "C01" ? ["C06"] : undefined,
    order: "ABC".indexOf(caseId),
  };
}

const catalogue = Object.keys(reviewSkills).flatMap(id => ["A", "B", "C"].flatMap(caseId =>
  (["en", "uk", "ru"] as const).map(locale => card(id as CardId, caseId, locale))));

const p02: ReviewCase = {
  ...card("C04", "B"), cardId: "P02", activityKind: "problem", checkId: "P02-check", equivalenceId: "P02-B",
};

function at(date: string) {
  return studyClock(`2026-${date}T10:00:00Z`, "Europe/Malta");
}

function view(state: ReviewState, date: string, locale: ReviewLocale = "en", cases = catalogue) {
  return progressView(state, cases, { locale, clock: at(date) });
}

function submit(state: ReviewState, item: ReviewCase, date: string, eventId: string, next: Partial<ReviewSubmission> = {}) {
  const result = applyReview(state, { case: item, eventId, clock: at(date), outcome: "independent", ...next });
  if (result.status !== "committed") throw new Error("Expected a committed submission");
  return result.state;
}

function guided(state: ReviewState, choice: ReviewChoice, date: string, eventId: string, outcome?: ReviewSubmission["outcome"]) {
  const reserved = reserveReview(state, choice);
  const round = reserved.round;
  if (!round?.active) throw new Error("Expected a reserved position");
  return submit(reserved, choice.case, date, eventId, { outcome: outcome ?? "independent", roundId: round.id, position: round.active.position });
}

function selected(item: ReviewCase, kind: ReviewChoice["kind"] = "due"): ReviewChoice {
  return { case: item, kind, key: historyKey(item) };
}

describe("QA13 A skill histories", () => {
  it("reproduces the full dated progress walkthrough and distinguishes the P02 self-check", () => {
    let state = recordCue(emptyReview(), { term: "C06", locale: "en", clock: at("05-01"), eventId: "recognition shown" });
    state = submit(state, card("C01"), "05-01", "recognized");
    state = submit(state, card("C04"), "05-01", "used clue", { outcome: "assisted", helped: true });
    state = submit(state, card("C05"), "05-01", "found quantity");
    state = guided(startRound(state, "first day"), selected(card("C06"), "new"), "05-01", "forgot word", "miss");
    expect(view(state, "05-01").rows.find(row => row.cardId === "C06")).toMatchObject({ status: "miss", held: "gap", availability: "waiting" });
    state = finishRound(state);
    const first = view(state, "05-01");
    expect(first.rows).toHaveLength(15);
    expect(first.rows.filter(row => row.due).map(row => [row.cardId, row.due])).toEqual([
      ["C01", "2026-05-04"], ["C04", "2026-05-02"], ["C05", "2026-05-04"],
    ]);
    expect(first.awards).toMatchObject([{ kind: "own", cardId: "C05", day: "2026-05-01", eventId: "found quantity" }]);

    state = startRound(state, "second day");
    const returning = view(state, "05-02");
    expect(returning.queue.choices.map(item => item.case.cardId)).toEqual(["C06", "C04"]);
    expect(returning.rows.filter(row => row.ready).map(row => row.cardId)).toEqual(["C04", "C06"]);
    expect(returning.rows.filter(row => ["C02", "C03"].includes(row.cardId)).map(row => row.status)).toEqual(["untried", "untried"]);
    state = guided(state, returning.queue.choices[0], "05-02", "fresh recall");
    const afterWord = view(state, "05-02");
    expect(afterWord.queue.choices.map(item => item.case.cardId)).toEqual(["C04"]);
    expect(afterWord.rows.find(row => row.cardId === "C06")).toMatchObject({ status: "independent", due: "2026-05-05", assessment: "checked" });
    expect(afterWord.rows.find(row => row.cardId === "C01")?.due).toBe("2026-05-04");
    expect(afterWord.rows.find(row => row.cardId === "C05")?.due).toBe("2026-05-04");

    state = recordComparison(state, { case: p02, comparisonId: "frozen", clock: at("05-02") });
    state = submit(state, p02, "05-02", "self report", { method: "self-assessment", declaredChoice: "independent", comparisonId: "frozen" });
    const afterProblem = view(state, "05-02");
    expect(afterProblem.rows.filter(row => row.ready)).toEqual([]);
    expect(afterProblem.queue.nextDue).toBe("2026-05-04");
    const explaining = afterProblem.rows.find(row => row.cardId === "C04");
    expect(explaining).toMatchObject({ due: "2026-05-05", assessment: "self-check", status: "independent",
      latest: { submission: { declaredChoice: "independent", case: { cardId: "P02" } } } });
    expect(explaining?.history.map(event => event.submission.eventId)).toEqual(["self report", "used clue"]);
    expect(afterProblem.awards.map(award => award.cardId)).toEqual(["C06", "C05"]);

    state = submit(finishRound(state), card("C05", "B"), "05-04", "second quantity");
    const afterReturn = view(state, "05-04");
    expect(afterReturn.rows.find(row => row.cardId === "C05")?.due).toBe("2026-05-11");
    expect(afterReturn.queue.choices.map(item => item.case.cardId)).toEqual(["C01"]);
    expect(afterReturn.awards).toMatchObject([
      { kind: "return", cardId: "C05", eventId: "second quantity", day: "2026-05-04" },
      { kind: "word", cardId: "C06", locale: "en", eventId: "fresh recall", day: "2026-05-02" },
      { kind: "own", cardId: "C05", eventId: "found quantity", day: "2026-05-01" },
    ]);
    expect(view(state, "05-05").queue.choices.map(item => item.case.cardId)).toEqual(["C01", "C04", "C06"]);
    expect(Object.keys(state.events)).toHaveLength(7);
  });

  it("rebuilds histories, due dates and queue order from confirmation order in stale summaries", () => {
    const item = card("C05");
    let state = submit(emptyReview(), item, "05-01", "earlier");
    state = submit(state, card("C05", "B"), "05-01", "later on same instant");
    state = submit(state, card("C05", "C"), "05-05", "due and late");
    const key = historyKey(item);
    const reversed = Object.fromEntries(Object.entries(state.events).reverse());
    const duplicate = { ...reversed, alias: state.events.earlier };
    const stale = { ...state, events: duplicate, skills: { [key]: { ...state.skills[key], due: "2026-06-30", lastEventId: "earlier" } } };
    const before = JSON.stringify(stale);
    const result = view(stale, "05-12", "uk", [...catalogue, p02, card("C05", "D", "uk")]);
    expect(result.rows.find(row => row.cardId === "C05")).toMatchObject({
      due: "2026-05-12", status: "independent", latest: { submission: { eventId: "due and late" } }, ready: { date: "2026-05-12" },
    });
    expect(result.rows.find(row => row.cardId === "C05")?.history.map(event => event.submission.eventId)).toEqual([
      "due and late", "later on same instant", "earlier",
    ]);
    expect(result.awards.map(award => award.eventId)).toEqual(["due and late", "earlier"]);
    expect(JSON.stringify(stale)).toBe(before);
  });

  it("awards the timely 12 May answer after loading a summary that claimed 30 June", () => {
    const a = card("C05");
    const ukWord = card("C06", "A", "uk");
    const first = submit(emptyReview(), a, "05-09", "first success");
    const state = submit(first, ukWord, "05-11", "uk miss", { outcome: "miss" });
    const key = historyKey(a);
    const stale = {
      ...state, order: 0, skills: { [key]: { ...state.skills[key], due: "2026-06-30", independent: 0 } },
    };
    const snapshot = JSON.stringify(stale);
    const loaded = reconcileReview(stale);
    expect(loaded.events["first success"]).toBe(first.events["first success"]);
    expect(loaded.events["uk miss"]).toBe(state.events["uk miss"]);
    expect(loaded.order).toBe(2);
    expect(loaded.skills[historyKey(ukWord)]?.retry?.eventId).toBe("uk miss");
    const result = submit(loaded, card("C05", "B"), "05-12", "timely return");
    expect(result.events["timely return"]).toMatchObject({
      change: "independent", context: { eligibility: "due", previousDue: "2026-05-12", order: 3 },
      skill: { independent: 2, due: "2026-05-19" },
    });
    expect(view(result, "05-12").awards).toMatchObject([
      { kind: "return", eventId: "timely return", day: "2026-05-12" },
      { kind: "own", eventId: "first success", day: "2026-05-09" },
    ]);
    expect(JSON.stringify(stale)).toBe(snapshot);
  });

  it("reconciles an unfinished gap from committed positions and leaves a correction separate from the retry", () => {
    let state = submit(emptyReview(), card("C04"), "04-28", "first skill earlier");
    state = submit(state, card("C05"), "04-28", "second skill earlier");
    state = submit(state, card("C12"), "04-28", "third skill earlier");
    state = startRound(state, "retry round");
    const word = card("C06");
    state = guided(state, selected(word, "new"), "05-01", "miss", "miss");
    state = guided(state, selected(word, "repeat"), "05-01", "corrected", "correction");
    state = guided(state, selected(card("C04", "B")), "05-01", "one");
    state = guided(state, selected(card("C05", "B", "uk")), "05-01", "other language");
    const broken = { ...state, skills: {} };
    expect(view(broken, "05-01").rows.find(row => row.cardId === "C06")).toMatchObject({
      status: "correction", due: null, retry: { eventId: "miss", gap: [reviewSkills.C04] }, held: "gap",
    });
    state = guided(state, selected(card("C12", "B")), "05-01", "two");
    expect(view({ ...state, skills: {} }, "05-01").rows.find(row => row.cardId === "C06")).toMatchObject({
      status: "correction", retry: { gap: [reviewSkills.C04, reviewSkills.C12] }, ready: { kind: "retry" },
    });
  });

  it("retains retired and blocked skills and keeps the count ahead of the round limit", () => {
    const ids: CardId[] = ["C02", "C03", "C04", "C05", "C07", "C09", "C10", "C12", "C13"];
    let state = emptyReview();
    for (const id of ids) state = submit(state, card(id), "05-01", id);
    state = startRound(state, "count before limit");
    const current = view(state, "05-04", "en", catalogue.map(item => item.cardId === "C13" ? { ...item, available: false } : item));
    expect(current.rows.filter(row => row.ready)).toHaveLength(8);
    expect(current.queue.remaining).toBe(6);
    expect(current.rows.find(row => row.cardId === "C13")).toMatchObject({ availability: "unavailable", held: "unavailable", due: "2026-05-04", retired: false });
    const retired = view(state, "05-04", "en", catalogue.filter(item => item.cardId !== "C13"));
    expect(retired.rows.find(row => row.cardId === "C13")).toMatchObject({ availability: "unavailable", retired: true, due: "2026-05-04" });
    expect(retired.awards.find(award => award.cardId === "C13")).toMatchObject({ topic: "digits", eventId: "C13" });
  });
});

describe("QA13 A language, early practice and award safety", () => {
  it("keeps recall history, retries and awards in their own language while sharing mathematics", () => {
    let state = submit(emptyReview(), card("C05", "A", "uk"), "05-01", "shared");
    state = submit(state, card("C06", "A", "uk"), "05-01", "uk success");
    state = submit(state, card("C06", "B", "uk"), "05-02", "uk retry", { outcome: "miss" });
    state = submit(state, card("C06", "A", "en"), "05-02", "en success");
    const ru = view(state, "05-02", "ru");
    expect(ru.rows.find(row => row.cardId === "C06")).toMatchObject({ status: "untried", history: [], retry: null });
    expect(ru.rows.find(row => row.cardId === "C05")?.due).toBe("2026-05-04");
    expect(ru.awards).toMatchObject([{ kind: "own", cardId: "C05" }]);
    const uk = view(state, "05-02", "uk");
    expect(uk.rows.find(row => row.cardId === "C06")).toMatchObject({ status: "miss", ready: { kind: "retry" } });
    expect(uk.awards).toMatchObject([{ kind: "word", locale: "uk", eventId: "uk success" }, { kind: "own" }]);
    expect(view(state, "05-02", "en").awards).toMatchObject([{ kind: "word", locale: "en", eventId: "en success" }, { kind: "own" }]);
  });

  it("does not award early practice, a same-day retry, copied recall or self-report as automatic evidence", () => {
    let state = submit(emptyReview(), card("C05"), "05-01", "initial");
    state = submit(state, card("C05", "B"), "05-01", "early work");
    expect(view(state, "05-01").rows.find(row => row.cardId === "C05")).toMatchObject({ status: "early", due: "2026-05-04" });
    state = submit(state, card("C05", "B"), "05-01", "later miss", { outcome: "miss" });
    state = submit(state, card("C05", "C"), "05-01", "same day retry");
    state = recordCue(state, { term: "C06", locale: "en", clock: at("05-01") });
    const copied = applyReview(state, { case: card("C06"), eventId: "copy", outcome: "independent", clock: at("05-01") });
    expect(copied.status).toBe("guided");
    const shown = recordExposure(copied.state, { case: p02, clock: at("05-02"), helped: true });
    state = recordComparison(shown, { case: p02, comparisonId: "seen", clock: at("05-02") });
    state = submit(state, p02, "05-02", "claimed independent", { method: "self-assessment", declaredChoice: "independent", comparisonId: "seen" });
    expect(view(state, "05-02").rows.find(row => row.cardId === "C04")).toMatchObject({
      assessment: "self-check", status: "assisted", latest: { submission: { declaredChoice: "independent" } },
    });
    expect(view(state, "05-02").awards).toMatchObject([{ kind: "own", eventId: "initial" }]);
  });

  it("only offers early practice on a future date using a fresh local case and a free position", () => {
    const recognition = card("C06");
    let state = submit(emptyReview(), recognition, "05-01", "prior recall");
    const clue = recordExposure(state, { case: card("C06", "B"), helped: true, clock: at("05-01") });
    const result = view(clue, "05-02").rows.find(row => row.cardId === "C06");
    expect(result).toMatchObject({ availability: "future", early: { date: "2026-05-04", case: { caseId: "C", locale: "en" } } });
    const guarded = recordCue(clue, { term: "C06", locale: "en", clock: at("05-02") });
    expect(view(guarded, "05-02").rows.find(row => row.cardId === "C06")?.early).toBeUndefined();
    expect(view(guarded, "05-04").rows.find(row => row.cardId === "C06")).toMatchObject({ ready: { kind: "due" }, early: undefined });
    const busy = reserveReview(startRound(clue, "different card"), selected(card("C04"), "new"));
    expect(view(busy, "05-02").rows.find(row => row.cardId === "C06")?.early).toBeUndefined();
    state = guided(startRound(clue, "early visit"), result!.early!, "05-02", "early recall");
    expect(view(state, "05-02").rows.find(row => row.cardId === "C06")).toMatchObject({ status: "early", due: "2026-05-04", early: undefined });
    expect(view(state, "05-02").awards).toMatchObject([{ kind: "word", eventId: "prior recall" }]);
  });

  it("does not turn model exposure or an unresolved save into a result", () => {
    const state = recordExposure(emptyReview(), { case: card("C05"), clock: at("05-01"), studied: true });
    const result = view(state, "05-01");
    expect(result.rows).toHaveLength(15);
    expect(result.rows.every(row => row.status === "untried" && !row.latest && !row.due)).toBe(true);
    expect(result.awards).toEqual([]);
  });
});
