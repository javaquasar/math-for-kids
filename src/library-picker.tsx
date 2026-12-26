import type { ReactNode } from "react";

export function LibraryPicker({ caption, children }: { caption: string; children: ReactNode }) {
  return <span className="library-filter-picker">
    {children}
    <span className="library-filter-caption" aria-hidden="true">{caption}</span>
  </span>;
}
