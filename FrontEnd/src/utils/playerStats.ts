import type { Match, Player } from '../types'

export interface PlayerStats {
  player: Player
  wins: number
  losses: number
  completedMatches: number
  winRate: number
}

export function computePlayerStats(players: Player[], matches: Match[]): PlayerStats[] {
  return players.map((player) => {
    const playerMatches = matches.filter(
      (m) => m.status === 'completed' && (m.playerAId === player.id || m.playerBId === player.id),
    )
    const wins = playerMatches.filter((m) => {
      const isA = m.playerAId === player.id
      return (isA && m.state.winner === 'A') || (!isA && m.state.winner === 'B')
    }).length
    const completedMatches = playerMatches.length
    const losses = completedMatches - wins
    const winRate = completedMatches > 0 ? wins / completedMatches : 0
    return { player, wins, losses, completedMatches, winRate }
  })
}

export function rankByPerformance(stats: PlayerStats[]): PlayerStats[] {
  return [...stats].sort((a, b) => b.winRate - a.winRate || b.wins - a.wins)
}
