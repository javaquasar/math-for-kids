import { DivisibilityPage } from "../divisibility-page";
import { DivisibilityLink } from "../divisibility-entry";
import { divisibilityPath } from "../divisibility-route";
import { PuzzlesPage } from "../puzzles-page";
import { puzzlesPath } from "../puzzles-route";
import { LibraryPage } from "../library-page";
import { libraryPath } from "../library-route";
import { LessonContrast } from "../lesson-contrast";
import { MyProgress } from "../my-progress";
import { SkillReturn } from "../progress-links";
import { ProblemArea } from "../problem-area";
import { Today, CardEntry, CardReview } from "../today";
import { ArraysLab, DigitsLab } from "../models-lab";
import { DivisionLab } from "../division-lab";
import { PracticeCard } from "../practice-card";
import { usePractice, type LessonInfo } from "../practice-session";
import type { Notes } from "../content/inventory-schema";
import { Step } from "../step";
import { CardFigure } from "../ui/card-figure";
import { Card, Pause } from "../card";
import { useCard } from "../card-session";
import { Picture } from "../picture";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useLocation } from "react-router";
import { useLanguage, LanguageButton } from "../language";
import { Reference, VisibleWords } from "../reference";
import { normalized, PageLink, Settings, useOrigin } from "../navigation";
import { base } from "../../site.mjs";
import { Button } from "../ui";
import { trainerWords } from "../content/divisibility-navigation-copy";

const icons = {
  progress: "M5 19v-5m7 5V9m7 10V4",
  practice: "M5 4h8m6 7v9H5V4m4 8 9-9 3 3-9 9-4 1Z",
  challenges: "m12 3 3 6 6 1-4.5 4.5 1 6-5.5-3-5.5 3 1-6L3 10l6-1Z",
  back: "M20 12H4m7-7-7 7 7 7",
  next: "M4 12h16m-7-7 7 7-7 7",
  learn: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  review: "M6 4h13a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM2 9v9q0 3 3 3h10M9 10h7m-7 3h4",
  home: "m2 11 10-8 10 8M5 9v12h5v-6h4v6h5V9",
};

function Icon({ name }: { name: keyof typeof icons }) {
  return <svg className="journey-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={icons[name]} /></svg>;
}

function Action({ to, id, children }: { to: string; id: string; children: ReactNode }) {
  return (
    <PageLink to={to} id={id} className="wb-button journey-action" data-variant="primary">
      {children}<Icon name="next" />
    </PageLink>
  );
}

function Title({ marker, children }: { marker: string; children: ReactNode }) {
  return (
    <div className="journey-title">
      <p>{marker}</p>
      <h1 tabIndex={-1}>{children}</h1>
    </div>
  );
}

function SymbolFor({ id }: { id: string }) {
  if (id === "sharing") return (
    <span className="lesson-symbol" aria-hidden="true">
      <svg viewBox="0 0 60 48">
        <g strokeWidth="2" strokeLinejoin="round">
          <g stroke="#984316" fill="#ffb343"><circle cx="19" cy="27" r="15"/><circle cx="40" cy="27" r="15"/></g>
          <path fill="#51bb87" stroke="#146646" d="M20 13Q18 0 6 6Q9 15 20 13ZM40 13Q43 1 55 5Q52 16 40 13Z"/>
          <path stroke="#fff4ba" fill="none" strokeLinecap="round" strokeWidth="3" d="M10 24q1-4 5-5m17 5q1-4 5-5"/>
        </g>
      </svg>
    </span>
  );
  if (id === "arrays") return (
    <span className="lesson-symbol arrays" aria-hidden="true">
      <svg viewBox="0 0 60 44">{[0, 1, 2, 3, 4, 5].map(i => (
        <rect key={i} x={4 + (i % 3) * 18} y={5 + Math.floor(i / 3) * 18} width="14" height="14" rx="3" />
      ))}</svg>
    </span>
  );
  return <span className="lesson-symbol digits" aria-hidden="true">105</span>;
}

function Learn() {
  const { t, workbook: { paths, study, inventory } } = useLanguage();
  return (
    <>
      <div className="learn-heading">
        <Title marker={t("Topic map")}>{t("Learn")}</Title>
        <PageLink className="reference-link" id="reference" to="/reference">{t("Terms and rules")} <Icon name="next" /></PageLink>
      </div>
      <div className="journey-split">
        <PageLink className="topic-feature" to={paths.topic} id="equal-groups" aria-label={t("Equal groups and patterns")}>
          <figure className="journey-figure"><img src={base + study.picture.relativePath} alt=""
            width={study.picture.width} height={study.picture.height} /></figure>
          <span>{t("Equal groups and patterns")} <Icon name="next" /></span>
        </PageLink>
        <section className="lesson-list">
          <h2>{t("Inside this topic")}</h2>
          {inventory.lessons.map(lesson => (
            <PageLink key={lesson.id} id={lesson.id + "-shortcut"} to={lesson.path} className="lesson-item">
              <SymbolFor id={lesson.id} />
              <span><strong>{lesson.title}</strong>{lesson.caption}</span>
              <Icon name="next" />
            </PageLink>
          ))}
        </section>
      </div>
    </>
  );
}

