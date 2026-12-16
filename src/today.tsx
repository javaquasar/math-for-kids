import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { base } from "../site.mjs";
import { useLanguage } from "./language";
import { useLearner, useProgress } from "./learner";
import { setPlace, type Profile } from "./storage/learner";
import { choosePractice, usePractice, type CardInfo } from "./practice-session";
import { chooseSharing, useCard } from "./card-session";
import { PageLink } from "./navigation";
import { prepareStep } from "./step";
import { Button } from "./ui";
import { catalog } from "./review-catalog";
import { buildQueue, cancelReview, finishRound, reserveReview, resumeRound, startRound, studyClock,
  type ReviewChoice } from "./learning/review";

function displayDate(day: string, locale: string) {
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: "UTC" })
    .format(new Date(day + "T12:00:00Z"));
}

function roundSummary(profile: Profile) {
  const { round, events } = profile.review;
  const cards = new Set(Object.values(events).filter(event => event.submission.roundId === round?.id)
    .map(event => event.submission.case.cardId));
  return { cards: cards.size, answers: round?.used ?? 0 };
}

function useQueue() {
  const { workbook, locale } = useLanguage();
  const agent = useLearner();
  const { profile } = useProgress();
  const navigate = useNavigate();
  const location = useLocation();
  const [unavailable, setUnavailable] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const [, refresh] = useState(0);
  useEffect(() => {
    setBusy(false);
    setUnavailable([]);
    const update = () => refresh(n => n + 1);
    window.addEventListener("focus", update);
    document.addEventListener("visibilitychange", update);
    const timer = window.setInterval(update, 60000);
    return () => {
      pending.current?.abort();
      pending.current = null;
      window.removeEventListener("focus", update);
      document.removeEventListener("visibilitychange", update);
      clearInterval(timer);
    };
  }, [location.key, locale]);

  function queue(old: Profile, topic?: string) {
    const cases = catalog(workbook, old).map(item =>
      unavailable.includes(item.cardId) ? { ...item, available: false } : item);
    return buildQueue(old.review, cases, { clock: studyClock(), locale, topic });
  }
  async function begin(topic?: string, next = false) {
    if (pending.current) return;
    const controller = new AbortController();
    const { signal } = controller;
    pending.current = controller;
    setBusy(true);
    const current = agent.read().profile;
    const candidates = queue(current, topic);
    const choice = candidates.choices[0];
    const card = workbook.inventory.cards.find(c => c.id === choice?.case.cardId);
    try {
      if (!choice || !card || (next && choice.kind === "new")) {
        void navigate("/review/");
        return;
      }
      const index = card.id === "C04" ? workbook.prompts.findIndex(p => p.identity.caseId === choice.case.caseId)
        : card.cases.findIndex(c => c.caseId === choice.case.caseId);
      if (card.id === "C04") {
        const image = new Image();
        image.src = base + workbook.prompts[index].picture.relativePath;
        await image.decode();
      } else await prepareStep(card.cases[index].prompt, signal);
      if (signal.aborted) return;
      const roundId = crypto.randomUUID();
      agent.edit(old => {
        const review = reserveReview(resumeRound(startRound(old.review, roundId)), choice);
        if (review.round?.active?.choice !== choice) return old;
        const chosen = card.id === "C04"
          ? chooseSharing(old, workbook.prompts.map(p => p.identity), index, locale)
          : choosePractice(old, card, index);
        return setPlace({ ...chosen, review }, locale, { path: card.path });
      });
      if (agent.read().profile.review.round?.active?.choice === choice) {
        void navigate(card.path + "/", { state: { origin: "/review" } });
      }
    } catch {
      if (!signal.aborted && card) setUnavailable(old => [...old, card.id]);
    } finally {
      if (!signal.aborted) { pending.current = null; setBusy(false); }
    }
  }

  function end() {
    agent.edit(old => setPlace({ ...old, review: finishRound(old.review) }, locale));
    void navigate("/", { state: { finished: true } });
  }
  return { profile, queue: queue(profile), begin, end, busy, blocked: unavailable.length > 0 };
}

