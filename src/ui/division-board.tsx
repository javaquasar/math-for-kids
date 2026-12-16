import { useEffect, useId } from "react";
import { motion } from "motion/react";
import { useLanguage } from "../language";
import type { Board } from "../math/division";
import type { Work, Move } from "../division-session";
import { Button } from "./controls";

type Point = { x: number; y: number; size: number };
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

function positions(board: Board) {
  const columns = board.plates === 4 ? 2 : Math.min(3, board.plates);
  const rows = Math.ceil(board.plates / columns);
  const radius = columns === 1 ? 106 : board.plates === 2 ? 87 : 68;
  const stride = 2 * radius + 25;
  const plates = board.counts.map((count, i) => {
    const row = Math.floor(i / columns);
    const length = Math.min(columns, board.plates - row * columns);
    const x = 240 + (i % columns - (length - 1) / 2) * (480 / columns);
    const y = 12 + radius + row * stride;
    const across = Math.ceil(Math.sqrt(count));
    const step = Math.min(46, radius * 1.31 / Math.max(1, across));
    const fruit = range(count).map(j => {
      const line = Math.floor(j / across);
      const width = Math.min(across, count - line * across);
      return {
        x: x + (j % across - (width - 1) / 2) * step,
        y: y + (line - (Math.ceil(count / across) - 1) / 2) * step,
        size: step * 0.43,
      };
    });
    return { x, y, radius, count, fruit };
  });
  const top = 14 + rows * stride;
  const loose = range(board.loose).map(i => {
    const row = Math.floor(i / 8);
    const length = Math.min(8, board.loose - row * 8);
    return { x: 240 + (i % 8 - (length - 1) / 2) * 50, y: top + 39 + row * 48, size: 20 };
  });
  const width = Math.max(130, Math.min(8, board.loose) * 50 + 34);
  const height = 28 + Math.max(1, Math.ceil(board.loose / 8)) * 48;
  // Order by round so already distributed fruit stay on their original plates.
  const fruit = range(Math.max(...board.counts))
    .flatMap(row => plates.flatMap(p => p.fruit[row] ?? [])).concat(loose);
  return { plates, fruit, loose, top, width, height };
}

// Preserve each plate's own fruit. A manual give moves the selected last loose
// orange. Taking one back appends it to the loose group. A round moves one per plate.
function manualOrigins(start: ReturnType<typeof positions>, end: ReturnType<typeof positions>) {
  const available = [...start.loose];
  const returned: Point[] = [];
  const plates = end.plates.map(({ count }, i) => {
    const prior = start.plates[i].fruit;
    returned.push(...prior.slice(count));
    return range(count).map(index => prior[index] ?? available.pop()!);
  });
  return range(Math.max(...plates.map(group => group.length)))
    .flatMap(row => plates.flatMap(group => group[row] ?? [])).concat(available, returned);
}

function transform({ x, y, size }: Point) {
  return `translate(${x}px, ${y}px) scale(${size / 20})`;
}

