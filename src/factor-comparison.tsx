import { useLayoutEffect, useRef, useState } from "react";
import { factorComparisonCopy } from "./content/factor-comparison-copy";
import { useLanguage } from "./language";
import { compareFactors, factorRowWidths, factorTotals, type FactorRowWidth, type FactorTotal } from "./math/factor-comparison";
import "./factor-comparison.css";

function Choices<Value extends number>({ legend, name, options, selected, choose }: {
  legend: string;
  name: string;
  options: readonly Value[];
  selected: Value;
  choose: (value: Value) => void;
}) {
  return <fieldset className="factor-comparison__choices">
    <legend>{legend}</legend>
    <div className="factor-comparison__options">
      {options.map(value => <label key={value}>
        <input type="radio" name={name} value={value} checked={value === selected} onChange={() => choose(value)} />
        <span>{value}</span>
      </label>)}
    </div>
  </fieldset>;
}

export function FactorComparison({ heading: Heading = "h2", focusOnMount = false }: {
  heading?: "h2" | "h3";
  focusOnMount?: boolean;
}) {
  const { locale } = useLanguage();
  const copy = factorComparisonCopy[locale];
  const title = useRef<HTMLHeadingElement>(null);
  const [total, setTotal] = useState<FactorTotal>(factorTotals[0]);
  const [width, setWidth] = useState<FactorRowWidth>(factorRowWidths[0]);
  const result = compareFactors(total, width);

  useLayoutEffect(() => {
    if (focusOnMount) title.current?.focus();
  }, [focusOnMount]);

  return <section id="factor-comparison" className="factor-comparison" aria-labelledby="factor-comparison-title"
    data-total={result.total} data-width={result.width} data-exact={result.isFactor}>
    <Heading id="factor-comparison-title" tabIndex={-1} ref={title}>{copy.title}</Heading>
    <div className="factor-comparison__controls">
      <Choices name="factor-total" legend={copy.total} options={factorTotals} selected={total} choose={setTotal} />
      <Choices name="factor-width" legend={copy.width} options={factorRowWidths} selected={width} choose={setWidth} />
    </div>
    <div className="factor-comparison__example">
      <div id="factor-comparison-diagram" className="factor-comparison__diagram" role="img" aria-label={copy.diagram(result)}>
        <div className="factor-comparison__board" aria-hidden="true">
          <span className="factor-comparison__rows-label">{copy.fullRows} <strong>{result.fullRows}</strong></span>
          <div className="factor-comparison__rows">
            {result.rowTiles.map((count, row) => <div data-factor-row key={row}>
              {Array.from({ length: count }, (_, tile) => <span className="factor-comparison__tile" data-factor-tile key={tile} />)}
            </div>)}
          </div>
          {result.loose > 0 && <div className="factor-comparison__outside" data-factor-outside>
            <span>{copy.outside}</span>
            <span className="factor-comparison__loose">
              {Array.from({ length: result.loose }, (_, tile) =>
                <span className="factor-comparison__tile" data-factor-tile data-factor-loose key={tile} />)}
            </span>
          </div>}
        </div>
      </div>
      <div id="factor-comparison-reading" className="factor-comparison__reading" role="status" aria-atomic="true">
        <p id="factor-comparison-formula" className="factor-comparison__formula">
          {result.fullRows} × {result.width}{result.loose > 0 && <> + {result.loose}</>} = {result.total}
        </p>
        <p>{copy.fit(result)}</p>
        <p>{copy.factor(result)}<br />{copy.multiple(result)}</p>
        {width === 2 && <p className="factor-comparison__pairing">{copy.pairing(result)}</p>}
      </div>
    </div>
    <p className="factor-comparison__prompt">{copy.compare(factorTotals[2])}</p>
  </section>;
}
