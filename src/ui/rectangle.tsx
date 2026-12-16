import { motion } from "motion/react";
import { useLanguage } from "../language";
import type { Picture } from "../models-session";

function layout(rect: Picture) {
  const tray = Math.min(9, rect.spare);
  return {
    width: Math.max(rect.columns, tray + (tray ? 1 : 0)),
    height: rect.rows + (tray ? 1 + Math.ceil(rect.spare / tray) : 0),
    tray,
  };
}

function point(rect: Picture, id: number, width: number, height: number) {
  const box = layout(rect);
  const outside = id >= rect.product;
  const index = outside ? id - rect.product : id;
  const across = outside ? box.tray : rect.columns;
  const column = !outside && rect.turned ? Math.floor(index / rect.rows) : index % across;
  const row = !outside && rect.turned ? index % rect.rows : Math.floor(index / across);
  return {
    x: (width - across) / 2 + column,
    y: (height - box.height) / 2 + row + (outside ? rect.rows + 0.75 : 0),
  };
}

export function RectangleBoard({ rect, from, empty, scaleWith }: {
  rect: Picture; from?: Picture; empty?: boolean; scaleWith?: Picture;
}) {
  const { t } = useLanguage();
  const box = layout(rect);
  const other = layout(scaleWith ?? from ?? rect);
  const width = Math.max(8, box.width, other.width);
  const height = Math.max(5, box.height, other.height);
  const slots = empty ? rect.product : Math.max(rect.product, rect.supply);
  const label = t("labFrameDimensions", {
    description: empty ? t("labEmptyFrame") : t("labTileCount", { count: rect.supply }),
    rows: t("labRowCount", { count: rect.rows }),
    columns: t("labColumnCount", { count: rect.columns }),
  });
  const offset = (height - box.height) / 2;
  const transform = (picture: Picture, id: number) => {
    const { x, y } = point(picture, id, width, height);
    return "translate(" + x * 40 + "px, " + y * 40 + "px)";
  };

  return <div className="division-board model-board">
    <svg role="img" aria-label={label} viewBox={[-10, -10, width * 40 + 20, height * 40 + 20].join(" ")}>
      {box.tray > 0 && !empty && <rect className="model-tray" x={(width - box.tray) * 20 - 7}
        y={(offset + rect.rows + 0.75) * 40 - 7} width={box.tray * 40 + 14}
        height={(box.height - rect.rows - 1) * 40 + 14} rx="10" />}
      {Array.from({ length: slots }, (_, id) => {
        const target = transform(rect, id);
        if (empty || id >= rect.supply) return <rect key={id} x="3" y="3" width="34" height="34"
          rx="6" className="model-hole" style={{ transform: target }} />;
        const tile = <g className={id >= rect.product ? "model-extra" : "model-tile"}>
          <rect x="2" y="4" width="36" height="35" rx="7" fill="currentColor" />
          <rect x="3" y="2" width="34" height="33" rx="6" stroke="currentColor" strokeWidth="2" />
          <path d="M9 10V9Q9 8 11 8H28" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".65" />
        </g>;
        if (!from) return <g key={id} style={{ transform: target }}>{tile}</g>;
        const present = id < from.supply;
        return <motion.g key={id} style={{ transformOrigin: "0 0", transformBox: "view-box" }}
          initial={{ transform: present ? transform(from, id) : target, opacity: present ? 1 : 0 }}
          animate={{ transform: target, opacity: 1 }} transition={{ duration: 0.29 }}>{tile}</motion.g>;
      })}
    </svg>
  </div>;
}
