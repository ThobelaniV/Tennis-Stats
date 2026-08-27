import type { MatchState } from '../types'

export function formatMatchScore(state: MatchState): string {
  if (!state.sets.length) return 'Not started'
  return state.sets.map((s) => `${s.a}-${s.b}`).join(', ')
}
