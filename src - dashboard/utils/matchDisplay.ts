import type { Match, Player } from '../types'

export function playerBName(match: Match, getPlayer: (id: string) => Player | undefined): string {
  if (match.playerBId) return getPlayer(match.playerBId)?.name ?? match.playerBName
  return match.playerBName
}

export function opponentName(match: Match, playerId: string, getPlayer: (id: string) => Player | undefined): string {
  if (match.playerAId === playerId) return playerBName(match, getPlayer)
  return getPlayer(match.playerAId)?.name ?? 'Unknown'
}
