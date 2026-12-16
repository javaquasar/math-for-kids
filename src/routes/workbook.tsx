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
import { useLayoutEffect, type ReactNode } from "react";
import { useLocation } from "react-router";
import type { Workbook } from "../content/publication";
import { normalized, PageLink, Settings, useOrigin } from "../navigation";
import { base } from "../../site.mjs";

declare const __WORKBOOK__: Workbook;
const { paths, study, guide, inventory } = __WORKBOOK__;

const icons = {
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
  return (
    <>
      <Title marker="Topic map">Learn</Title>
      <div className="journey-split">
        <PageLink className="topic-feature" to={paths.topic} id="equal-groups" aria-label="Equal groups and patterns">
          <figure className="journey-figure"><img src={base + study.picture.relativePath} alt=""
            width={study.picture.width} height={study.picture.height} /></figure>
          <span>Equal groups and patterns <Icon name="next" /></span>
        </PageLink>
        <section className="lesson-list">
          <h2>Inside this topic</h2>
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
  return (
    <>
      <Title marker="Topic overview">Equal groups and patterns</Title>
      <div className="journey-split">
        <Picture picture={study.picture} />
        <section className="study-copy">
          <h2>Sharing</h2>
          <p>{guide.goal}</p>
          <p className="study-note">{guide.prerequisite}</p>
          <Action to={paths.lesson} id="start-sharing">Start Sharing</Action>
        </section>
      </div>
    </>
  );
}

function Lesson() {
  const { started, dispatch } = useCard();
  return (
    <>
      <Title marker="Learn · Equal groups and patterns">Sharing</Title>
      <DivisionLab card={inventory.cards.find(card => card.id === __WORKBOOK__.division.card)!} />
      <p className="study-intro">{study.intro}</p>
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
          <Action to={paths.card} id="try-one">Try one</Action>
        </section>
      </div>
      <LessonNotes lesson={inventory.lessons[0]} />
    </>
  );
}

function CardLinks({ lesson, inLesson = false }: { lesson: LessonInfo; inLesson?: boolean }) {
  return (
    <div className="practice-links">
      {inventory.cards.filter(card => card.lesson === lesson.id && !(inLesson && card.path === paths.card))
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
  const { runs, dispatch } = usePractice();
  useLayoutEffect(() => {
    for (const card of inventory.cards) {
      const run = runs[card.id];
      if (card.lesson === lesson.id && run && !run.helped && run.phase !== "explanation") {
        dispatch({ card, index: run.index, action: { type: "consult" } });
      }
    }
  }, [runs, dispatch, lesson.id]);
  return <>
    {lesson.id === "arrays" && <ArraysLab />}
    {lesson.id === "digits" && <DigitsLab />}
    {lesson.path !== paths.lesson && <div className="journey-split">
      <div className="practice-figures">
        {notes.scenes.map((scene, i) => <CardFigure key={i} scene={scene} />)}
      </div>
      <section className="study-copy"><h2>Look closely</h2><p>{notes.example}</p></section>
    </div>}
    <div className="journey-split lesson-notes">
      <section className="study-copy">
        <h2>Words to remember</h2>
        <dl>{notes.terms.map(term => <div key={term.name}>
          <dt>{term.name}</dt><dd>{term.meaning}</dd>
        </div>)}</dl>
        <h2>Rules to remember</h2>
        {notes.rules.filter(rule => rule.id !== "R2").map(rule =>
          <p className="study-note" key={rule.id}>{rule.text}</p>)}
      </section>
      <section className="practice-group" data-topic={lesson.id}>
        <h2><SymbolFor id={lesson.id} />Practice</h2>
        <CardLinks lesson={lesson} inLesson />
      </section>
    </div>
  </>;
}

function Review() {
  return (
    <>
      <Title marker="Practice list">Review</Title>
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
  const { started, dispatch } = useCard();
  useLayoutEffect(() => {
    // Forward can revisit an old rule entry after the learner has moved to a fresh case.
    if (started.current) dispatch({ type: "rule" });
  }, [started, dispatch]);
  return (
    <>
      <Title marker="Sharing · Rule">The remainder rule</Title>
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

export default function WorkbookPage() {
  const path = normalized(useLocation().pathname);
  const origin = useOrigin();
  const review = path === paths.review || path.startsWith("/review/");
  const fromLesson = origin === paths.lesson;
  const fromMap = origin === paths.learn;
  const screens = new Map([
    [paths.learn, { page: <Learn />, parent: "/", label: "cover" }],
    [paths.topic, { page: <Topic />, parent: paths.learn, label: "topics" }],
    [paths.lesson, { page: <Lesson />, parent: fromMap ? paths.learn : paths.topic, label: fromMap ? "topics" : "topic" }],
    [paths.review, { page: <Review />, parent: "/", label: "cover" }],
    [paths.rule, { page: <Rule />, parent: origin === paths.card ? paths.card : paths.lesson, label: origin === paths.card ? "card" : "Sharing" }],
    [paths.card, { page: <Card />, parent: fromLesson ? paths.lesson : paths.review, label: fromLesson ? "Sharing" : "Review" }],
  ]);
  const activeCard = inventory.cards.find(card => card.path === path);
  for (const lesson of inventory.lessons) {
    const caller = inventory.cards.find(card => card.path === origin && card.lesson === lesson.id);
    if (lesson.path !== paths.lesson || caller) {
      screens.set(lesson.path, {
        page: lesson.path === paths.lesson ? <Lesson /> : <>
          <Title marker="Learn · Equal groups and patterns">{lesson.title}</Title>
          <LessonNotes lesson={lesson} />
        </>,
        parent: caller?.path ?? paths.learn, label: caller ? "card" : "topics",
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
  const screen = screens.get(path) ?? {
    parent: review ? paths.review : paths.learn,
    label: review ? "Review" : "topics",
    page: <>
      <Title marker="Page unavailable">{review ? "Choose another card" : "Choose another topic"}</Title>
      <p className="study-intro">This page isn’t available in English. Use the link above to find an available page.</p>
    </>,
  };

  return (
    <div className="journey">
      <header className="journey-header">
        <PageLink id="cover" to="/" aria-label="Math for Kids home"><Icon name="home" /><span>Math for Kids</span></PageLink>
        <nav aria-label="Workbook">
          <PageLink id="learn" to={paths.learn} aria-current={review ? undefined : "page"}><Icon name="learn" />Learn</PageLink>
          <PageLink id="review" to={paths.review} aria-current={review ? "page" : undefined}><Icon name="review" />Review</PageLink>
        </nav>
        <Settings />
      </header>
      <main className="journey-paper">
        <div className="card-tools">
          <PageLink id="back" className="journey-back" to={screen.parent} back>
            <Icon name="back" />Back to {screen.label}
          </PageLink>
          {(activeCard || inventory.lessons.some(lesson => lesson.path === path)) && <Pause />}
        </div>
        {screen.page}
      </main>
    </div>
  );
}
