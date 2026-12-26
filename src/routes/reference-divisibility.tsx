import { DivisibilityGuide } from "../divisibility-guide";
import { ReferenceGuideWords } from "../reference";
import { ReferenceGuidePage } from "../reference-guide-page";

export default function ReferenceDivisibility() {
  return <ReferenceGuidePage>{back =>
    <ReferenceGuideWords ids="C06 C11 C15" back={back}><DivisibilityGuide /></ReferenceGuideWords>
  }</ReferenceGuidePage>;
}
