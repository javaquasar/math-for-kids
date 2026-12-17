import { useLayoutEffect, useState } from "react";
import { Link, useLocation, useNavigate, useNavigationType } from "react-router";
import { useLanguage } from "./language";
import { useSaved } from "./learner";
import { latestStatus, type ProgressRow } from "./learning/progress";
import type { ReviewDecision } from "./learning/review";
import { PageLink } from "./navigation";
import { skillPath } from "./progress-routes";
import { LessonRound, Stamp, StudyDate } from "./progress-links";
import { useQueue } from "./use-queue";
import { Button } from "./ui";

type Session = ReturnType<typeof useQueue>;
type View = ReturnType<Session["progress"]>;
const results = {
  untried: "mapUntried", independent: "mapOwn", assisted: "mapHelp", miss: "Try again",
  early: "mapBefore", practice: "mapRepeat", correction: "mapCorrected",
};
const reported = { independent: "gardenIndependent", assisted: "gardenAssisted", miss: "gardenMiss" };

function Penguin() {
  return <svg className="map-penguin" viewBox="0 0 220 166" aria-hidden="true">
    <ellipse cx="106" cy="150" rx="72" ry="9" fill="#bedbdc"/>
    <g fill="#ef9a37" stroke="#ad5913" strokeWidth="2">
      <ellipse cx="75" cy="144" rx="18" ry="6" transform="rotate(-9 75 144)"/>
      <ellipse cx="129" cy="144" rx="18" ry="6" transform="rotate(9 129 144)"/>
    </g>
    <g fill="#236f98" stroke="#194d71" strokeWidth="3" strokeLinejoin="round">
      <path d="M56 79C6 66 8 100 59 113M148 74Q196 23 189 70Q178 101 145 104" />
      <path d="M92 31Q73 9 86 8Q95 9 101 22Q111 6 119 14Q122 20 109 30C164 41 188 144 106 145C17 149 40 45 92 31Z" />
    </g>
    <path d="M99 66C68 12 19 135 103 136C184 135 130 14 99 66" fill="#fffdf5" />
    <g fill="#192e48"><ellipse cx="78" cy="75" rx="5" ry="8"/><ellipse cx="121" cy="75" rx="5" ry="8"/></g>
    <g fill="#ffb5a2"><ellipse cx="69" cy="88" rx="8" ry="4"/><ellipse cx="131" cy="88" rx="8" ry="4"/></g>
    <path d="M89 85Q100 74 111 85Q101 101 89 85Z" fill="#ffb744" stroke="#ad5913" strokeWidth="2"/>
    <path d="M160 45Q147 45 147 32V20Q147 7 162 7H193Q207 7 207 21V32Q207 45 193 45H176L162 55Z"
      fill="white" stroke="#3e45ae" strokeWidth="3" strokeLinejoin="round" />
    <path d="m166 26 8 7 15-15" stroke="#16805f" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

function LessonIcon({ topic }: { topic: string }) {
  return <svg viewBox="0 0 64 64" aria-hidden="true" className="map-icon">
    {topic === "sharing" ? <>
      <circle cx="32" cy="32" r="26" fill="white" stroke="#26776c" strokeWidth="2"/>
      {[[24,24],[40,24],[24,40],[40,40]].map(([x,y]) => <g key={x + "-" + y}>
        <circle cx={x} cy={y} r="7" stroke="#ae5912" fill="#ffaf42" />
        <path d={`M${x} ${y - 5}q0 -8 8 -6q0 7 -8 6`} fill="#15805d" />
      </g>)}
    </> : topic === "arrays" ? [0,1,2,3,4,5].map(i =>
      <rect key={i} x={7 + (i % 3) * 17} y={15 + Math.floor(i / 3) * 18} width="14" height="15"
        rx="3" fill="#74d2b6" stroke="#116b54" strokeWidth="2"/>) :
      <text x="32" y="40" fontSize="22" textAnchor="middle" fill="#3e45ae" fontWeight="950">203</text>}
  </svg>;
}

function ResultLabel({ row }: { row: ProgressRow }) {
  const { t } = useLanguage();
  return <span className="map-result" data-result={row.status}>
    {row.assessment === "self-check" && t("mapSelf") + " · "}{t(results[row.status])}
  </span>;
}

function Opportunity({ row, roundLesson }: { row: ProgressRow; roundLesson?: string }) {
  const { t } = useLanguage();
  if (row.ready) return roundLesson && row.topic !== roundLesson ? <span>{t("mapNext")}</span> :
    <strong className="map-ready">{t("mapNow")}</strong>;
  if (row.availability === "unavailable") return <span>{t(row.held === "exhausted" ? "noFresh" : "skipUnavailable")}
    {row.due && <> · <StudyDate day={row.due} /></>}</span>;
  if (row.held === "cue") return <span>{t("waitingWord")}</span>;
  if (row.availability === "waiting") return <span>{t(row.held === "gap" && !row.retry?.outsideRound ? "mapLater" : row.held ? "mapNext" : "pickUp")}</span>;
  return row.due ? <span>{t("comeBack")} · <StudyDate day={row.due} /></span> : null;
}

function SkillGroup({ rows, words, roundLesson }: { rows: ProgressRow[]; words: boolean; roundLesson?: string }) {
  const { t } = useLanguage();
  return <section className="map-group">
    <h3>{t(words ? "mapWords" : "mapMath")}</h3>
    <ul>{rows.map(row => <li key={row.key}>
      <PageLink id={"skill-" + row.cardId} to={skillPath(row.cardId)} className="map-row">
        <span><strong>{t("skill" + row.cardId)}</strong>
          <ResultLabel row={row} /><Opportunity row={row} roundLesson={roundLesson} /></span>
        <span className="map-arrow" aria-hidden="true">→</span>
      </PageLink>
    </li>)}</ul>
  </section>;
}

function useResume(session: Session, view: View) {
  const { workbook } = useLanguage();
  const navigate = useNavigate();
  const { cards, lessons } = workbook.inventory;
  const { place } = session;
  const active = view.queue.active?.choice.case.cardId;
  const card = cards.find(c => active ? c.id === active : c.path === place?.path);
  const lesson = !active && lessons.find(l => l.path === place?.path);
  const problem = !active && place?.path.startsWith("/problems/") && place;
  const path = card?.path || (lesson && lesson.path) || (problem && problem.path);
  const label = card ? "resumeCard" : problem ? "gardenResume" : "resumeStep";
  function resume() {
    if (path) void navigate(path + "/", { state: { resume: true, top: place?.top,
      origin: card ? skillPath(card.id) : problem ? place?.origin : "/progress", mapTop: window.scrollY } });
  }
  return { path, label, resume, card };
}

function NextStep({ session, view }: { session: Session; view: View }) {
  const { t, workbook } = useLanguage();
  const { path, label, resume } = useResume(session, view);
  const next = view.queue.choices.find(c => c.kind !== "new");
  const currentRows = session.lesson ? view.rows.filter(row => row.topic === session.lesson) : view.rows;
  const limited = currentRows.find(row => row.availability === "unavailable" && row.latest);
  const lesson = workbook.inventory.lessons.find(l => l.id === limited?.topic);
  const waiting = currentRows.find(row => row.held);
  const first = !view.rows.some(row => row.latest);
  const ready = view.rows.filter(row => row.ready);
  const date = ready.length ? null : view.queue.nextDue;
  const round = session.profile.review.round;
  const open = round && round.status !== "closed";
  const title = path ? "pickUp" : next ? next.kind === "retry" ? "mapFresh" : "timeReview" :
    limited || waiting || open ? "quickReview" : first ? "newHere" : "noDue";
  return <section className="map-hero">
    <div><p className="map-eyebrow">{t("today")}</p>
      <h2>{t(title)}</h2>
      {session.lesson && <LessonRound lesson={session.lesson} ready={ready} />}
      {!path && (next ? <p>{t("skill" + next.case.cardId)} · {t(next.kind === "retry" ? "tryFresh" : "mapReady")}</p> :
        limited ? <p><Opportunity row={limited} /></p> : waiting ? <p><Opportunity row={waiting} /></p> :
        first ? <p>{t("mapFirst")}</p> : date ? <p>{t("comeBack")} · <StudyDate day={date} /></p> : null)}
      <div className="map-actions">
        {path ? <Button id="progress-resume" onClick={resume}>{t(label)}</Button> :
          next ? <Button id="progress-review" disabled={session.busy}
            onClick={() => session.begin(undefined, false, { cardId: next.case.cardId, mapTop: window.scrollY })}>{t("startReview")}</Button> :
          first || lesson ? <PageLink to={lesson?.path ?? workbook.paths.lesson} id="progress-first" className="wb-button"
            data-variant="primary">{t(lesson ? "mapLesson" : "firstLesson")}</PageLink> :
            <Button id="progress-finish" onClick={session.end}>{t(open ? "endRound" : "finishToday")}</Button>}
        {open && (path || next || lesson || first) && <Button id="progress-end-round" variant="secondary" onClick={session.end}>{t("endRound")}</Button>}
      </div>
    </div>
    <Penguin />
  </section>;
}

function Overview({ session, view }: { session: Session; view: View }) {
  const { t, workbook } = useLanguage();
  const { lessons } = workbook.inventory;
  const location = useLocation();
  const action = useNavigationType();
  const [selected, select] = useSaved("map-lesson", "");
  const lesson = lessons.find(l => l.id === selected);
  const rows = view.rows.filter(r => r.topic === selected);
  const next = view.queue.choices.find(c => c.kind !== "new" && c.case.topic === selected);
  const round = session.profile.review.round;
  const canStartLesson = !round || round.status === "closed" || session.lesson === selected;
  const latest = view.rows.filter(row => row.latest).sort((a, b) => b.latest!.context.order - a.latest!.context.order)[0];

  useLayoutEffect(() => {
    const { focus, top } = location.state ?? {};
    // Browser Back uses the latest row remembered by WorkbookSession.
    if (!focus || action === "POP") return;
    const frame = requestAnimationFrame(() => {
      const row = document.getElementById(focus);
      if (typeof top === "number") window.scrollTo({ top, behavior: "instant" });
      const target = row ?? document.getElementById("map-lessons");
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "nearest", behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [location.key, location.state, action]);

  return <>
    <div className="card-tools"><PageLink id="back" className="journey-back" to="/" back>
      <span aria-hidden="true">←</span> {t("backToday")}</PageLink></div>
    <div className="journey-title"><h1 tabIndex={-1}>{t("myProgress")}</h1></div>
    <NextStep session={session} view={view} />
    <h2 tabIndex={-1} id="map-lessons">{t("Equal groups and patterns")}</h2>
    <div className="map-lessons">
      {lessons.map(item => {
        const ready = view.rows.filter(r => r.topic === item.id && r.ready).length;
        const tried = view.rows.some(r => r.topic === item.id && r.latest);
        const waiting = view.rows.find(r => r.topic === item.id && (r.held || r.availability === "waiting"));
        return <Button id={"lesson-" + item.id} key={item.id} variant="secondary" className="map-lesson"
          aria-expanded={item.id === selected} aria-controls="map-panel"
          onClick={() => select(old => old === item.id ? "" : item.id)}>
          <LessonIcon topic={item.id} />
          <span><strong>{item.title}</strong>
            <span>{ready ? t("mapCount", { n: ready }) : waiting ? t("mapSee") : t(tried ? "noDue" : "mapLesson")}</span></span>
          <span className="map-arrow" aria-hidden="true">{item.id === selected ? "−" : "+"}</span>
        </Button>;
      })}
    </div>
    <div id="map-panel" hidden={!lesson}>
      {lesson && <>
        <div className="map-actions">
          <h2>{lesson.title}</h2>
          {next && !view.queue.active && canStartLesson && <Button id="review-lesson" disabled={session.busy}
            onClick={() => session.begin(selected, false, { lesson: selected, cardId: next.case.cardId, mapTop: window.scrollY })}>
            {t("mapReviewGroup")}</Button>}
          <PageLink className="wb-button" data-variant="secondary" id="open-lesson" to={lesson.path}>{t("mapLesson")}</PageLink>
        </div>
        <div className="map-columns">
          <SkillGroup words={false} rows={rows.filter(r => r.scope === "mathematics")} roundLesson={session.lesson} />
          <SkillGroup words rows={rows.filter(r => r.scope === "language")} roundLesson={session.lesson} />
        </div>
      </>}
    </div>
    {latest && <section className="map-recent"><h2>{t("mapLast")}</h2>
      <Link className="map-row" to={skillPath(latest.cardId) + "/"}>
        <span><strong>{t("skill" + latest.cardId)}</strong><ResultLabel row={latest} /></span>
        <StudyDate day={latest.latest!.submission.clock.day} />
      </Link>
    </section>}
    {!!view.awards.length && <section id="progress-awards">
      <h2>{t("mapAwards")}</h2>
      <ul className="map-stamps">{view.awards.map(award => <li key={award.kind + award.key}><Stamp award={award} /></li>)}</ul>
    </section>}
    <details className="map-info"><summary>{t("mapStorage")} <strong>{t("mapHow")}</strong></summary>
      <p>{t("mapDates")}</p><p>{t("mapPrivacy")}</p><p>{t("mapLocal")}</p>
    </details>
  </>;
}

function Attempt({ event }: { event: ReviewDecision }) {
  const { t } = useLanguage();
  const { declaredChoice, method, clock } = event.submission;
  const self = method === "self-assessment";
  return <li data-attempt="">
    <StudyDate day={clock.day} />
    <div><strong>{t(results[latestStatus(event)])}</strong>
      <span>{t(self ? "mapSelf" : "mapChecked")}</span>
      {self && declaredChoice && <span>{t("mapSaid")} · {t(reported[declaredChoice])}</span>}
      {event.outcome === "miss" && (event.context.helped || event.context.exposed) && <span>{t("mapHelp")}</span>}
    </div>
  </li>;
}

function Skill({ row, view, session }: { row: ProgressRow; view: View; session: Session }) {
  const { t, workbook } = useLanguage();
  const { state } = useLocation();
  const [, select] = useSaved("map-lesson", "");
  const [all, showAll] = useState(false);
  const { card, resume } = useResume(session, view);
  const lesson = workbook.inventory.lessons.find(l => l.id === row.topic);
  const awards = view.awards.filter(a => a.key === row.key);
  const active = view.queue.active;
  const early = !!row.early;
  const canTry = !active && (!session.lesson || session.lesson === row.topic) && (row.ready || early);
  return <>
    <Link to="/progress/" id="back" className="journey-back" replace onClick={() => select(row.topic)}
      state={{ focus: "skill-" + row.cardId, top: state?.mapTop }}>
      <span aria-hidden="true">←</span> {t("mapReturn")}
    </Link>
    <div className="journey-title"><p>{lesson?.title} · {t(row.scope === "language" ? "mapWords" : "mapMath")}</p>
      <h1 tabIndex={-1}>{t("skill" + row.cardId)}</h1></div>
    <section className="map-hero">
      <div><h2><ResultLabel row={row} /></h2>
        <p><Opportunity row={row} roundLesson={session.lesson} /></p>
        {active && card?.id !== row.cardId && <p>{t("mapStarted")}</p>}
        <div className="map-actions">
          {card && (active || card.id === row.cardId) ? <Button id="resume-skill" onClick={resume}>{t("resumeCard")}</Button> :
            canTry ? <Button id="review-skill" disabled={session.busy} onClick={() =>
              session.begin(row.topic, false, { cardId: row.cardId, early,
                mapTop: state?.mapTop })}>
              {t(early ? "mapEarly" : "mapReview")}</Button> : null}
          {lesson && <PageLink id="skill-lesson" className="wb-button" data-variant={canTry || active ? "secondary" : "primary"}
            to={lesson.path}>{t("mapLesson")}</PageLink>}
          {(active || session.lesson) && <Button id="progress-end-round" variant="secondary" onClick={session.end}>{t("endRound")}</Button>}
        </div>
      </div>
      <LessonIcon topic={row.topic} />
    </section>
    {!!row.history.length && <section className="map-history">
      <h2>{t("mapHistory")}</h2>
      <ol>{row.history.slice(0, all ? undefined : 2).map(event =>
        <Attempt key={event.submission.eventId} event={event} />)}</ol>
      {row.history.length > 2 && <Button variant="secondary" id="older-attempts" aria-expanded={all}
        onClick={() => showAll(value => !value)}>{t("mapOlder")}</Button>}
    </section>}
    {!!awards.length && <section><h2>{t("mapAwards")}</h2>
      <ul className="map-stamps">{awards.map(award => <li key={award.kind}><Stamp award={award} /></li>)}</ul>
    </section>}
  </>;
}

export function MyProgress({ path }: { path: string }) {
  const { t, locale } = useLanguage();
  const session = useQueue();
  const view = session.progress();
  const row = view.rows.find(item => skillPath(item.cardId) === path);
  return <div className="progress-map">
    {session.blocked && <p role="alert" className="map-error">{t("skipUnavailable")}</p>}
    {path === "/progress" ? <Overview session={session} view={view} /> :
      row ? <Skill key={row.key + locale} row={row} session={session} view={view} /> :
      <><h1 tabIndex={-1}>{t("Page unavailable")}</h1>
        <PageLink to="/progress" id="back" className="journey-back">{t("mapReturn")}</PageLink></>}
  </div>;
}
