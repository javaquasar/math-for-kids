import { completeSharing, type Arrangement } from "./sharing.ts";

export type Board = { total: number; plates: number; counts: number[]; loose: number };

function canonical(total: number, plates: number): Arrangement {
  return completeSharing({ total, plates, each: 0, outside: total });
}

function validateBoard(board: Board): Arrangement {
  const { total, plates, counts, loose } = board;
  const result = canonical(total, plates);
  if (!Array.isArray(counts) || counts.length !== plates) {
    throw new Error("A division board needs one count for each plate");
  }
  if (!Number.isSafeInteger(loose) || loose < 0 || loose > total) {
    throw new Error("Invalid loose orange count");
  }
  let oranges = loose;
  for (const count of counts) {
    if (!Number.isSafeInteger(count) || count < 0 || count > total) {
      throw new Error("Invalid orange count on a plate");
    }
    oranges += count;
  }
  if (oranges !== total) throw new Error("Plate and loose counts must add up to the board total");
  return result;
}

export function distribute(total: number, plates: number): Board {
  const { each, outside } = canonical(total, plates);
  return { total, plates, counts: Array.from({ length: plates }, () => each), loose: outside };
}

export function emptyBoard(total: number, plates: number): Board {
  canonical(total, plates);
  return { total, plates, counts: Array.from({ length: plates }, () => 0), loose: total };
}

export function moveOrange(board: Board, plateIndex: number, direction: "give" | "take"): Board {
  validateBoard(board);
  if (!Number.isInteger(plateIndex) || plateIndex < 0 || plateIndex >= board.plates) {
    throw new Error("Invalid plate index");
  }
  if (direction !== "give" && direction !== "take") throw new Error("Invalid orange move");
  if (direction === "give" ? board.loose === 0 : board.counts[plateIndex] === 0) return board;

  const change = direction === "give" ? 1 : -1;
  const counts = board.counts.slice();
  counts[plateIndex] += change;
  return { ...board, counts, loose: board.loose - change };
}

export function giveRound(board: Board): Board {
  if (inspect(board) !== "round") return board;
  return { ...board, counts: board.counts.map((count) => count + 1), loose: board.loose - board.plates };
}

export function inspect(board: Board): "unequal" | "round" | "complete" {
  validateBoard(board);
  if (board.counts.some((count) => count !== board.counts[0])) return "unequal";
  return board.loose >= board.plates ? "round" : "complete";
}

export function completed(board: Board): Arrangement {
  return validateBoard(board);
}
