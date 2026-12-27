import type { ReactNode } from "react";
import type { LibraryRelatedCase } from "./content/library-related";
import type { Locale } from "./content/publication";
import { Button } from "./ui";

const words = {
  en: {
    title: "Compare the rules",
    challengeTitle: "Take the next step",
    starterTitle: "Start with a simpler example",
    challenge: (id: string) => `Try challenge ${id}`,
    starter: (id: string) => `Try first step ${id}`,
    try: (id: string) => `Try problem ${id}`,
    back: (id: string) => `Back to problem ${id}`,
  },
  uk: {
    title: "Порівняй правила",
    challengeTitle: "Зроби наступний крок",
    starterTitle: "Почни з простішого прикладу",
    challenge: (id: string) => `Спробуй складнішу задачу ${id}`,
    starter: (id: string) => `Спробуй перший крок ${id}`,
    try: (id: string) => `Спробуй задачу ${id}`,
    back: (id: string) => `Назад до задачі ${id}`,
  },
  ru: {
    title: "Сравни правила",
    challengeTitle: "Сделай следующий шаг",
    starterTitle: "Начни с примера попроще",
    challenge: (id: string) => `Попробуй задачу посложнее ${id}`,
    starter: (id: string) => `Попробуй первый шаг ${id}`,
    try: (id: string) => `Попробуй задачу ${id}`,
    back: (id: string) => `Назад к задаче ${id}`,
  },
};

export function LibraryRelatedBack({ locale, id, onClick }: { locale: Locale; id: string; onClick: () => void }) {
  return <Button id="library-related-back" variant="secondary" onClick={onClick}>
    <span aria-hidden="true">←</span> {words[locale].back(id)}
  </Button>;
}

export function LibraryRelatedCaseView({ related, locale, comparing, onClick, laterOptions }: {
  related: LibraryRelatedCase; locale: Locale; comparing: boolean; onClick: () => void; laterOptions?: ReactNode;
}) {
  const copy = words[locale];
  const direction = related.kind === "foundation" ? related.direction : undefined;
  const title = direction === "challenge" ? copy.challengeTitle : direction === "starter" ? copy.starterTitle : copy.title;
  const action = direction ? copy[direction] : copy.try;
  return <section className="library-related" data-library-related="" data-related-kind={related.kind}
    aria-labelledby="library-related-heading">
    <h3 id="library-related-heading">{title}</h3>
    <p>{related.contrast}</p>
    <p>{related.reflection}</p>
    <Button id="library-related-open" variant="secondary" onClick={onClick}>
      {comparing ? <><span aria-hidden="true">←</span> {copy.back(related.id)}</>
        : <>{action(related.id)} <span aria-hidden="true">→</span></>}
    </Button>
    {laterOptions}
  </section>;
}
