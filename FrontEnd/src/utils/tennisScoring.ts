import type { MatchState, SetScore, Side } from "../types";


export function formatMatchScore(state: MatchState): string {
  if (!state.sets.length) {
    return "—";
  }

  return state.sets
    .map((set) => `${set.a}-${set.b}`)
    .join(", ");
}


/*
 * Normal tennis game:
 *
 * 0, 15, 30, 40
 *
 * A player must:
 * - reach at least 4 raw points
 * - lead by at least 2
 *
 * This automatically supports:
 * 40-40
 * Advantage
 * Deuce again
 */
export function isGameWon(
  pointsA: number,
  pointsB: number
): Side | null {

  if (pointsA < 4 && pointsB < 4) {
    return null;
  }

  if (Math.abs(pointsA - pointsB) < 2) {
    return null;
  }

  return pointsA > pointsB ? "A" : "B";
}


/*
 * A normal tiebreak starts at 6-6.
 */
export function isTiebreak(
  games: SetScore
): boolean {
  return games.a === 6 && games.b === 6;
}


/*
 * Standard tiebreak:
 *
 * First to at least 7 points,
 * winning by at least 2.
 *
 * Examples:
 *
 * 7-5 -> winner
 * 7-6 -> continue
 * 8-6 -> winner
 * 10-8 -> winner
 */
export function isTiebreakWon(
  pointsA: number,
  pointsB: number
): Side | null {

  if (pointsA < 7 && pointsB < 7) {
    return null;
  }

  if (Math.abs(pointsA - pointsB) < 2) {
    return null;
  }

  return pointsA > pointsB ? "A" : "B";
}


/*
 * Standard set scoring:
 *
 * 6-0 ... 6-4 -> set
 * 6-5          -> continue
 * 7-5          -> set
 * 6-6          -> tiebreak
 * 7-6          -> set
 */
export function isSetWon(
  games: SetScore
): Side | null {

  const { a, b } = games;

  if (a < 6 && b < 6) {
    return null;
  }

  if (
    (a >= 6 || b >= 6) &&
    Math.abs(a - b) >= 2
  ) {
    return a > b ? "A" : "B";
  }

  if (
    (a === 7 && b === 6) ||
    (b === 7 && a === 6)
  ) {
    return a > b ? "A" : "B";
  }

  return null;
}


export interface GameWinResult {
  state: MatchState;
  matchWinner?: Side;
}


/*
 * Applies a completed game to the current set.
 *
 * It also:
 * - detects a completed set
 * - counts sets won
 * - detects the overall match winner
 * - starts a new 0-0 set when necessary
 */
export function applyGameWin(
  state: MatchState,
  winner: Side,
  bestOf: number = 3
): GameWinResult {

  const sets =
    state.sets.map((set) => ({
      ...set
    }));

  const current =
    sets[sets.length - 1] ?? {
      a: 0,
      b: 0
    };

  const updated: SetScore =
    winner === "A"
      ? {
          a: current.a + 1,
          b: current.b
        }
      : {
          a: current.a,
          b: current.b + 1
        };

  if (sets.length === 0) {
    sets.push(updated);
  } else {
    sets[sets.length - 1] = updated;
  }


  /*
   * Game completed but set continues.
   */
  if (!isSetWon(updated)) {
    return {
      state: {
        ...state,
        sets
      }
    };
  }


  const setsWon = {
    A: 0,
    B: 0
  };

  for (const set of sets) {

    const setWinner =
      isSetWon(set);

    if (setWinner) {
      setsWon[setWinner] += 1;
    }
  }


  /*
   * Normally:
   *
   * Best of 1 -> 1 set
   * Best of 3 -> 2 sets
   * Best of 5 -> 3 sets
   */
  const safeBestOf =
    bestOf === 1 ||
    bestOf === 3 ||
    bestOf === 5
      ? bestOf
      : 3;

  const setsToWinMatch =
    Math.ceil(safeBestOf / 2);


  if (
    setsWon.A >= setsToWinMatch ||
    setsWon.B >= setsToWinMatch
  ) {

    const matchWinner: Side =
      setsWon.A > setsWon.B
        ? "A"
        : "B";

    return {
      state: {
        ...state,
        sets,
        winner: matchWinner
      },
      matchWinner
    };
  }


  /*
   * Set finished but match continues.
   */
  sets.push({
    a: 0,
    b: 0
  });

  return {
    state: {
      ...state,
      sets
    }
  };
}