function Topic() {
  const { t, workbook: { paths, study, guide } } = useLanguage();
  return (
    <>
      <Title marker={t("Topic overview")}>{t("Equal groups and patterns")}</Title>
      <div className="journey-split">
        <Picture picture={study.picture} />
        <section className="study-copy">
          <h2>{t("Sharing")}</h2>
          <p>{guide.goal}</p>
          <p className="study-note">{guide.prerequisite}</p>
          <Action to={paths.lesson} id="start-sharing">{t("Start Sharing")}</Action>
        </section>
      </div>
    </>
  );
}

function focusSection(target: HTMLElement) {
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: "start", behavior: "instant" });
}

function finishJump(heading: HTMLHeadingElement | null) {
  // A slow notes request must not steal focus if the learner has already moved on.
  const loading = document.activeElement;
  if (heading && loading instanceof HTMLElement && loading.id === "sharing-notes" &&
    loading.dataset.pending === heading.id) focusSection(heading);
}

function LessonSections() {
  const { t } = useLanguage();
  function jump(id: string) {
    const target = document.getElementById("sharing-" + id);
    if (target) return focusSection(target);
    const loading = document.getElementById("sharing-notes");
    if (loading) {
      loading.dataset.pending = "sharing-" + id;
      focusSection(loading);
    }
  }
  return <nav className="lesson-sections" aria-label={t("lessonSections")}>
    {["model", "example", "terms", "practice"].map(id =>
      <button key={id} type="button" onClick={() => jump(id)}>{t("section-" + id)}</button>)}
  </nav>;
}

function Lesson() {
  const { t, workbook: { paths, division, study, guide, inventory } } = useLanguage();
  const { started, dispatch } = useCard();
  return (
    <>
      <Title marker={t("Learn · Equal groups and patterns")}>{t("Sharing")}</Title>
      <LessonSections />
      <DivisionLab card={inventory.cards.find(card => card.id === division.card)!} />
      <p id="sharing-example" tabIndex={-1} className="study-intro">{study.intro}</p>
      <div className="journey-split">
        <Picture picture={study.picture} />
        <section className="study-copy">
          <h2>{guide.question}</h2>
          <p>{study.reason}</p>
          <details className="study-note" onToggle={event => {
            if (event.currentTarget.open && started.current) dispatch({ type: "rule" });
          }}>
            <summary>{guide.ruleTitle}</summary>
            <p>{study.condition}</p>
            <p>{study.rule}</p>
          </details>
          <Action to={paths.card} id="try-one">{t("explainStop")}</Action>
        </section>
      </div>
      <div id="sharing-notes" tabIndex={-1}><LessonNotes lesson={inventory.lessons[0]} /></div>
    </>
  );
}

function CardLinks({ lesson }: { lesson: LessonInfo }) {
  const { workbook: { inventory } } = useLanguage();
  return (
    <div className="practice-links">
      {inventory.cards.filter(card => card.lesson === lesson.id)
        .map(card => (
          <PageLink key={card.id} to={card.path} id={"open-" + card.id}>
            <span className="practice-number">{card.id.slice(1)}</span>
            <span>{card.label}</span>
            <Icon name="next" />
          </PageLink>
        ))}
    </div>
  );
}

function LessonNotes({ lesson }: { lesson: LessonInfo }) {
  return <Step<Notes> file={lesson.notes}>{notes =>
    <StudyNotes lesson={lesson} notes={notes} />
  }</Step>;
}

