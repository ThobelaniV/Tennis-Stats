import type { Match, Player } from '../types'

export function playerBName(match: Match, getPlayer: (id: string) => Player | undefined): string {
  if (match.playerBId) {
    return getPlayer(match.playerBId)?.name ?? match.playerBName
  }
  return match.playerBName
}
