import type { MatchState, Side } from '../types'

export function createMatchState(bestOf: 1 | 3): MatchState {
  return {
    bestOf,
    completedSets: [],
    currentSetGamesA: 0,
    currentSetGamesB: 0,
    currentGamePointsA: 0,
    currentGamePointsB: 0,
    inTiebreak: false,
    pointLog: [],
  }
}

const setsNeededToWin = (bestOf: 1 | 3) => (bestOf === 1 ? 1 : 2)

function checkMatchWin(state: MatchState): MatchState {
  const setsWonA = state.completedSets.filter((s) => s.gamesA > s.gamesB).length
  const setsWonB = state.completedSets.filter((s) => s.gamesB > s.gamesA).length
  const needed = setsNeededToWin(state.bestOf)
  if (setsWonA >= needed) return { ...state, winner: 'A' }
  if (setsWonB >= needed) return { ...state, winner: 'B' }
  return state
}

export function applyPoint(state: MatchState, winner: Side): MatchState {
  if (state.winner) return state

  let next: MatchState = { ...state, pointLog: [...state.pointLog, winner] }

  if (next.inTiebreak) {
    next =
      winner === 'A'
        ? { ...next, currentGamePointsA: next.currentGamePointsA + 1 }
        : { ...next, currentGamePointsB: next.currentGamePointsB + 1 }

    const { currentGamePointsA: a, currentGamePointsB: b } = next
    if ((a >= 7 || b >= 7) && Math.abs(a - b) >= 2) {
      const setWinner: Side = a > b ? 'A' : 'B'
      const gamesA = setWinner === 'A' ? next.currentSetGamesA + 1 : next.currentSetGamesA
      const gamesB = setWinner === 'B' ? next.currentSetGamesB + 1 : next.currentSetGamesB
      next = {
        ...next,
        completedSets: [...next.completedSets, { gamesA, gamesB }],
        currentSetGamesA: 0,
        currentSetGamesB: 0,
        currentGamePointsA: 0,
        currentGamePointsB: 0,
        inTiebreak: false,
      }
      next = checkMatchWin(next)
    }
    return next
  }

  next =
    winner === 'A'
      ? { ...next, currentGamePointsA: next.currentGamePointsA + 1 }
      : { ...next, currentGamePointsB: next.currentGamePointsB + 1 }

  const { currentGamePointsA: a, currentGamePointsB: b } = next
  if ((a >= 4 || b >= 4) && Math.abs(a - b) >= 2) {
    const gameWinner: Side = a > b ? 'A' : 'B'
    next = { ...next, currentGamePointsA: 0, currentGamePointsB: 0 }
    next =
      gameWinner === 'A'
        ? { ...next, currentSetGamesA: next.currentSetGamesA + 1 }
        : { ...next, currentSetGamesB: next.currentSetGamesB + 1 }

    const gA = next.currentSetGamesA
    const gB = next.currentSetGamesB
    if (gA === 6 && gB === 6) {
      next = { ...next, inTiebreak: true }
    } else if ((gA >= 6 || gB >= 6) && Math.abs(gA - gB) >= 2) {
      next = {
        ...next,
        completedSets: [...next.completedSets, { gamesA: gA, gamesB: gB }],
        currentSetGamesA: 0,
        currentSetGamesB: 0,
      }
      next = checkMatchWin(next)
    }
  }

  return next
}

export interface GameLabel {
  a: string
  b: string
}

export function gameLabel(state: MatchState): GameLabel {
  if (state.winner) return { a: '-', b: '-' }
  if (state.inTiebreak) {
    return { a: String(state.currentGamePointsA), b: String(state.currentGamePointsB) }
  }
  const labels = ['0', '15', '30', '40']
  const a = state.currentGamePointsA
  const b = state.currentGamePointsB
  if (a >= 3 && b >= 3) {
    if (a === b) return { a: '40', b: '40' }
    return a > b ? { a: 'Ad', b: '40' } : { a: '40', b: 'Ad' }
  }
  return { a: labels[a], b: labels[b] }
}

export function pointsWon(state: MatchState): { a: number; b: number } {
  const a = state.pointLog.filter((p) => p === 'A').length
  const b = state.pointLog.filter((p) => p === 'B').length
  return { a, b }
}

export function formatMatchScore(state: MatchState): string {
  if (state.completedSets.length === 0) return 'No sets played yet'
  return state.completedSets.map((s) => `${s.gamesA}-${s.gamesB}`).join(', ')
}
