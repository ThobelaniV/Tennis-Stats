import type { Match, Player } from '../types'
import { fullName } from './playerName'

export function playerBName(match: Match, getPlayer: (id: string) => Player | undefined): string {
  if (match.playerBId) {
    const player = getPlayer(match.playerBId)
    return player ? fullName(player) : match.playerBName
  }
  return match.playerBName
}
