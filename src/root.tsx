import "./divisibility-loader";
import { LearnerSession } from "./learner";
import "./today.css";
import { LanguageProvider } from "./language";
import { ModelsSession } from "./models-session";
import "@fontsource-variable/nunito";
import type { ReactNode } from "react";
import { Links, Meta, Outlet, Scripts } from "react-router";
import { PatternSession } from "./pattern-preview";
import { WorkbookSession } from "./navigation";
import { WorkbookReleaseUpdate } from "./workbook-release-update";
import "./ui/workbook.css";
import "./workbook.css";
import "./pattern-preview.css";
import "./journey.css";
import "./card.css";
import "./inventory.css";
import "./language.css";
import "./problems.css";
import "./progress.css";
import { DivisionSession } from "./division-session";
import { PracticeSession } from "./practice-session";
import { CardSession } from "./card-session";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Math for Kids</title>
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

export function HydrateFallback() {
  return (
    <main className="workbook">
      <p className="workbook-loading" role="status">…</p>
    </main>
  );
}

export default function App() {
  return <LanguageProvider><LearnerSession><WorkbookSession><PatternSession><CardSession><DivisionSession>
    <WorkbookReleaseUpdate />
    <PracticeSession><ModelsSession><Outlet /></ModelsSession></PracticeSession>
  </DivisionSession></CardSession></PatternSession></WorkbookSession></LearnerSession></LanguageProvider>;
}
