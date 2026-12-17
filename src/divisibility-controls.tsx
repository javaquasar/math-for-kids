import type { ReactNode } from "react";
import { useLanguage } from "./language";
import { wording } from "./content/divisibility-copy";

export function Setting({ label, selected, children }: { label: string; selected: string; children: ReactNode }) {
  // At high text zoom the native select clips its value. Keep the actual
  // select as the control, with a wrapping visual label in the same cell.
  return <label>{label}<span className="dv-field">
    {children}
    <span className="wb-input" aria-hidden="true">{selected}</span>
  </span></label>;
}

export function Digits({ text, selected, suffix }: { text: string; selected?: number; suffix: number }) {
  const { locale } = useLanguage();
  const gap = wording(locale)("gap");
  const tiles = Array.from(text, c => c === "?" ? String(selected ?? gap) : c);
  return <div className="dv-numeral" role="img" aria-label={tiles.join(" ")}>
    {Array.from(text, (c, i) => <span key={i} aria-hidden="true"
      className={c === "?" ? "dv-slot" : i >= text.length - suffix ? "dv-tail" : undefined}>
      {c === "?" ? selected ?? "?" : c}</span>)}
  </div>;
}
