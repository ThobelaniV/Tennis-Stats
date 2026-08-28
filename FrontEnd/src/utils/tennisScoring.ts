import type { MatchState, SetScore, Side } from '../types'

export function formatMatchScore(state: MatchState): string {
  if (!state.sets.length) return '—'
  return state.sets.map((s) => `${s.a}-${s.b}`).join(', ')
}

// Decides when a game is over from the two sides' in-game point counts (0/15/30/40
// map to 0-3; this only cares about the raw counts, not their display labels).
// First to 4+ points, winning by at least 2, takes the game -- otherwise it's
// still deuce/advantage and play continues.
export function isGameWon(pointsA: number, pointsB: number): Side | null {
  if (pointsA < 4 && pointsB < 4) return null
  if (Math.abs(pointsA - pointsB) < 2) return null
  return pointsA > pointsB ? 'A' : 'B'
}

// A set is won at 6+ games with a 2-game lead. 6-6 is simplified to a single
// deciding game (winner takes it 7-6) rather than modelling individual
// tiebreak points.
export function isSetWon(games: SetScore): Side | null {
  const { a, b } = games
  if (a < 6 && b < 6) return null
  if (Math.abs(a - b) >= 2) return a > b ? 'A' : 'B'
  if (a === 7 || b === 7) return a > b ? 'A' : 'B'
  return null
}

export interface GameWinResult {
  state: MatchState
  matchWinner?: Side
}

// Applies one game win to the match's set/game tally: bumps the current set's
// game count, and if that set (and the match) is now decided, marks it so.
// Otherwise appends a fresh 0-0 set for play to continue. Returns a new
// MatchState rather than mutating the one passed in.
export function applyGameWin(state: MatchState, winner: Side, bestOf: 1 | 3 | 5 = 3): GameWinResult {
  const sets = state.sets.map((s) => ({ ...s }))
  const current = sets[sets.length - 1] ?? { a: 0, b: 0 }
  const updated: SetScore = winner === 'A' ? { a: current.a + 1, b: current.b } : { a: current.a, b: current.b + 1 }

  if (sets.length === 0) {
    sets.push(updated)
  } else {
    sets[sets.length - 1] = updated
  }

  if (!isSetWon(updated)) {
    return { state: { ...state, sets } }
  }

  const setsWon = { A: 0, B: 0 }
  for (const s of sets) {
    const setWinner = isSetWon(s)
    if (setWinner) setsWon[setWinner] += 1
  }

  const setsToWinMatch = Math.ceil(bestOf / 2)
  if (setsWon.A >= setsToWinMatch || setsWon.B >= setsToWinMatch) {
    const matchWinner: Side = setsWon.A > setsWon.B ? 'A' : 'B'
    return { state: { ...state, sets, winner: matchWinner }, matchWinner }
  }

  sets.push({ a: 0, b: 0 })
  return { state: { ...state, sets } }
}
