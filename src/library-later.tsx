import { libraryLaterCue, libraryLaterWords } from "./content/library-later-copy";
import type { Locale } from "./content/publication";
import { Button } from "./ui";
import "./library-later.css";

export function LibraryLaterCard({ locale, id, open, remove }: {
  locale: Locale; id: string; open: () => void; remove: () => void;
}) {
  const copy = libraryLaterWords(locale);
  return <section className="library-later-card" id="library-later-card" aria-labelledby="library-later-heading">
    <h3 id="library-later-heading">{copy.next(id)}</h3>
    <p id="library-later-cue">{libraryLaterCue(locale, id)}</p>
    <div className="library-later-actions">
      <Button id="library-later-open" variant="secondary" onClick={open}>
        {copy.open(id)} <span aria-hidden="true">→</span>
      </Button>
      <Button id="library-later-remove" variant="quiet" onClick={remove}>{copy.remove}</Button>
    </div>
  </section>;
}

export function LibraryLaterOptions({ locale, target, saved, save, remove }: {
  locale: Locale; target: string; saved?: string; save: () => void; remove: (id: string) => void;
}) {
  const copy = libraryLaterWords(locale);
  const showSave = saved !== target;
  return <div className="library-later-options">
    <p id="library-later-scope">{copy.scope}</p>
    <p id="library-later-case-status" role="status" aria-atomic="true">{saved ? copy.saved(saved) : ""}</p>
    {saved === target && <p id="library-later-case-cue">{libraryLaterCue(locale, target)}</p>}
    <div className="library-later-actions">
      {showSave && <Button id={saved ? "library-later-replace" : "library-later-save"} variant="secondary"
        aria-describedby="library-later-scope"
        onClick={save}>
        {saved ? copy.replace(saved, target) : copy.save(target)}
      </Button>}
      {saved && <Button id="library-later-case-remove" variant="quiet" onClick={() => remove(saved)}>{copy.remove}</Button>}
    </div>
  </div>;
}
