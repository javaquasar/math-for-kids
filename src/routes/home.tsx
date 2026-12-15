import { useEffect, useRef, useState } from "react";
import workbookIllustration from "../media/workbook-cover.svg";
import { Button } from "../ui";
import { PageLink, Settings } from "../navigation";
import { PatternPreview } from "../pattern-preview";

const topics = [
  "Division and remainders",
  "Factor pairs",
  "Divisibility rules",
];

export default function Home() {
  const [preview, setPreview] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const returning = useRef(false);

  useEffect(() => {
    if (!preview && returning.current) {
      trigger.current?.focus();
      returning.current = false;
    }
  }, [preview]);

  return (
    <>
      <div className={preview ? "activity-page" : "workbook"}>
        <header className="workbook-header">
          {preview ? (
            <Button variant="quiet" onClick={() => {
              returning.current = true;
              setPreview(false);
            }}>
              <svg className="nav-arrow" aria-hidden="true" viewBox="0 0 24 24">
                <path d="M20 12H4m7-7-7 7 7 7" />
              </svg>
              Back to cover
            </Button>
          ) : (
            <div className="workbook-label">
              <span className="workbook-mark" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M12 6.5C9.4 4.7 6.9 4.5 3.75 5.2v12.6c3.15-.7 5.65-.5 8.25 1.3 2.6-1.8 5.1-2 8.25-1.3V5.2c-3.15-.7-5.65-.5-8.25 1.3Zm0 0v12.6" />
                </svg>
              </span>
              <span><span className="workbook-prefix">The Math </span>Workbook</span>
            </div>
          )}
          <div className="workbook-options">
            {!preview && <span className="workbook-edition">Pilot preview</span>}
            <Settings />
          </div>
        </header>

        <main>
          <PatternPreview open={preview} />
          {!preview && <Cover trigger={trigger} onTry={() => setPreview(true)} />}
        </main>
      </div>
    </>
  );
}

function Cover({ trigger, onTry }: { trigger: React.Ref<HTMLButtonElement>; onTry: () => void }) {
  const [topicsOpen, setTopicsOpen] = useState(false);
  return (
    <>
      <div className="cover">
        <div className="cover-copy">
          <h1>Math for <span>Kids</span></h1>
          <p className="cover-description">
            A picture-first workbook for exploring numbers, patterns, and why rules work.
          </p>
          <div className="cover-actions">
            <PageLink id="explore" to="/learn" className="wb-button explore-link" data-variant="primary">
              Explore lessons
              <svg className="nav-arrow" aria-hidden="true" viewBox="0 0 24 24">
                <path d="M4 12h16m-7-7 7 7-7 7" />
              </svg>
            </PageLink>
            <Button ref={trigger} variant="secondary" onClick={onTry}>Try the workbook</Button>
            <Button
              variant="quiet"
              className="topic-toggle"
              type="button"
              aria-expanded={topicsOpen}
              aria-controls="workbook-topics"
              onClick={() => setTopicsOpen(!topicsOpen)}
            >
              {topicsOpen ? "Hide topics" : "Preview topics"}
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </Button>
          </div>
          <section
            id="workbook-topics"
            className="topic-preview"
            aria-labelledby="topics-heading"
            hidden={!topicsOpen}
          >
            <h2 id="topics-heading">Topics in the workbook</h2>
            <p>Start with Sharing. More lessons are on the way.</p>
            <ul>
              {topics.map((topic) => <li key={topic}>{topic}</li>)}
            </ul>
          </section>
        </div>

        <div className="cover-art">
          <img src={workbookIllustration} width="520" height="520" alt="" />
        </div>
      </div>

      <div className="workbook-note">
        <div className="workbook-topic">
          <span className="topic-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M5 12h14" />
              <circle cx="12" cy="6.5" r="1.15" fill="currentColor" stroke="none" />
              <circle cx="12" cy="17.5" r="1.15" fill="currentColor" stroke="none" />
            </svg>
          </span>
          <div>
            <p>First topic</p>
            <p>Equal groups and patterns</p>
          </div>
        </div>
        <p>For ages 8–12</p>
      </div>
    </>
  );
}
