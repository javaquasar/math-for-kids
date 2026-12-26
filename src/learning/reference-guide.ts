import type { Workbook } from "../content/publication";
import { guideShownDivision, type GuideProof } from "../math/divisibility-guide";
import { sawGroups } from "./model-exposure";

export function guideAssessedDivisions(inventory: Workbook["inventory"], number: number, proofs: readonly GuideProof[]) {
  return proofs.flatMap(proof => proof.checks.flatMap(check => {
    const pair = guideShownDivision(number, check);
    if (!pair) return [];
    const key = pair.total + "/" + pair.plates;
    const shown = new Set([key]);
    const assessed = inventory.cards.some(card => card.cases.some(item => item.distribution === key ||
      (card.id === "C03" && sawGroups(item.modelKeys, shown))));
    return assessed ? [pair] : [];
  }));
}
