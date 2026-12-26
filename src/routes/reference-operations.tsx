import { useLayoutEffect } from "react";
import { useCard } from "../card-session";
import { OperationsGuide } from "../operations-guide";
import { useLanguage } from "../language";
import { terminologyEntryCopy } from "../content/terminology-entry-copy";
import { TerminologyLink } from "../terminology-link";
import { terminologyPath } from "../terminology-route";
import { ReferenceGuideWords } from "../reference";
import { ReferenceGuidePage } from "../reference-guide-page";

function RemainderRuleHelp() {
  const { dispatch, started, state: { phase } } = useCard();
  useLayoutEffect(() => {
    if (started.current && phase !== "explanation") dispatch({ type: "rule" });
  }, [dispatch, phase, started]);
  return null;
}

export default function ReferenceOperations() {
  const { locale } = useLanguage();
  const caller = { path: terminologyPath, label: terminologyEntryCopy[locale].title };
  return <ReferenceGuidePage caller={caller}>{back =>
    <OperationsGuide guard={(id, panel) =>
      <ReferenceGuideWords key={id} ids={id} back={back} inline>
        {id === "C06" && <RemainderRuleHelp />}
        {panel}
      </ReferenceGuideWords>}
      practice={<TerminologyLink id="operations-terminology-link" />} />
  }</ReferenceGuidePage>;
}
