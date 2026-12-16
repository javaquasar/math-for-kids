import { useLayoutEffect, useState, useSyncExternalStore } from "react";
import { motion } from "motion/react";
import { arrange, factorPairs, frame, maxColumns, rowCounts, turn, type Rectangle } from "./math/arrays";
import { replaceDigit, type DigitView, type Place } from "./math/digits";
import { disclosed, numeralKey, rectangleKey } from "./learning/model-exposure";
import { models, practiceCards, startArray, startDigits, useModels, type Picture } from "./models-session";
import { PageLink, useStill } from "./navigation";
import { usePractice } from "./practice-session";
import { Button } from "./ui";
import { RectangleBoard } from "./ui/rectangle";
import "./models.css";

function watchMotion(notify: () => void) {
  const query = matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

// Animation never owns the result. Interruptions settle the latest committed step.
function useTransitionView(step: number, hasBefore: boolean) {
  const reduced = useSyncExternalStore(watchMotion,
    () => matchMedia("(prefers-reduced-motion: reduce)").matches, () => true);
  const still = useStill() || reduced;
  const [settled, setSettled] = useState(step);
  const moving = hasBefore && !still && step !== settled;
  useLayoutEffect(() => {
    const finish = () => setSettled(step);
    const timer = window.setTimeout(finish, moving ? 340 : 0);
    window.addEventListener("workbook-pause", finish);
    window.addEventListener("resize", finish);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("workbook-pause", finish);
      window.removeEventListener("resize", finish);
    };
  }, [step, moving]);
  return { still, moving };
}

function Actions({ id, reset, replay, compare, available, comparing }: {
  id: string; reset: () => void; replay: () => void; compare: () => void; available: boolean; comparing: boolean;
}) {
  const { runs } = usePractice();
  const { seen } = useModels();
  const card = practiceCards.find(c => c.id === id)!;
  const fresh = !runs[id] && card.cases.some(item => !disclosed(item.modelKeys, seen));
  return <div className="division-actions division-footer">
    <Button variant="secondary" onClick={reset}>Reset</Button>
    <Button variant="secondary" disabled={!available} onClick={replay}>Replay</Button>
    <Button variant="secondary" disabled={!available} aria-pressed={comparing} onClick={compare}>Compare</Button>
    <PageLink to={card.path} id="lab-card" fresh={fresh} className="wb-button journey-action" data-variant="primary">
      {runs[id] ? "Return to card" : fresh ? "Try a fresh card" : "Practise with help"}
      <span aria-hidden="true">→</span>
    </PageLink>
  </div>;
}

function Selector({ name, value, max, choose }: {
  name: string; value: number; max: number; choose: (value: number) => void;
}) {
  return <label className="wb-field">
    <span className="wb-field-label">{name}</span>
    <select className="wb-input" value={value} onChange={event => choose(Number(event.currentTarget.value))}>
      {Array.from({ length: max }, (_, i) => <option key={i}>{i + 1}</option>)}
    </select>
  </label>;
}

function count(n: number, word: string) {
  return n + " " + word + (n === 1 ? "" : "s");
}

function rectangleSummary(r: Rectangle) {
  const fit = r.exact ? "Exact fit" : r.spare ? r.spare + " spare" : r.missing + " missing";
  return count(r.supply, "tile") + ". " + count(r.rows, "row") + " of " + r.columns + ". " + fit + ".";
}

function identity(r: Rectangle) {
  return rectangleKey(r.supply, r.rows, r.columns);
}

function Rows({ rect }: { rect: Picture }) {
  return <details className="model-details">
    <summary>Count by row</summary>
    <ol>{rowCounts(rect).map(({ tiles, empty }, i) =>
      <li key={i}>Row {i + 1} · {count(tiles, "tile")}, {empty} empty</li>)}</ol>
    <p>{count(rect.spare, "tile")} outside</p>
  </details>;
}

