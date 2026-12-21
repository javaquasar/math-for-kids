import { useLayoutEffect, useRef } from "react";
import { useLanguage } from "./language";
import { useSaved } from "./learner";
import { Button, TextField } from "./ui";
import { roundSize } from "./content/divisibility";
import { wording } from "./content/divisibility-copy";
import { storyWording } from "./content/divisibility-stories-copy";
import { storyExercise, type StoryExercise } from "./content/divisibility-stories";
import { storyFacts } from "./math/divisibility-stories";
import { gradeStory } from "./learning/divisibility-stories";
import { blankStory, storyRounds, type StoryDraft } from "./learning/divisibility-stories-book";

const themes = {
  badges: { prompt: "badgesStory", units: "bags", each: "perBag" },
  stickers: { prompt: "stickersStory", units: "pages", each: "perPage" },
  tiles: { prompt: "tilesStory", units: "rows", each: "perRow" },
} as const;

function StoryArt({ theme }: Pick<StoryExercise, "theme">) {
  return <svg aria-hidden="true" viewBox="0 0 64 64" width="64" height="64" fill="none" strokeLinejoin="round">
    {theme === "badges" && <path d="M23 27 12 59l11-5 5 7 6-25 7 25 4-8 9 5-11-31"
      fill="#6072dc" stroke="#313e99" strokeWidth="2" />}
    {theme === "tiles" ? [0, 1, 2, 3].map(i =>
      <rect key={i} x={i % 2 ? 34 : 5} y={i < 2 ? 5 : 34} width="25" height="25" rx="5"
        stroke="#34427b" strokeWidth="2" fill={["#63ddbe", "#ffc156", "#ff947a", "#96a6ff"][i]} />)
      : <g transform={theme === "badges" ? "translate(0 -7)" : "rotate(-12 32 32)"}>
        {theme === "stickers" && <rect x="6" y="6" width="52" height="52" rx="10" stroke="#4652aa" fill="#fff" strokeWidth="2" />}
        <circle cx="32" cy="32" r="22" fill={theme === "badges" ? "#ffcc58" : "#6ae0be"} stroke="#34427b" strokeWidth="2" />
        <path d="m32 16 5 10 11 2-8 8 2 11-10-6-10 6 2-11-8-8 11-2Z"
          fill="#fffdf3" stroke="#34427b" strokeWidth="2" />
      </g>}
  </svg>;
}

function StorySolution({ q }: { q: StoryExercise }) {
  const { locale } = useLanguage();
  const copy = wording(locale);
  const text = storyWording(locale);
  const theme = themes[q.theme];
  const { change, total, groups, step, other, checks } = storyFacts(q.start, q.sizes, q.direction);
  const adding = q.direction === "add";
  return <div className="st-work">
    <div className="st-answer">
      <strong>{text(adding ? "bought" : "remove")} · {change}</strong>
      <b>{q.start} {adding ? "+" : "−"} {change} = {total}</b>
      <strong>{text("total")} · {total}</strong>
    </div>
    <h3>{text("why")}</h3>
    <p>{change ? text(adding ? "up" : "down", q.start, step, other) : text("exact")}</p>
    <ol className="st-path">
      {checks.map(({ value, pass }) => <li key={value} className={pass ? "st-candidate dv-pass" : "st-candidate dv-fail"}
        data-value={value} data-pass={pass}>
        <b>{value}</b>
        <span>{copy("test").replace("#", String(other))} {copy(pass ? "yes" : "no")}</span>
      </li>)}
    </ol>
    <h3>{text("both")}</h3>
    <div className="st-plans">
      {q.sizes.map((size, i) => <div key={size} className="st-plan" data-size={size} data-groups={groups[i]}>
        <strong>{text(theme.each)} · {size}</strong>
        <div className="st-model" aria-hidden="true">
          {Array.from({ length: groups[i] }, (_, j) => <span key={j} className="st-pack">
            {Array.from({ length: size }, (_, n) => <i key={n} />)}
          </span>)}
        </div>
        <span>{text(theme.units)} · {groups[i]}</span>
        <b>{groups[i]} × {size} = {total}</b>
      </div>)}
    </div>
  </div>;
}