export function DivisionBoard({ board, from, badges, selected = false, act }: {
  board: Board; from?: Board; badges: boolean; selected?: boolean; act?: (action: Move) => void;
}) {
  const { t } = useLanguage();
  const orange = useId();
  const end = positions(board);
  const { plates, fruit, top, width, height } = end;
  const start = from && positions(from);
  const fullRound = from && board.plates === from.plates && board.total === from.total + 1 && board.loose === 0;
  const previous = fullRound ? positions({ ...from, loose: from.loose + 1, total: board.total }) : start;
  const origins = !badges && start ? manualOrigins(start, end) : previous?.fruit;
  return (
    <div className="division-board" data-testid="division-board" data-total={board.total}
      data-plates={board.plates} data-loose={board.loose}>
      <svg viewBox={`0 0 480 ${top + height + 18}`} aria-hidden="true">
        <defs>
          <g id={orange}>
            <circle r="19" fill="#ffb041" stroke="#984316" strokeWidth="1.7" />
            <path d="M-17 3Q-4 21 17 2Q13 17 0 18T-17 3" fill="#f58929" />
            <path d="M-13 -2Q-12 -9 -6 -11" fill="none" stroke="#fff1a7" strokeWidth="3.6" strokeLinecap="round" />
            <path d="M-1 -16Q2 -28 15 -21Q11 -14 -1 -16Z" fill="#40af6f" stroke="#176748" strokeWidth="1.5" />
            <circle cx="7" cy="8" r="1.4" fill="#cc661b" />
            <circle cx="11" cy="5" r="1" fill="#cc661b" />
          </g>
        </defs>
        {plates.map(({ x, y, radius, count }, index) => (
          <g key={index} data-count={count} transform={`translate(${x} ${y})`}>
            <circle cy="4" r={radius} fill="#b3daca" />
            <circle r={radius} stroke="#38816c" fill="#fffefb" strokeWidth="3" />
            <circle r={radius - 10} stroke="#a9e3ce" strokeWidth="2.5" fill="#ecfbf6" />
            {(!badges || !from) && <>
              <circle cy={radius} r={badges ? 16 : 19} fill={badges ? "#126950" : "#3e45ae"} />
              <text y={radius + 7}>{badges ? count : t("labPlateMarker", { n: index + 1 })}</text>
            </>}
          </g>
        ))}
        <rect x={240 - width / 2} y={top} width={width} height={height} rx="34"
          stroke="#944d16" strokeWidth="2.5" strokeDasharray="9 6" fill="#fff1ca" />
        {badges && !from && <g transform={`translate(${240 + width / 2} ${top + height / 2})`}>
          <circle r="17" fill="#8a460f" /><text y="7">{board.loose}</text>
        </g>}
        {fruit.map((point, i) => {
          const origin = origins?.[i];
          const target = transform(point);
          const mark = <use href={"#" + orange} />;
          if (!from) return <g key={i} style={{ transform: target }}>{mark}</g>;
          return <motion.g key={i} style={{ transformOrigin: "0 0", transformBox: "view-box" }}
            initial={{ transform: origin ? transform(origin) : target, opacity: i >= from.total ? 0 : 1 }}
            animate={{ transform: target, opacity: 1 }}
            transition={{ duration: fullRound ? 0.24 : 0.3, delay: fullRound ? 0.08 : 0,
              opacity: { duration: 0.07 } }}>{mark}</motion.g>;
        })}
        {selected && board.loose > 0 && <circle cx={fruit.at(-1)!.x} cy={fruit.at(-1)!.y} r="24"
          stroke="#3e45ae" strokeWidth="4" fill="none" />}
        {act && board.loose > 0 && <rect className="division-target" data-target="loose"
          x={240 - width / 2} y={top} width={width} height={height} rx="34"
          onClick={() => act({ type: "select" })} />}
        {act && selected && plates.map(({ x, y, radius }, plate) => (
          <circle key={plate} className="division-target" data-target={"plate-" + (plate + 1)}
            cx={x} cy={y} r={radius} onClick={() => act({ type: "give", plate })} />
        ))}
      </svg>
      {!from && <ol className="division-counts" aria-label={t("labOrangeCounts")}>
        {board.counts.map((count, i) => <li key={i}>{t("labPlateHas", {
          n: i + 1, oranges: t("labOrangeCount", { count }),
        })}</li>)}
        <li>{t("labLooseOrangeCount", { count: board.loose })}.</li>
      </ol>}
    </div>
  );
}

export function ManualControls({ work, act, disabled = false }: {
  work: Work; act: (action: Move) => void; disabled?: boolean;
}) {
  const { t, workbook: { division: { copy } } } = useLanguage();
  const { board, selected } = work;
  useEffect(() => {
    if (!selected || disabled) return;
    function cancel(event: KeyboardEvent) {
      if (event.key === "Escape" && !event.defaultPrevented && !document.querySelector('[role="dialog"]')) {
        act({ type: "cancel" });
      }
    }
    window.addEventListener("keydown", cancel);
    return () => window.removeEventListener("keydown", cancel);
  }, [selected, disabled, act]);
  return <div className="division-manual">
    <Button variant="secondary" aria-pressed={selected} aria-disabled={disabled || !board.loose}
      onClick={() => !disabled && board.loose > 0 && act({ type: "select" })}>{t("labSelectOrange")}</Button>
    <p>{selected ? copy.selected : copy.manual}</p>
    <div className="division-plates">
      {board.counts.map((count, plate) => (
        <div key={plate}>
          <span>{t("labPlate", { n: plate + 1 })}</span>
          <div className="division-step">
            <Button variant="secondary" aria-label={t("labTakePlate", { n: plate + 1 })}
              aria-disabled={disabled || !count} onClick={() => !disabled && count > 0 && act({ type: "take", plate })}>−</Button>
            <strong>{count}</strong>
            <Button variant="secondary" aria-label={t("labGivePlate", { n: plate + 1 })}
              aria-disabled={disabled || !selected} onClick={() => !disabled && selected && act({ type: "give", plate })}>+</Button>
          </div>
        </div>
      ))}
    </div>
  </div>;
}
