import type { Match, Player } from '../types'
import { fullName } from './playerName'

export function playerBName(match: Match, getPlayer: (id: string) => Player | undefined): string {
  if (match.playerBId) {
    const player = getPlayer(match.playerBId)
    return player ? fullName(player) : match.playerBName
  }
  return match.playerBName
}

// Side A's display name, including their doubles partner when the match is
// Doubles (Create Match only ever assigns the roster pick to side A).
export function teamAName(match: Match, getPlayer: (id: string) => Player | undefined): string {
  const base = fullName(getPlayer(match.playerAId))
  return match.format === 'Doubles' && match.partnerName ? `${base} / ${match.partnerName}` : base
}

// Side B's display name, including their doubles partner when the match is Doubles.
export function teamBName(match: Match, getPlayer: (id: string) => Player | undefined): string {
  const base = playerBName(match, getPlayer)
  return match.format === 'Doubles' && match.opponentPartnerName ? `${base} / ${match.opponentPartnerName}` : base
}