export function Today({ compact = false }: { compact?: boolean }) {
  const { t, workbook, locale } = useLanguage();
  const { profile, queue, begin, end, busy, blocked } = useQueue();
  const navigate = useNavigate();
  const location = useLocation();
  const { round, skills } = profile.review;
  const open = round && round.status !== "closed";
  const finished = !!location.state?.finished && !open;
  const { lessons, cards } = workbook.inventory;
  const place = profile.places[locale];
  const active = queue.active?.choice.case.cardId;
  const resume = cards.find(c => c.id === active || (!active && c.path === place?.path));
  const problem = !active && place?.path.startsWith("/problems/") ? place : undefined;
  const lesson = !active ? lessons.find(l => l.path === place?.path) : undefined;
  const reviews = queue.choices.filter(c => c.kind !== "new");
  const waiting = queue.held.some(h => h.reason === "gap" || h.reason === "returned");
  const limited = queue.held.filter(h => h.reason === "exhausted" || h.reason === "unavailable");
  const first = !compact && !open && !Object.keys(skills).some(key => !key.includes("/") || key.endsWith("/" + locale)) && !place;
  const guidedLesson = lessons.find(l => limited.some(h => h.case.topic === l.id && h.reason === "exhausted"));
  const title = finished ? "allDone" : resume || lesson || problem ? "pickUp" : reviews.length ? "timeReview" :
    first ? "newHere" : queue.held.length || open ? "quickReview" : "noDue";
  const reason = (item: ReviewChoice) => item.kind === "retry" ? "tryFresh" :
    skills[item.key]?.dueReason === "assisted" ? "afterHint" : "timeReview";

  return <section className="today-panel" aria-label={t("today")}>
    <div className="today-copy">
      <h2 className="today-tag"><svg aria-hidden="true" viewBox="0 0 42 42">
        <circle cx="21" cy="21" r="11" fill="#ffca59" />
        <path d="M21 2v4m0 30v4M2 21h4m30 0h4M8 8l3 3m20 20 3 3M8 34l3-3m20-20 3-3"
          fill="none" stroke="#ad5913" strokeWidth="3" strokeLinecap="round" />
        <path d="M17 22q4 5 8 0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>{t("today")}</h2>
      <p className="today-lead">{t(title)}</p>
      {finished && !!round?.used && <p>{t("roundCount", roundSummary(profile))}</p>}
      {resume && <p>{t("savedCard")} {resume.id.slice(1)} · {resume.label}</p>}
      {lesson && <p>{lesson.title}</p>}
      {((finished && reviews.length > 0) || waiting) && <p>{t("laterCards")}</p>}
      {!reviews.length && !resume && queue.nextDue && <p>{t("comeBack")} · <time dateTime={queue.nextDue}>
        {displayDate(queue.nextDue, locale)}</time></p>}
      {queue.held.some(h => h.reason === "cue") && <p>{t("waitingWord")}</p>}
      {blocked && <p role="status">{t("skipUnavailable")}</p>}
      {!!limited.length && !blocked && <p>{t("noFresh")}</p>}
      <div className="today-actions">
        {finished ? null : problem ? <Button id="resume-problem" onClick={() =>
          void navigate(problem.path + "/", { state: { resume: true, origin: problem.origin, top: problem.top } })}>
          {t("gardenResume")}</Button> : resume || lesson ? <Button id="resume-card" onClick={() =>
          void navigate((resume ?? lesson)!.path + "/", { state: { origin: place?.origin, resume: true, top: place?.top } })}>
          {t(resume ? "resumeCard" : "resumeStep")}</Button> :
          reviews.length ? <Button disabled={busy} id="start-review" onClick={() => begin()}>{t("startReview")}</Button>
          : first ? <PageLink id="first-lesson" to={workbook.paths.lesson} className="wb-button" data-variant="primary">
            {t("firstLesson")}</PageLink> : null}
        {open && <Button id="end-round" variant={reviews.length || resume ? "secondary" : "primary"} onClick={end}>{t("endRound")}</Button>}
        {!open && !finished && !first && !reviews.length && !resume && !lesson && !problem &&
          <Button onClick={end}>{t("finishToday")}</Button>}
        {guidedLesson && <PageLink id="guided-lesson" to={guidedLesson.path} className="wb-button" data-variant="secondary">
          {t("withHelp")}</PageLink>}
        {!compact && <PageLink id="today-review" to="/review" className="wb-button" data-variant="secondary">{t("allCards")}</PageLink>}
      </div>
    </div>
    {first && <div className="today-art" aria-hidden="true">
      {[0, 1, 2].map(n => <span key={n}><i /><i /><i /></span>)}
    </div>}
    {!!reviews.length && !finished && <ol className="review-queue">
      {reviews.slice(0, queue.remaining).map(item => <li key={item.key} data-card={item.case.cardId}>
        <span aria-hidden="true">{item.case.cardId.slice(1)}</span>
        <div><strong>{cards.find(c => c.id === item.case.cardId)?.label}</strong>
          <small>{t(reason(item))}</small></div>
      </li>)}
    </ol>}
    {compact && !reviews.length && !resume && !lesson && queue.choices.length > 0 &&
      <div className="new-choices"><strong>{t("newRound")}</strong>
        {lessons.filter(l => queue.choices.some(item => item.case.topic === l.id)).map(l =>
          <Button variant="secondary" disabled={busy} key={l.id} id={"start-new-" + l.id}
            onClick={() => begin(l.id)}>{l.title}</Button>)}
      </div>}
  </section>;
}

