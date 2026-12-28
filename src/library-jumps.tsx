import type { libraryJumpsWords } from "./content/library-jumps-copy";
import type { LibraryJumpsAction, viewLibraryJumps } from "./learning/library-jumps";
import { Button } from "./ui";
import "./library-jumps.css";

type View = ReturnType<typeof viewLibraryJumps>;
type Copy = ReturnType<typeof libraryJumpsWords>;

const axisY = 62;
const positionX = (position: number) => 16 + 20 * position;

function JumpLine({ view, copy }: { view: View; copy: Copy }) {
  const { distance, jumps, maximum, relation, target } = view;
  const targetX = positionX(target);
  const endX = positionX(distance);
  const ticks = Array.from({ length: maximum + 1 }, (_, index) => index);
  const stops = [0, ...jumps.map(jump => jump.to)].join(", ");

  return <figure className="library-jumps-figure">
    <svg className="library-jumps-axis" viewBox={`0 0 ${positionX(maximum) + 16} 94`} focusable="false" aria-hidden="true">
      <path className="library-jumps-target-line" d={`M${targetX} 11V${axisY + 9}`} />
      <line className="library-jumps-axis-line" x1={positionX(0)} x2={positionX(maximum)} y1={axisY} y2={axisY} />
      {ticks.map(tick => <g key={tick}>
        <line className="library-jumps-axis-line" x1={positionX(tick)} x2={positionX(tick)}
          y1={axisY - 3} y2={axisY + (tick % 4 === 0 ? 6 : 3)} />
        {tick % 4 === 0 && <text x={positionX(tick)} y={axisY + 23}>{tick}</text>}
      </g>)}
      {jumps.map(({ length, from, to }) => {
        const start = positionX(from);
        const end = positionX(to);
        const top = axisY - (length * 15 + 10);
        return <path key={from} className="library-jumps-arc" data-jump-length={length} data-from={from} data-to={to}
          d={`M${start} ${axisY} Q${(start + end) / 2} ${top} ${end} ${axisY}`} />;
      })}
      <rect className="library-jumps-target-marker" x={targetX - 5} y={axisY - 5}
        width="10" height="10" transform={`rotate(45 ${targetX} ${axisY})`} />
      <circle className="library-jumps-end" cx={endX} cy={axisY} r={relation === "at" ? 3.75 : 5} />
    </svg>
    <figcaption className="library-jumps-status" id="library-jumps-status" role="status" aria-atomic="true"
      data-distance={distance} data-relation={relation}>
      <strong className="library-jumps-distance">{copy.distance(distance)}</strong>{" "}
      <span className="library-jumps-target">{copy.target(target)}</span>{" "}
      <span className="library-jumps-relation">{copy.relation[relation]}</span>{" "}
      <span className="library-jumps-stops" id="library-jumps-stops"><strong>{copy.stops}</strong>{" "}{stops}</span>
    </figcaption>
  </figure>;
}

export function LibraryJumps({ view, copy, edit }: {
  view: View; copy: Copy; edit: (action: LibraryJumpsAction) => void;
}) {
  return <div className="library-jumps" data-library-model="jumps">
    <Button id="library-jumps-toggle" variant="secondary" aria-expanded={view.open}
      aria-controls={view.open ? "library-jumps" : undefined} onClick={() => edit({ kind: "toggle" })}>
      {view.open ? copy.close : copy.open}
    </Button>
    {view.open && <section id="library-jumps" className="library-jumps-panel" aria-label={copy.open}>
      <p className="library-jumps-guide">{copy.guide}</p>
      <table className="library-jumps-table">
        <caption>{copy.table}</caption>
        <colgroup /><colgroup span={3} />
        <thead><tr>
          <th scope="col"><span className="sr-only">{copy.length}</span></th>
          <th scope="colgroup" colSpan={3}><span className="sr-only">{copy.count}</span></th>
        </tr></thead>
        <tbody>
          {view.rows.map(({ length, count, limit }) => <tr key={length}>
            <th scope="row"><span className="library-jumps-chip" data-jump-length={length}>{length}</span></th>
            <td><Button id={"library-jump-remove-" + length} variant="secondary" aria-label={copy.remove(length)}
              aria-disabled={count === 0} onClick={count > 0 ? () => edit({ kind: "change", length, step: -1 }) : undefined}>−</Button></td>
            <td><span className="sr-only">{copy.chosen(count, limit)}</span>
              <span className="library-jumps-count" aria-hidden="true" data-count={count}>{count}<small>/{limit}</small></span></td>
            <td><Button id={"library-jump-add-" + length} variant="secondary" aria-label={copy.add(length)}
              aria-disabled={count === limit} onClick={count < limit ? () => edit({ kind: "change", length, step: 1 }) : undefined}>+</Button></td>
          </tr>)}
        </tbody>
      </table>
      <JumpLine view={view} copy={copy} />
      <div className="library-jumps-actions">
        <Button id="library-jumps-undo" variant="secondary" aria-disabled={!view.canUndo}
          onClick={view.canUndo ? () => edit({ kind: "undo" }) : undefined}>{copy.undo}</Button>
        <Button id="library-jumps-reset" variant="quiet" onClick={() => edit({ kind: "reset" })}>{copy.reset}</Button>
      </div>
    </section>}
  </div>;
}
