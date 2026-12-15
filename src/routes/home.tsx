import { useState } from "react";
import workbookIllustration from "../media/workbook-cover.svg";

const topics = [
  "Division and remainders",
  "Factor pairs",
  "Divisibility rules",
];

export default function Home() {
  const [topicsOpen, setTopicsOpen] = useState(false);

  return (
    <div className="workbook">
      <header className="workbook-header">
        <div className="workbook-label">
          <span className="workbook-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M12 6.5C9.4 4.7 6.9 4.5 3.75 5.2v12.6c3.15-.7 5.65-.5 8.25 1.3 2.6-1.8 5.1-2 8.25-1.3V5.2c-3.15-.7-5.65-.5-8.25 1.3Zm0 0v12.6" />
            </svg>
          </span>
          The Math Workbook
        </div>
        <span className="workbook-edition">Pilot preview</span>
      </header>

      <main>
        <div className="cover">
          <div className="cover-copy">
            <h1>Math for <span>Kids</span></h1>
            <p className="cover-description">
              A picture-first workbook for exploring numbers, patterns, and why rules work.
            </p>
            <button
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
            </button>
            <section
              id="workbook-topics"
              className="topic-preview"
              aria-labelledby="topics-heading"
              hidden={!topicsOpen}
            >
              <h2 id="topics-heading">Topics in the workbook</h2>
              <p>These lessons are in development.</p>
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
              <p>Divisibility and remainders</p>
            </div>
          </div>
          <p>For ages 8–12</p>
        </div>
      </main>
    </div>
  );
}
