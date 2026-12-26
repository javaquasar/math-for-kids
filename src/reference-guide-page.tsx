import type { ReactNode } from "react";
import { useLanguage } from "./language";
import { useOrigin } from "./navigation";
import { WorkbookBackLink, WorkbookLayout } from "./workbook-layout";

export function ReferenceGuidePage({ children, caller }: {
  children: (back: string | undefined) => ReactNode;
  caller?: { path: string; label: string };
}) {
  const { t, workbook: { paths } } = useLanguage();
  const origin = useOrigin();
  const fromCaller = caller && origin === caller.path;
  const back = fromCaller ? caller.path : origin === paths.learn || origin === "/reference" ? origin : undefined;
  const place = fromCaller ? caller.label : t(back === paths.learn ? "Learn" : "Terms and rules");
  return <WorkbookLayout section="learn">
    <div className="card-tools">
      <WorkbookBackLink to={back ?? "/reference"} place={place} />
    </div>
    {children(back)}
  </WorkbookLayout>;
}