export function ArraysLab() {
  const { array, setArray, remember } = useModels();
  const { proposal, current, checking, verified, pairs, before, step, compare } = array;
  const { supply, rows, columns } = proposal;
  const { still, moving } = useTransitionView(step, !!before);
  const copy = models.arrays;
  const changed = supply !== current.supply || rows !== current.rows || (checking && columns !== current.columns);
  const shown = verified ? current : frame(supply, rows, columns);
  const comparing = !!before && (compare ?? !!still);
  const turned = before && current.turned !== undefined && before.turned !== current.turned;
  const reason = current.missing ? copy.missing : current.spare ? (checking ? "The frame is full, with tiles left outside." : copy.spare)
    : turned ? copy.same : copy.exact;
  useLayoutEffect(() => {
    if (moving || !verified) return;
    const keys = [identity(current)];
    if (comparing && before) keys.push(identity(before));
    if (pairs) for (const [a, b] of factorPairs(current.supply)) keys.push(rectangleKey(current.supply, a, b));
    remember(keys);
  }, [current, before, moving, comparing, pairs, verified, remember]);

  function propose(choice: Partial<typeof proposal>) {
    setArray(old => ({ ...old, proposal: { ...old.proposal, ...choice } }));
  }

  function commit(rotate = false) {
    setArray(old => {
      const p = old.proposal;
      const next = rotate ? { ...turn(old.current), turned: !old.current.turned }
        : old.checking ? frame(p.supply, p.rows, p.columns) : arrange(p.supply, p.rows);
      if (!rotate && old.verified && identity(next) === identity(old.current) && old.current.rows === next.rows) return old;
      return { ...old, before: old.verified ? old.current : undefined, current: next,
        proposal: { supply: next.supply, rows: next.rows, columns: next.columns },
        verified: true, pairs: false, step: old.step + 1 };
    });
  }

  return <section className="division-lab" aria-label="Arrays lab" data-moving={moving}
    onKeyDown={event => {
      if (event.key === "Escape") propose({ supply: current.supply, rows: current.rows, columns: current.columns });
    }}>
    <div className="division-modes">
      {[false, true].map(mode => <Button key={String(mode)} aria-pressed={checking === mode}
        variant={checking === mode ? "primary" : "secondary"}
        onClick={() => { if (checking !== mode) setArray(startArray(mode)); }}>
        {mode ? "Check a frame" : "Arrange tiles"}
      </Button>)}
    </div>
    <p className="division-prompt">{checking ? copy.frame : !before && current.exact ? copy.turn : copy.tryRows}</p>
    <div className="journey-split division-layout">
      <div>
        <div data-testid="rectangle" data-supply={shown.supply} data-rows={shown.rows} data-columns={shown.columns}
          data-spare={verified ? shown.spare : undefined} data-missing={verified ? shown.missing : undefined}>
          <RectangleBoard key={step} rect={shown} from={moving ? before : undefined} empty={!verified} />
        </div>
        {verified && !moving && <>
          <p className="model-sum">{current.rows} × {current.columns} = {current.product}</p>
          <Rows rect={current} />
        </>}
      </div>
      <div className="division-panel">
        <div className="model-fields">
          <Selector name="Tiles" value={supply} max={36} choose={n =>
            propose({ supply: n, rows: checking ? rows : Math.min(rows, n) })} />
          <Selector name={checking ? "Frame rows" : "Rows"} value={rows} max={checking ? maxColumns(columns) : supply}
            choose={n => propose({ rows: n })} />
          {checking && <Selector name="Frame columns" value={columns} max={maxColumns(rows)}
            choose={n => propose({ columns: n })} />}
        </div>
        {checking && <p className="division-limits">Up to 36 places. Choose fewer columns for more rows.</p>}
        {changed && <p className="division-limits">Pending · {checking ? "Press Check fit" : "Press Arrange"} to update.</p>}
        <div className="division-actions">
          <Button onClick={() => commit()}>{checking ? "Check fit" : "Arrange"}</Button>
          {!checking && <>
            <Button variant="secondary" disabled={!current.exact || changed} onClick={() => commit(true)}>Turn array</Button>
            <Button variant="secondary" aria-expanded={pairs}
              onClick={() => setArray(old => ({ ...old, pairs: !old.pairs }))}>{pairs ? "Hide pairs" : "Show pairs"}</Button>
          </>}
        </div>
        <div role="status" aria-atomic="true" className="division-result">
          {!verified ? <strong>Will every place be full with no tiles left?</strong> : !moving && <>
            <strong>{rectangleSummary(current)}</strong>
            <p>{reason}</p>
            {!checking && !current.exact && <p>Use every tile to turn the array.</p>}
            {current.exact && <p>{current.rows} is a factor of {current.supply}. {current.supply} is a multiple of {current.rows}.</p>}
          </>}
        </div>
        {pairs && !moving && <div>
          <strong>Factor pairs of {current.supply}</strong>
          <ul className="model-pairs">{factorPairs(current.supply).map(([a, b]) =>
            <li key={a}>{a} × {b}</li>)}</ul>
        </div>}
      </div>
    </div>
    {comparing && !moving && <div className="model-comparison">
      {[before, current].map((r, i) => <div key={i}>
        <strong>{i ? "Now" : "Before"}</strong>
        <RectangleBoard rect={r} scaleWith={i ? before : current} />
        <p>{rectangleSummary(r)}</p>
      </div>)}
    </div>}
    <Actions id={copy.card} available={!!before} comparing={comparing}
      reset={() => setArray(startArray(checking))}
      replay={() => setArray(old => ({ ...old, step: old.step + 1, compare: still ? true : old.compare }))}
      compare={() => setArray(old => ({ ...old, compare: !(old.compare ?? !!still) }))} />
  </section>;
}

const places: Place[] = ["hundreds", "tens", "ones"];
function addition(view: DigitView) {
  return view.digits.join(" + ") + " = " + view.sum;
}

