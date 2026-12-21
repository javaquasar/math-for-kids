import { argumentKey, type ArgumentMode } from "../content/reasoning-arguments";

export function argumentAnswer(mode: ArgumentMode, index: number) {
  return argumentKey(mode, index);
}

export function assessArgument(mode: ArgumentMode, index: number, choice: number | null, reason: number | null) {
  if (choice === null || reason === null) return "empty";
  const answer = argumentAnswer(mode, index);
  if (choice !== answer.choice) return "choice";
  return reason === answer.reason ? "right" : "reason";
}
