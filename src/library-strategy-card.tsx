import { Fragment, useRef, useState } from "react";
import type { LibraryStrategyCard } from "./content/library-strategy-cards";
import type { Locale } from "./content/publication";
import { Button } from "./ui";
import "./library-strategy-card.css";

const words = {
  en: {
    toggle: "Strategy card", example: "Worked example", transfer: "Try it",
    show: "Show explanation", hide: "Hide explanation", close: "Close strategy card",
  },
  uk: {
    toggle: "Картка стратегії", example: "Приклад із поясненням", transfer: "Спробуй",
    show: "Показати пояснення", hide: "Сховати пояснення", close: "Закрити картку стратегії",
  },
  ru: {
    toggle: "Карточка стратегии", example: "Пример с объяснением", transfer: "Попробуй",
    show: "Показать объяснение", hide: "Скрыть объяснение", close: "Закрыть карточку стратегии",
  },
} satisfies Record<Locale, Record<string, string>>;

type Figure = LibraryStrategyCard["example"]["figure"];

function Dots({ count, loose }: { count: number; loose?: boolean }) {
  return <span className="library-strategy-dots" data-loose={loose || undefined}>
    {Array.from({ length: count }, (_, index) => <span key={index} />)}
  </span>;
}

function StrategyPicture({ figure }: { figure: Figure }) {
  return <div className="library-strategy-figure" role="img" aria-label={figure.description}>
    <div data-strategy-figure={figure.kind} aria-hidden="true">
      {figure.kind === "reverse" && figure.numbers.map((number, index) => <Fragment key={index}>
        {index > 0 && <span className="library-strategy-arrow">
          <span>{figure.operations[index - 1]}</span><span className="library-strategy-direction">→</span>
        </span>}
        <span className="library-strategy-number">{number}</span>
      </Fragment>)}
      {figure.kind === "pairs" && figure.pairs.map((pair, index) => <span key={index} className="library-strategy-pair">
        {pair.map(shape => <span key={shape} className="library-strategy-shape" data-shape={shape} />)}
      </span>)}
      {figure.kind === "always" && figure.rows.map(({ total, pairs, threes, loose }) =>
        <div key={total} className="library-strategy-grouping">
          <strong className="library-strategy-number">{total}</strong>
          <div className="library-strategy-group-row">
            <strong>{figure.labels.pairs}</strong>
            <div className="library-strategy-groups">{pairs.map((size, index) => <Dots key={index} count={size} />)}</div>
          </div>
          <div className="library-strategy-group-row">
            <strong>{figure.labels.threes}</strong>
            <div className="library-strategy-groups">{threes.map((size, index) => <Dots key={index} count={size} />)}</div>
            {loose > 0 && <div className="library-strategy-loose">
              {figure.labels.loose} <Dots count={loose} loose />
            </div>}
          </div>
        </div>)}
    </div>
  </div>;
}

export function LibraryStrategyCardView({ card, locale, trail }: {
  card: LibraryStrategyCard; locale: Locale; trail?: boolean;
}) {
  const copy = words[locale];
  const [open, setOpen] = useState(false);
  const [explanation, setExplanation] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const Title = trail ? "h4" : "h3";
  const Subtitle = trail ? "h5" : "h4";

  function close() {
    setOpen(false);
    setExplanation(false);
    opener.current?.focus();
  }

  return <div className="library-strategy-card" data-library-strategy=""
    onKeyDown={event => {
      if (open && event.key === "Escape") {
        event.preventDefault();
        close();
      }
    }}>
    <Button ref={opener} id="library-strategy-toggle" variant="secondary" aria-expanded={open}
      aria-controls={open ? "library-strategy-panel" : undefined} onClick={open ? close : () => setOpen(true)}>
      <span>{copy.toggle}</span><span aria-hidden="true">{open ? "−" : "+"}</span>
    </Button>
    {open && <section id="library-strategy-panel" aria-labelledby="library-strategy-title">
      <Title id="library-strategy-title">{card.title}</Title>
      <p className="library-strategy-guide">{card.guide}</p>
      <section className="library-strategy-example" aria-labelledby="library-strategy-example-title">
        <Subtitle id="library-strategy-example-title">{copy.example}</Subtitle>
        <p>{card.example.prompt}</p>
        <StrategyPicture figure={card.example.figure} />
        <p>{card.example.explanation}</p>
      </section>
      <section className="library-strategy-transfer" aria-labelledby="library-strategy-transfer-title">
        <Subtitle id="library-strategy-transfer-title">{copy.transfer}</Subtitle>
        <p>{card.transfer.prompt}</p>
        <Button id="library-strategy-explain" variant="secondary" aria-expanded={explanation}
          aria-controls={explanation ? "library-strategy-explanation" : undefined}
          onClick={() => setExplanation(value => !value)}>
          {explanation ? copy.hide : copy.show}
        </Button>
        {explanation && <p id="library-strategy-explanation">{card.transfer.explanation}</p>}
      </section>
      <Button id="library-strategy-close" variant="quiet" onClick={close}>{copy.close}</Button>
    </section>}
  </div>;
}
