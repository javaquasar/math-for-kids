import { referenceGuideCopy } from "./content/reference-guide-copy";
import { useLanguage } from "./language";
import { PageLink } from "./navigation";
import { referenceGuidePaths } from "./reference-index";
import "./reference-guide-links.css";

export function ReferenceGuideLinks() {
  const { locale } = useLanguage();
  return <ul className="reference-guide-links">
    {(["divisibility", "operations"] as const).map(guide => {
      const { label, description } = referenceGuideCopy[locale][guide];
      return <li key={guide}>
        <PageLink to={referenceGuidePaths[guide]} id={guide + "-guide-link"} aria-labelledby={guide + "-guide-label"}
          aria-describedby={guide + "-guide-caption"}>
          <span className="reference-guide-symbol" data-guide={guide} aria-hidden="true">
            {guide === "divisibility" ? Array.from({ length: 6 }, (_, index) => <i key={index} />) : <><b>+</b><b>−</b><b>×</b><b>÷</b></>}
          </span>
          <span className="reference-guide-label">
            <strong id={guide + "-guide-label"}>{label}</strong>
            <span id={guide + "-guide-caption"}>{description}</span>
          </span>
          <span className="reference-guide-arrow" aria-hidden="true">→</span>
        </PageLink>
      </li>;
    })}
  </ul>;
}