function StudyNotes({ lesson, notes }: { lesson: LessonInfo; notes: Notes }) {
  const { t, locale, workbook: { paths, inventory } } = useLanguage();
  const { runs, dispatch } = usePractice();
  // R3 names the remainder in every edition. The Ukrainian and Russian
  // digits labs also show it in the groups-of-three description.
  const words = lesson.id === "sharing" ? "C06" : lesson.id === "arrays" ? "C11 C06"
    : locale === "en" ? "C15" : "C15 C06";
  useLayoutEffect(() => {
    for (const card of inventory.cards) {
      const run = runs[card.id];
      if (card.lesson === lesson.id && run && !run.helped && run.phase !== "explanation") {
        dispatch({ card, index: run.index, action: { type: "consult" } });
      }
    }
  }, [runs, dispatch, lesson.id, inventory.cards]);
  return <>
    <VisibleWords ids={words} />
    {lesson.id === "arrays" && <ArraysLab />}
    {lesson.id === "digits" && <DigitsLab />}
    {lesson.path !== paths.lesson && <div className="journey-split">
      <div className="practice-figures">
        {notes.scenes.map((scene, i) => <CardFigure key={i} scene={scene} />)}
      </div>
      <section className="study-copy"><h2>{t("Look closely")}</h2><p>{notes.example}</p></section>
    </div>}
    <LessonContrast lesson={lesson.id} />
    <DivisibilityLink lesson={lesson.id} />
    <div className="journey-split lesson-notes">
      <section className="study-copy">
        <h2 ref={finishJump} id={lesson.id + "-terms"} tabIndex={-1}>{t("Words to remember")}</h2>
        <dl>{notes.terms.map(term => <div key={term.name}>
          <dt>{term.name}</dt><dd>{term.meaning}</dd>
        </div>)}</dl>
        <h2>{t("Rules to remember")}</h2>
        {notes.rules.filter(rule => rule.id !== "R2").map(rule =>
          <p className="study-note" key={rule.id}>{rule.text}</p>)}
      </section>
      <section className="practice-group" data-topic={lesson.id}>
        <h2 ref={finishJump} id={lesson.id + "-practice"} tabIndex={-1}><SymbolFor id={lesson.id} />{t("Practice")}</h2>
        <CardLinks lesson={lesson} />
      </section>
    </div>
  </>;
}

function Review() {
  const { t, workbook: { inventory } } = useLanguage();
  return (
    <>
      <Title marker={t("Practice list")}>{t("Review")}</Title>
      <Today compact />
      <div className="practice-list">
        {inventory.lessons.map(lesson => <section key={lesson.id} className="practice-group" data-topic={lesson.id}>
          <h2><SymbolFor id={lesson.id} />{lesson.title}</h2>
          <CardLinks lesson={lesson} />
        </section>)}
      </div>
    </>
  );
}

function Rule() {
  const { t, workbook: { study, guide } } = useLanguage();
  const { started, dispatch } = useCard();
  useLayoutEffect(() => {
    // Forward can revisit an old rule entry after the learner has moved to a fresh case.
    if (started.current) dispatch({ type: "rule" });
  }, [started, dispatch]);
  return (
    <>
      <Title marker={t("Sharing · Rule")}>{t("The remainder rule")}</Title>
      <p className="study-intro">{study.intro}</p>
      <div className="journey-split">
        <Picture picture={study.picture} />
        <section className="study-copy">
          <h2>{guide.question}</h2>
          <p>{study.reason}</p>
          <div className="study-note"><p>{study.condition}</p><p>{study.rule}</p></div>
        </section>
      </div>
    </>
  );
}

function WorkbookNav({ compact, children }: { compact: boolean; children: ReactNode }) {
  const { t, locale } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return <>
    {compact && <Button variant="secondary" id="dv-menu" ref={trigger}
      aria-expanded={expanded} aria-controls="workbook-nav" onClick={() => setExpanded(!expanded)}>
      {trainerWords(locale)("menu")}
    </Button>}
    <nav id="workbook-nav" aria-label={t("Workbook")} onKeyDown={event => {
      if (event.key === "Escape" && expanded) {
        setExpanded(false);
        trigger.current?.focus();
      }
    }}>{children}</nav>
  </>;
}

