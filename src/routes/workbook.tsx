import { useState, type ReactNode } from "react";
import { useLocation } from "react-router";
import type { Workbook } from "../content/publication";
import { normalized, PageLink, Settings, useOrigin } from "../navigation";
import { Button } from "../ui";
import { base } from "../../site.mjs";

declare const __WORKBOOK__: Workbook;
const { paths, study, prompt, guide } = __WORKBOOK__;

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

function Picture({ picture }: { picture: Workbook["study"]["picture"] }) {
  const [failed, setFailed] = useState(false);
  return (
    <figure className="journey-figure">
      {failed ? (
        <div className="picture-error" role="alert">
          <p>The picture didn’t load. {picture.description}</p>
          <Button variant="secondary" onClick={() => setFailed(false)}>Try loading again</Button>
        </div>
      ) : (
        <img src={base + picture.relativePath} alt={picture.description} width={picture.width}
          height={picture.height} onError={() => setFailed(true)} />
      )}
    </figure>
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
          <PageLink id="sharing-shortcut" to={paths.lesson} className="lesson-item">
            <span className="lesson-symbol" aria-hidden="true">
              <svg viewBox="0 0 60 48">
                <g strokeWidth="2" strokeLinejoin="round">
                  <g stroke="#984316" fill="#ffb343"><circle cx="19" cy="27" r="15"/><circle cx="40" cy="27" r="15"/></g>
                  <path fill="#51bb87" stroke="#146646" d="M20 13Q18 0 6 6Q9 15 20 13ZM40 13Q43 1 55 5Q52 16 40 13Z"/>
                  <path stroke="#fff4ba" fill="none" strokeLinecap="round" strokeWidth="3" d="M10 24q1-4 5-5m17 5q1-4 5-5"/>
                </g>
              </svg>
            </span>
            <span><strong>Sharing</strong>Make equal groups</span>
            <Icon name="next" />
          </PageLink>
          <p className="coming-label">Coming later</p>
          <div className="lesson-item"><span className="lesson-symbol arrays" aria-hidden="true">
            <svg viewBox="0 0 60 44">{[0, 1, 2, 3, 4, 5].map(i => (
              <rect key={i} x={4 + (i % 3) * 18} y={5 + Math.floor(i / 3) * 18} width="14" height="14" rx="3" />
            ))}</svg>
          </span><span><strong>Arrays</strong>Make a rectangle</span></div>
          <div className="lesson-item"><span className="lesson-symbol digits" aria-hidden="true">203</span>
            <span><strong>Digits</strong>Look for patterns</span></div>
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
  return (
    <>
      <Title marker="Learn · Equal groups and patterns">Sharing</Title>
      <p className="study-intro">{study.intro}</p>
      <div className="journey-split">
        <Picture picture={study.picture} />
        <section className="study-copy">
          <h2>{guide.question}</h2>
          <p>{study.reason}</p>
          <details className="study-note">
            <summary>{guide.ruleTitle}</summary>
            <p>{study.condition}</p>
            <p>{study.rule}</p>
          </details>
          <Action to={paths.card} id="try-one">Try one</Action>
        </section>
      </div>
    </>
  );
}

function Review() {
  return (
    <>
      <Title marker="Practice list">Review</Title>
      <section className="practice-entry">
        <div className="practice-art" aria-hidden="true">
          <svg viewBox="0 0 300 180" stroke="#374384" strokeWidth="3" strokeLinejoin="round">
            <g transform="rotate(-12 135 87)">
              <rect x="46" y="24" width="157" height="102" rx="13" fill="#a298eb" />
              <rect x="46" y="19" width="157" height="102" rx="13" fill="#d4cbff" />
            </g>
            <g transform="rotate(8 170 96)">
              <rect x="86" y="49" width="166" height="108" rx="14" fill="#7770bc"/>
              <rect x="86" y="43" width="166" height="108" rx="14" fill="#fffefb"/>
              <circle cx="168" cy="100" r="32" fill="#ffbc55" stroke="#96471c"/>
              <path d="M168 70q6-23 32-16-8 22-32 16Z" fill="#5ec79d" stroke="#16654e"/>
              <path d="M147 94q2-9 10-12" fill="none" stroke="#fff2b0" strokeWidth="6" strokeLinecap="round"/>
            </g>
            <path d="m248 19 4 11 12 4-12 4-4 12-4-12-11-4 11-4ZM43 115l4 10 11 4-11 4-4 11-4-11-10-4 10-4Z" fill="#ffdb78"/>
          </svg>
        </div>
        <div className="study-copy">
          <h2>Sharing</h2>
          <p>{guide.review}</p>
          <Action to={paths.card} id="open-card">Open card</Action>
        </div>
      </section>
    </>
  );
}

function Card() {
  return (
    <>
      <Title marker="Review · Sharing">{prompt.question}</Title>
      <div className="journey-split">
        <Picture picture={prompt.picture} />
        <section className="study-copy">
          <h2>Which idea do you agree with?</h2>
          <ol className="read-choices">
            {prompt.choices.map((choice, i) => <li key={choice}>
              <span aria-hidden="true" data-letter={i === 0 ? "A" : "B"} />{choice}
            </li>)}
          </ol>
          <p className="practice-note">Think it through or say it out loud. This preview isn’t scored.</p>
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
    [paths.card, { page: <Card />, parent: fromLesson ? paths.lesson : paths.review, label: fromLesson ? "Sharing" : "Review" }],
  ]);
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
        <PageLink id="back" className="journey-back" to={screen.parent} back>
          <Icon name="back" />Back to {screen.label}
        </PageLink>
        {screen.page}
      </main>
    </div>
  );
}