export function StoryProblems({ guided = false }: { guided?: boolean }) {
  const { locale } = useLanguage();
  const copy = wording(locale);
  const text = storyWording(locale);
  const [book, save] = useSaved(guided ? "divisibility-path-v1/work/stories" : "divisibility-stories-v1", storyRounds.initial);
  const { seed, index } = book.current;
  const q = storyExercise(seed, index);
  const draft = storyRounds.read(book);
  const result = draft.checked ? gradeStory(q, draft) : null;
  const error = result && result.status !== "right" ? result : null;
  const solved = result?.status === "right";
  const disclosed = solved || draft.worked;
  const focus = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (focus.current) document.getElementById(focus.current)?.focus();
    focus.current = null;
  }, [book]);
  const go = (next: typeof book) => {
    focus.current = "stories-heading";
    save(next);
  };
  const edit = (changes: Partial<StoryDraft>, target?: string) => {
    focus.current = target ?? null;
    save(old => storyRounds.edit(old, changes));
  };
  const correction = error?.field === "direction" ? "story-direction" : "stories-" + error?.field;
  return <div className="st">
    {!guided && <div className="dv-steps lab-toolbar">
      <strong>{copy("example")} {index + 1} / {roundSize}</strong>
      {book.previous && <Button id="stories-swap" variant="quiet" onClick={() => go(storyRounds.swap(book))}>{copy("swap")}</Button>}
      <Button id="stories-new" variant="quiet" onClick={() => go(storyRounds.fresh(book))}>
        <span aria-hidden="true">↻</span>{copy("fresh")}
      </Button>
    </div>}
    {book.previous && <p className="dv-saved">{copy("saved")}</p>}
    {guided && <strong className="dp-story-count">{copy("example")} {index + 1} / 2</strong>}
    <section className="st-task dv-task" data-index={index} data-start={q.start} data-theme={q.theme}>
      <div className="st-story">
        <StoryArt theme={q.theme} />
        <h2 id="stories-heading" tabIndex={-1} aria-describedby="stories-stock stories-givens">{text(q.theme)}</h2>
        <strong id="stories-stock">{text("stock")} · {q.start}</strong>
        <p id="stories-givens">{text(themes[q.theme].prompt, ...q.sizes)}
          <b>{text(q.direction === "add" ? "buy" : "save")}</b>
        </p>
      </div>
      {!disclosed && <form onSubmit={event => {
        event.preventDefault();
        edit({ checked: true }, "stories-feedback");
      }}>
        <div className="st-choices">
          <fieldset aria-describedby="stories-stock stories-givens">
            <legend>{text("sizes")}</legend>
            <div>{q.options.map((size, i) => {
              const chosen = draft.selected.includes(size);
              return <Button id={i === 0 ? "stories-selected" : undefined} variant="secondary" className="st-option" key={size}
                data-size={size} aria-pressed={chosen} onClick={() => edit({
                  selected: chosen ? draft.selected.filter(n => n !== size) : [...draft.selected, size],
                })}>
                {chosen && <span aria-hidden="true">✓</span>}{size}
              </Button>;
            })}</div>
          </fieldset>
          <fieldset id="story-direction" tabIndex={-1}
            aria-describedby={error?.field === "direction" ? "stories-feedback" : undefined}>
            <legend>{text("allowed")}</legend>
            <div>{(["add", "remove"] as const).map(action => <Button variant="secondary" id={"stories-" + action}
              key={action} aria-pressed={draft.direction === action} onClick={() => edit({ direction: action })}>
              <span aria-hidden="true">{draft.direction === action ? "✓" : action === "add" ? "+" : "−"}</span>{text(action)}
            </Button>)}</div>
          </fieldset>
        </div>
        <div className="st-fields">
          {(["change", "total"] as const).map(field => <TextField key={field} id={"stories-" + field} label={text(field)}
            aria-invalid={error?.field === field} maxLength={16} autoComplete="off" inputMode="numeric"
            aria-describedby={error?.field === field ? "stories-feedback" : "stories-zero"}
            value={draft[field]} onChange={event => edit({ [field]: event.currentTarget.value })} />)}
        </div>
        <p id="stories-zero">{text("zero")}</p>
        <div className="dv-actions">
          <Button type="submit" id="stories-check">{copy("check")}</Button>
          <Button variant="quiet" id="stories-reveal" onClick={() => edit({ worked: true }, "stories-feedback")}>
            {copy("show")}
          </Button>
        </div>
      </form>}
      <div role="status">
        {error && <p id="stories-feedback" tabIndex={-1} className="st-retry dv-retry">{text(error.status, q.start)}</p>}
        {disclosed && <p id="stories-feedback" tabIndex={-1} className={solved ? "st-success dv-ok" : "st-guided"}>
          {copy(solved ? "right" : "worked")}
        </p>}
      </div>
      {error && <Button id="stories-edit" variant="quiet" onClick={() => document.getElementById(correction)?.focus()}>
        {text("edit")}
      </Button>}
      {disclosed && <>
        <StorySolution q={q} />
        <Button id="stories-reset" variant="secondary" onClick={() => edit(blankStory, "stories-heading")}>{copy("again")}</Button>
      </>}
    </section>
    <div className="dv-nav">
      <Button variant="quiet" id="stories-prev" disabled={!index} onClick={() => go(storyRounds.move(book, index - 1))}>
        ← {copy("prev")}
      </Button>
      {index < (guided ? 2 : roundSize) - 1
        ? <Button variant="secondary" id="stories-next" onClick={() => go(storyRounds.move(book, index + 1))}>{copy("next")} →</Button>
        : !guided && <Button variant="secondary" id="stories-another" onClick={() => go(storyRounds.fresh(book))}>{copy("fresh")} →</Button>}
    </div>
  </div>;
}
