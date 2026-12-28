import { useLayoutEffect, useRef, useState } from "react";
import { libraryMethodReviewWords, type libraryMethodReview } from "./content/library-method-review";
import type { Locale } from "./content/publication";
import { Button } from "./ui";
import "./library-worked-reasoning.css";

export function LibraryMethodReview({ steps, locale }: {
  steps: NonNullable<ReturnType<typeof libraryMethodReview>>;
  locale: Locale;
}) {
  const copy = libraryMethodReviewWords(locale);
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(1);
  const opener = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const latest = useRef<HTMLHeadingElement>(null);
  const advance = useRef(false);

  useLayoutEffect(() => {
    if (!open) return;
    (advance.current ? latest : heading).current?.focus();
    advance.current = false;
  }, [open, shown]);

  function close() {
    setOpen(false);
    opener.current?.focus();
  }

  return <div className="library-worked-reasoning library-method-review" onKeyDown={event => {
    if (open && event.key === "Escape") {
      event.preventDefault();
      close();
    }
  }}>
    <Button ref={opener} id="library-method-review-toggle" variant="secondary" aria-expanded={open}
      aria-controls={open ? "library-method-review-panel" : undefined} onClick={open ? close : () => setOpen(true)}>
      {copy.title}<span aria-hidden="true">{open ? "−" : "+"}</span>
    </Button>
    {open && <section id="library-method-review-panel" aria-labelledby="library-method-review-heading">
      <h4 id="library-method-review-heading" ref={heading} tabIndex={-1}>{copy.title}</h4>
      <ol className="library-worked-history" role="list">
        {steps.slice(0, shown).map(({ key, title, explanation }, index) =>
          <li key={key} className="library-worked-step">
            <h5 id={"library-method-review-step-" + (index + 1)} ref={index === shown - 1 ? latest : undefined}
              tabIndex={-1}>{index + 1}. {title}</h5>
            <p>{explanation}</p>
          </li>)}
      </ol>
      <div className="library-worked-actions">
        {shown < steps.length && <Button id="library-method-review-next" onClick={() => {
          advance.current = true;
          setShown(shown + 1);
        }}>{copy.next}</Button>}
        <Button id="library-method-review-close" variant="quiet" onClick={close}>{copy.close}</Button>
      </div>
    </section>}
  </div>;
}
