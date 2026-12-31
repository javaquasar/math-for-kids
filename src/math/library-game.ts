export const libraryGameStart = 18;
export const libraryGameAmounts = [1, 2, 3, 4] as const;

export type LibraryGameAmount = typeof libraryGameAmounts[number];
export type LibraryGameRule = "last-loses" | "last-wins";
export type LibraryGamePlayer = "learner" | "opponent";

export type LibraryGamePlan = {
  opening: LibraryGameAmount | null;
  replies: Readonly<Partial<Record<LibraryGameAmount, LibraryGameAmount>>>;
};

export type LibraryGameMove = {
  player: LibraryGamePlayer;
  amount: LibraryGameAmount;
  remaining: number;
};

export function isLibraryGameAmount(value: unknown): value is LibraryGameAmount {
  return typeof value === "number" && libraryGameAmounts.some(amount => amount === value);
}

function other(player: LibraryGamePlayer): LibraryGamePlayer {
  return player === "learner" ? "opponent" : "learner";
}

function terminalWinner(rule: LibraryGameRule, last: LibraryGamePlayer): LibraryGamePlayer {
  return rule === "last-wins" ? last : other(last);
}

function legalAmounts(remaining: number) {
  return libraryGameAmounts.filter(amount => amount <= remaining);
}

export function libraryGameLine(rule: LibraryGameRule, amounts: readonly unknown[]) {
  const moves: LibraryGameMove[] = [];
  let remaining = libraryGameStart;
  let next: LibraryGamePlayer = "learner";
  for (const amount of amounts) {
    if (!isLibraryGameAmount(amount) || amount > remaining) return undefined;
    remaining -= amount;
    moves.push({ player: next, amount, remaining });
    next = other(next);
  }
  return {
    moves,
    remaining,
    turn: remaining > 0 ? next : undefined,
    winner: remaining === 0 ? terminalWinner(rule, other(next)) : undefined,
    legal: legalAmounts(remaining),
  };
}

type LibraryGameBranchIssue =
  | { kind: "loss" }
  | { kind: "missing-reply"; opponent: LibraryGameAmount; remaining: number }
  | { kind: "illegal-reply"; opponent: LibraryGameAmount; reply: LibraryGameAmount; remaining: number };

export type LibraryGameResult =
  | { kind: "missing-opening" | "guaranteed" }
  | (LibraryGameBranchIssue & { moves: readonly LibraryGameMove[] });

type BranchIssue = LibraryGameBranchIssue & { amounts: readonly LibraryGameAmount[] };

export function checkLibraryGamePlan(rule: LibraryGameRule, plan: LibraryGamePlan): LibraryGameResult {
  const { opening, replies } = plan;
  if (opening === null) return { kind: "missing-opening" };

  // The proposed reply only depends on what the opponent took. At equal pile sizes the
  // same opponent choices and replies remain, so reuse the outcome and its failing suffix.
  const visited = new Map<number, BranchIssue | undefined>();
  function investigate(remaining: number): BranchIssue | undefined {
    if (visited.has(remaining)) return visited.get(remaining);
    let issue: BranchIssue | undefined;
    for (const opponent of legalAmounts(remaining)) {
      const afterOpponent = remaining - opponent;
      const reply = replies[opponent];
      let candidate: BranchIssue | undefined;
      if (afterOpponent === 0) {
        if (terminalWinner(rule, "opponent") === "opponent") candidate = { kind: "loss", amounts: [opponent] };
      } else if (reply === undefined) {
        candidate = { kind: "missing-reply", amounts: [opponent], opponent, remaining: afterOpponent };
      } else if (reply > afterOpponent) {
        candidate = { kind: "illegal-reply", amounts: [opponent], opponent, reply, remaining: afterOpponent };
      } else {
        const afterReply = afterOpponent - reply;
        if (afterReply === 0) {
          if (terminalWinner(rule, "learner") === "opponent") candidate = { kind: "loss", amounts: [opponent, reply] };
        } else {
          const later = investigate(afterReply);
          if (later) candidate = { ...later, amounts: [opponent, reply, ...later.amounts] };
        }
      }
      if (candidate) {
        // Prefer a concrete failed play to an omitted decision on a different branch.
        if (!issue || issue.kind === "missing-reply") issue = candidate;
        if (issue.kind !== "missing-reply") break;
      }
    }
    visited.set(remaining, issue);
    return issue;
  }

  const issue = investigate(libraryGameStart - opening);
  if (!issue) return { kind: "guaranteed" };
  const { amounts, ...result } = issue;
  const line = libraryGameLine(rule, [opening, ...amounts]);
  return { ...result, moves: line?.moves ?? [] };
}
