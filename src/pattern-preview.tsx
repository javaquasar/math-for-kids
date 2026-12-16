import { useLanguage } from "./language";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ActivityCard, Button, Feedback, TextField } from "./ui";

const shapes = ["Star", "Circle", "Triangle"] as const;
type Shape = typeof shapes[number];

function Stamp({ shape }: { shape: Shape }) {
  switch (shape) {
    case "Star":
      return <path d="M0-21 6-8 21-6 10 5 13 20 0 13-13 20-10 5-21-6-6-8Z" />;
    case "Circle":
      return <circle r="19" />;
    case "Triangle":
      return <path d="M0-20 21 17H-21Z" />;
  }
}

function Sketchbook({ shape, title }: { shape: Shape; title: string }) {
  const { t } = useLanguage();
  return (
    <figure className="pattern-art">
      <svg viewBox="0 0 480 306" role="img" aria-label={t("art" + shape)}>
        <g strokeLinecap="round" strokeLinejoin="round">
          <g transform="rotate(-5 240 153)">
            <rect x="61" y="52" width="360" height="222" rx="19" fill="#9ad7c8" />
            <rect x="55" y="44" width="360" height="222" rx="19" fill="#6c68c5" stroke="#283b59" strokeWidth="3" />
            <rect x="62" y="42" width="346" height="213" rx="14" fill="#e1def2" stroke="#283b59" strokeWidth="2" />
            <rect x="62" y="35" width="346" height="213" rx="14" fill="#fffefb" stroke="#283b59" strokeWidth="3" />
            <path d="M64 77h342M64 155h342M64 229h342" stroke="#c8dce8" strokeWidth="2" />
            {[95, 135, 175, 215, 255, 295, 335, 375].map(x => (
              <g key={x} transform={`translate(${x} 54)`}>
                <circle r="6" fill="#49546a" />
                <path d="M0 0v-22a9 9 0 0 1 18 0" fill="none" stroke="#283b59" strokeWidth="8" />
                <path d="M0-2v-20a9 9 0 0 1 18 0" fill="none" stroke="#f8cc6b" strokeWidth="4" />
              </g>
            ))}
            <g key={shape} className="pattern-stamp workbook-motion" stroke="#263956" strokeWidth="3.5">
              {[117, 191].map(y => (
                <g key={y} transform={`translate(0 ${y})`}>
                  {["#ffcd58", "#51cbb1", "#ff947d", "#b3a5ff", "#ffcd58"].map((fill, index) => (
                    <g key={index} transform={`translate(${103 + index * 66} 0)`} fill={fill}>
                      <Stamp shape={shape} />
                    </g>
                  ))}
                </g>
              ))}
            </g>
          </g>
          <g transform="translate(417 158) rotate(25)" stroke="#283b59" strokeWidth="3">
            <rect x="-13" y="-8" width="26" height="104" rx="7" fill="#ff907a" />
            <path d="M-13 17h26v79L0 124l-13-28Z" fill="#ffd46c" />
            <path d="M-13 96 0 124l13-28-8-4-5 4-6-4Z" fill="#ffe4c5" />
            <path d="m-4 115 4 9 4-9Z" fill="#283b59" />
            <path d="M-13 10h26v13h-26z" fill="#c6dbea" />
            <path d="M-5 26v63" stroke="#fff1b1" />
          </g>
          <path d="M36 58 26 44m6 31-17-2m420-1 13-11m-7 28 17 2" stroke="#207180" strokeWidth="4" />
        </g>
      </svg>
      {title.trim() && <figcaption dir="auto">{title.trim()}</figcaption>}
    </figure>
  );
}

function usePatternDraft() {
  const [shape, setShape] = useState<Shape>("Star");
  const [title, setTitle] = useState("");
  const [hint, setHint] = useState(false);
  const [error, setError] = useState(false);
  const [finished, setFinished] = useState(false);
  return { shape, setShape, title, setTitle, hint, setHint, error, setError, finished, setFinished };
}

const Draft = createContext<ReturnType<typeof usePatternDraft> | null>(null);

export function PatternSession({ children }: { children: ReactNode }) {
  const { locale } = useLanguage();
  const en = usePatternDraft();
  const uk = usePatternDraft();
  const ru = usePatternDraft();
  const draft = { en, uk, ru }[locale];
  return <Draft.Provider value={draft}>{children}</Draft.Provider>;
}

export function PatternPreview({ open }: { open: boolean }) {
  const { t } = useLanguage();
  const draft = useContext(Draft);
  const heading = useRef<HTMLHeadingElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const edit = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) heading.current?.focus();
  }, [open]);

  if (!open || !draft) return null;
  const { shape, setShape, title, setTitle, hint, setHint, error, setError, finished, setFinished } = draft;
  return (
    <form onSubmit={event => {
      event.preventDefault();
      if (!title.trim()) {
        setError(true);
        field.current?.focus();
        return;
      }
      setFinished(true);
      requestAnimationFrame(() => edit.current?.focus());
    }}>
      <ActivityCard
        headingRef={heading}
        marker={t("Workbook preview")}
        title={t("Make a pattern")}
        question={t(finished ? "Here’s your finished design." : "Which shape would you like to repeat?")}
        illustration={<Sketchbook shape={shape} title={title} />}
        actions={finished ? (
          <Button ref={edit} onClick={() => {
            setFinished(false);
            requestAnimationFrame(() => field.current?.focus());
          }}>{t("Edit pattern")}</Button>
        ) : (
          <>
            <Button variant="secondary" aria-expanded={hint} aria-controls="title-hint" onClick={event => {
              const trigger = event.currentTarget;
              setHint(!hint);
              requestAnimationFrame(() => trigger.scrollIntoView({ block: "nearest" }));
            }}>
              {t(hint ? "Hide hint" : "Get a hint")}
            </Button>
            <Button type="submit">{t("Finish")}</Button>
          </>
        )}
      >
        {finished ? (
          <div role="status"><Feedback tone="success">{t("Your pattern is ready.")}</Feedback></div>
        ) : (
          <>
            <fieldset className="pattern-picker">
              <legend>{t("Choose a shape")}</legend>
              <div>
                {shapes.map(option => (
                  <label key={option}>
                    <input type="radio" name="shape" value={option} checked={shape === option}
                      onChange={() => setShape(option)} />
                    <svg aria-hidden="true" viewBox="-25 -25 50 50">
                      <Stamp shape={option} />
                    </svg>
                    {t(option)}
                  </label>
                ))}
              </div>
            </fieldset>
            <TextField
              ref={field}
              label={t("Pattern title")}
              autoComplete="off"
              maxLength={32}
              value={title}
              aria-describedby={hint ? "title-hint" : undefined}
              onChange={event => {
                setTitle(event.target.value);
                if (event.target.value.trim()) setError(false);
              }}
              error={error ? t("Give your pattern a title.") : undefined}
            />
            <div id="title-hint" role="status" hidden={!hint}>
              {hint && <Feedback tone="clue">{t("hint" + shape)}</Feedback>}
            </div>
          </>
        )}
      </ActivityCard>
    </form>
  );
}