function groups(n: number, remainder: number) {
  return count(n, "group") + " of 3, " + remainder + " left.";
}

function DigitBoard({ view, place, from }: { view: DigitView; place: Place; from?: DigitView }) {
  const moving = !!from;
  const visible = places.slice(-view.digits.length);
  return <div className="division-board model-digits" data-testid="numeral"
    data-value={view.value} data-sum={view.sum} data-remainder={view.remainder}>
    <div className="model-places" role="img" aria-label={String(view.value)}>
      {places.map(p => <div key={p} data-active={p === place} data-empty={!visible.includes(p)}>
        {from && from[p] !== view[p] && places.slice(-from.digits.length).includes(p) &&
          <motion.span data-outgoing="" aria-hidden="true" initial={{ y: 0, opacity: 1 }}
            animate={{ y: 12, opacity: 0 }} transition={{ duration: 0.14 }}>{from[p]}</motion.span>}
        {visible.includes(p) && <motion.span
          initial={from && from[p] !== view[p] ? { y: -12, opacity: 0 } : false}
          animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1, duration: 0.18 }}>{view[p]}</motion.span>}
      </div>)}
    </div>
    <div className="model-sum" role="math" aria-label={moving ? "Adding digits" : addition(view)}>
      {visible.map((p, i) => <span key={p}>{i > 0 && " + "}<b data-active={place === p}>{view[p]}</b></span>)}
      <span> = {moving ? "…" : view.sum}</span>
    </div>
    <div className="model-groups" aria-hidden="true">
      {!moving && Array.from({ length: view.sumGroups }, (_, i) => <span key={i}>●●●</span>)}
      {!moving && view.remainder > 0 && <span className="model-loose">{"●".repeat(view.remainder)}</span>}
    </div>
  </div>;
}

export function DigitsLab() {
  const { number, setNumber, remember } = useModels();
  const { current, place, step, before, compare } = number;
  const { still, moving } = useTransitionView(step, !!before);
  const copy = models.digits;
  const comparing = !!before && (compare ?? !!still);
  const prompt = current.value === copy.value ? copy.first : current.value === 142 ? copy.next
    : current.hundreds === 1 && current.ones === 2 ? copy.tryThree : copy.free;
  useLayoutEffect(() => {
    if (moving) return;
    const keys = [numeralKey(current.value)];
    if (comparing && before) keys.push(numeralKey(before.value));
    remember(keys);
  }, [current, before, moving, comparing, remember]);

  function change(digit: number) {
    setNumber(old => {
      if (digit === old.current[old.place]) return old;
      const next = replaceDigit(old.current.value, old.place, digit);
      return { ...old, current: next, before: old.current, step: old.step + 1 };
    });
  }

  return <section className="division-lab" aria-label="Digits lab" data-moving={moving}>
    <p className="division-prompt">{prompt}</p>
    <div className="journey-split division-layout">
      <div>
        <DigitBoard key={step} view={current} place={place} from={moving ? before : undefined} />
        <p className="model-rule">{copy.rule}</p>
        {before && before.ones === current.ones && <p className="division-limits">{copy.same}</p>}
      </div>
      <div className="division-panel">
        <div className="division-actions">
          {places.map(p => <Button key={p} aria-pressed={p === place} variant={p === place ? "primary" : "secondary"}
            onClick={() => setNumber(old => ({ ...old, place: p }))}>{p[0].toUpperCase() + p.slice(1)}</Button>)}
        </div>
        <div className="model-keypad">
          {Array.from({ length: 10 }, (_, i) => <Button key={i} variant="secondary" aria-pressed={current[place] === i}
            onClick={() => change(i)}>{i}</Button>)}
        </div>
        <div role="status" aria-atomic="true" className="division-result">
          {!moving && <>
            <p>{count(current.hundreds, "hundred")}, {count(current.tens, "ten")}, {count(current.ones, "one")}.</p>
            <strong>{current.value} {current.divisible ? "is" : "is not"} divisible by 3.</strong>
            <p>Sum {current.sum} · {groups(current.sumGroups, current.remainder)}</p>
            <p>Number {current.value} · {groups(current.groups, current.remainder)}</p>
          </>}
        </div>
      </div>
    </div>
    {comparing && !moving && <div className="model-comparison">
      {[before, current].map((view, i) => <div key={i}>
        <strong>{i ? "Now" : "Before"}</strong>
        <p className="model-number">{view.value}</p>
        <p>{addition(view)}</p>
        <p>{view.remainder} left when divided by 3</p>
      </div>)}
    </div>}
    <Actions id={copy.card} available={!!before} comparing={comparing}
      reset={() => setNumber(startDigits())}
      replay={() => setNumber(old => ({ ...old, step: old.step + 1, compare: still ? true : old.compare }))}
      compare={() => setNumber(old => ({ ...old, compare: !(old.compare ?? !!still) }))} />
  </section>;
}