export function CardReview({ card }: { card: CardInfo }) {
  const { t, locale } = useLanguage();
  const { profile, queue, end, begin, busy, blocked } = useQueue();
  const agent = useLearner();
  const { runs } = usePractice();
  const { state } = useCard();
  const navigate = useNavigate();
  const run = card.id === "C04" ? state : runs[card.id];
  const location = useLocation();
  const { round, events } = profile.review;
  const active = round?.active?.choice.case.cardId === card.id;
  const event = run?.attempts.at(-1);
  const saved = event?.locale === locale && event.eventId === profile.last ? events[event.eventId] : undefined;
  const inRound = !!saved && saved.submission.roundId === round?.id && !!round;
  const done = run && run.phase !== "prompt";
  const status = done && saved?.skill;
  const upcoming = queue.choices.some(item => item.kind !== "new");
  useLayoutEffect(() => {
    agent.edit(old => {
      const review = resumeRound(old.review);
      if (card.id !== "C04" || state.phase !== "prompt" || old.places[locale]?.path === card.path) {
        return review === old.review ? old : { ...old, review };
      }
      return setPlace({ ...old, review }, locale, { path: card.path, origin: location.state?.origin });
    });
  }, [agent, card, locale, state.phase, location.state]);
  useEffect(() => {
    if (!location.state?.resume) return;
    function focus() {
      const target = document.querySelector<HTMLElement>("main input:checked") ??
        document.querySelector<HTMLElement>("main input[type=text], main select, main input[type=radio]");
      if (target) { target.focus(); return true; }
      return false;
    }
    const observer = new MutationObserver(() => { if (focus()) observer.disconnect(); });
    if (!focus()) observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [location.state]);
  if (!status && !active && !inRound) return null;
  return <div className="round-actions">
    {status && <p role="status">{t("reviewSaved")}{status.due && <> · {t("comeBack")} <time dateTime={status.due}>
      {displayDate(status.due, locale)}</time></>}</p>}
    {blocked && <p>{t("skipUnavailable")}</p>}
    {(active || inRound) && <>
      {round?.status !== "closed" && <Button disabled={busy} id="next-card" onClick={() => {
        if (active) agent.edit(old => setPlace({ ...old, review: cancelReview(old.review, true) }, locale));
        if (upcoming) void begin(undefined, true);
        else void navigate("/review/");
      }}>{t("nextCard")}</Button>}
      <Button id="end-round" variant="secondary" onClick={end}>{t("endRound")}</Button>
    </>}
    {!active && !inRound && <PageLink id="back-today" to="/" className="wb-button" data-variant="secondary">{t("backToday")}</PageLink>}
  </div>;
}

// Entering a completed card on its due day uses the same fresh group as Today.
// A refresh mid-answer or a return from help keeps the original response.
export function CardEntry({ card, children }: { card: CardInfo; children: ReactNode }) {
  const agent = useLearner();
  const { workbook, locale } = useLanguage();
  const { state } = useCard();
  const { runs } = usePractice();
  const { profile } = useProgress();
  const run = card.id === "C04" ? state : runs[card.id];
  const [choice, setChoice] = useState(() => {
    if (run?.phase !== "explanation" || profile.places[locale]?.path === card.path) return;
    return buildQueue(profile.review, catalog(workbook, profile), { clock: studyClock(), locale })
      .choices.find(c => c.kind === "due" && c.case.cardId === card.id);
  });
  useLayoutEffect(() => {
    if (!choice) return;
    const index = card.id === "C04" ? workbook.prompts.findIndex(p => p.identity.caseId === choice.case.caseId)
      : card.cases.findIndex(c => c.caseId === choice.case.caseId);
    if (index >= 0) agent.edit(old => card.id === "C04"
      ? chooseSharing(old, workbook.prompts.map(p => p.identity), index, locale)
      : choosePractice(old, card, index));
    setChoice(undefined);
  }, [agent, choice, card, locale, workbook]);
  return choice ? null : children;
}
