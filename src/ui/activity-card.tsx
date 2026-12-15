import type { ReactNode, Ref } from "react";

type ActivityCardProps = {
  marker: string;
  title: string;
  question: string;
  illustration: ReactNode;
  children: ReactNode;
  actions: ReactNode;
  headingRef?: Ref<HTMLHeadingElement>;
};

export function ActivityCard({
  marker,
  title,
  question,
  illustration,
  children,
  actions,
  headingRef,
}: ActivityCardProps) {
  return (
    <article className="wb-activity">
      <header className="wb-activity-header">
        <p className="wb-activity-marker">{marker}</p>
        <h1 className="wb-activity-title" ref={headingRef} tabIndex={-1}>{title}</h1>
        <p className="wb-activity-question">{question}</p>
      </header>
      <div className="wb-activity-regions">
        <div className="wb-activity-figure">{illustration}</div>
        <div className="wb-activity-response">
          {children}
          <div className="wb-activity-actions">{actions}</div>
        </div>
      </div>
    </article>
  );
}