export default function WorkbookPage() {
  const { t, workbook: { paths, inventory } } = useLanguage();
  const location = useLocation();
  const path = normalized(location.pathname);
  const origin = useOrigin();
  const progress = path === "/progress" || path.startsWith("/progress/");
  const review = path === paths.review || path.startsWith("/review/");
  const problemRule = origin?.startsWith("/problems/") && path.startsWith("/reference/rule/");
  const puzzles = path === puzzlesPath;
  const library = path === libraryPath;
  const compact = path === divisibilityPath || puzzles || library;
  const garden = compact || path === "/practice" || path === "/challenges" || path.startsWith("/collections/") ||
    path.startsWith("/problems/") || problemRule;
  const challenge = path === "/challenges" || (path.startsWith("/problems/") && origin === "/challenges") ||
    (problemRule && location.state?.trail?.previous?.path === "/challenges");
  const fromLesson = origin === paths.lesson;
  const entry = origin === "/" ? { parent: "/", label: "cover" }
    : origin === paths.review ? { parent: paths.review, label: "Review" } : undefined;
  const map = { parent: paths.learn, label: "topics" };
  const screens = new Map([
    [paths.learn, { page: <Learn />, parent: "/", label: "cover" }],
    [paths.topic, { page: <Topic />, parent: paths.learn, label: "topics" }],
    [paths.lesson, { page: <Lesson />, ...(entry ?? (origin === paths.learn ? map : { parent: paths.topic, label: "topic" })) }],
    [paths.review, { page: <Review />, parent: "/", label: "cover" }],
    [paths.rule, { page: <Reference path={paths.rule}><Rule /></Reference>, parent: origin === paths.card ? paths.card : origin === "/reference" ? "/reference" : paths.lesson, label: origin === paths.card ? "card" : origin === "/reference" ? "Terms and rules" : "Sharing" }],
    [paths.card, { page: <Card />, parent: fromLesson ? paths.lesson : paths.review, label: fromLesson ? "Sharing" : "Review" }],
  ]);
  const activeCard = inventory.cards.find(card => card.path === path);
  for (const lesson of inventory.lessons) {
    const caller = inventory.cards.find(card => card.path === origin && card.lesson === lesson.id);
    if (lesson.path !== paths.lesson || caller) {
      screens.set(lesson.path, {
        page: lesson.path === paths.lesson ? <Lesson /> : <>
          <Title marker={t("Learn · Equal groups and patterns")}>{lesson.title}</Title>
          <LessonNotes lesson={lesson} />
        </>,
        ...(caller ? { parent: caller.path, label: "card" } : entry ?? map),
      });
    }
    if (activeCard?.lesson === lesson.id && path !== paths.card) {
      screens.set(path, {
        page: <PracticeCard key={activeCard.id} card={activeCard} lesson={lesson} />,
        parent: origin === lesson.path ? lesson.path : paths.review,
        label: origin === lesson.path ? lesson.title : "Review",
      });
    }
  }
  if (path === "/reference" || (path.startsWith("/reference/") && path !== paths.rule)) {
    const caller = inventory.cards.find(card => card.path === origin);
    const list = path === "/reference";
    screens.set(path, { page: <Reference path={path} caller={caller} />,
      parent: caller?.path ?? (list ? paths.learn : "/reference"),
      label: caller ? "card" : list ? "Learn" : "Terms and rules" });
  }
  const screen = screens.get(path) ?? {
    parent: review ? paths.review : paths.learn,
    label: review ? "Review" : "topics",
    page: <>
      <Title marker={t("Page unavailable")}>{t(review ? "Choose another card" : "Choose another topic")}</Title>
      <p className="study-intro">{t("This page isn’t available in English. Use the link above to find an available page.")}</p>
    </>,
  };

  return (
    <div className="journey">
      <header className="journey-header">
        <PageLink id="cover" to="/" aria-label={t("Math for Kids home")}><Icon name="home" /><span>{t("Math for Kids")}</span></PageLink>
        <WorkbookNav compact={compact} key={compact ? path : "site"}>
          <PageLink id="learn" to={paths.learn} aria-current={review || garden || progress ? undefined : "page"}><Icon name="learn" />{t("Learn")}</PageLink>
          <PageLink id="review" to={paths.review} aria-current={review ? "page" : undefined}><Icon name="review" />{t("Review")}</PageLink>
          <PageLink id="practice" to="/practice" aria-current={garden && !challenge ? "page" : undefined}>
            <Icon name="practice" />{t("gardenPractice")}</PageLink>
          <PageLink id="challenges" to="/challenges" aria-current={challenge ? "page" : undefined}>
            <Icon name="challenges" />{t("gardenChallenges")}</PageLink>
          <PageLink id="my-progress" to="/progress" aria-current={progress ? "page" : undefined}>
            <Icon name="progress" />{t("myProgress")}</PageLink>
        </WorkbookNav>
        <div className="language-tools"><LanguageButton /><Settings /></div>
      </header>
      <main className="journey-paper">
        {progress ? <MyProgress path={path} /> : path === divisibilityPath ? <DivisibilityPage /> : puzzles ? <PuzzlesPage /> : library ? <LibraryPage /> : garden ? <ProblemArea path={path} /> : <>
        <div className="card-tools">
          {origin?.startsWith("/progress") ? <SkillReturn id="back" /> :
          <PageLink id="back" className="journey-back" to={screen.parent} back>
            <Icon name="back" />{t("Back to {{place}}", { place: inventory.lessons.some(l => l.title === screen.label) ? screen.label : t(screen.label) })}
          </PageLink>}
          {(activeCard || inventory.lessons.some(lesson => lesson.path === path)) && <Pause />}
        </div>
        {activeCard ? <CardEntry key={activeCard.id} card={activeCard}>
          {screen.page}
          <CardReview card={activeCard} />
        </CardEntry> : screen.page}
        </>}
      </main>
    </div>
  );
}
