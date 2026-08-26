import type { Match, Player, Side } from '../types'
import { pointsWon } from './tennisScoring'

export interface PlayerStats {
  player: Player
  matchesPlayed: number
  completedMatches: number
  wins: number
  losses: number
  winRate: number
  pointsWon: number
  pointsPlayed: number
  aces: number
  doubleFaults: number
  acesPerMatch: number
  doubleFaultsPerMatch: number
}

function sideFor(match: Match, playerId: string): Side {
  return match.playerAId === playerId ? 'A' : 'B'
}

export function computePlayerStats(players: Player[], matches: Match[]): PlayerStats[] {
  return players.map((player) => {
    const playerMatches = matches.filter((m) => m.playerAId === player.id || m.playerBId === player.id)
    const completed = playerMatches.filter((m) => m.status === 'completed')

    let wins = 0
    let pointsWonTotal = 0
    let pointsPlayedTotal = 0
    let aces = 0
    let doubleFaults = 0
    for (const match of completed) {
      const side = sideFor(match, player.id)
      if (match.state.winner === side) wins += 1
      const { a, b } = pointsWon(match.state)
      pointsWonTotal += side === 'A' ? a : b
      pointsPlayedTotal += a + b
      for (const detail of match.pointDetails) {
        if (detail.committedBy !== side) continue
        if (detail.outcome === 'ace') aces += 1
        if (detail.outcome === 'double_fault') doubleFaults += 1
      }
    }

    const losses = completed.length - wins

    return {
      player,
      matchesPlayed: playerMatches.length,
      completedMatches: completed.length,
      wins,
      losses,
      winRate: completed.length > 0 ? wins / completed.length : 0,
      pointsWon: pointsWonTotal,
      pointsPlayed: pointsPlayedTotal,
      aces,
      doubleFaults,
      acesPerMatch: completed.length > 0 ? aces / completed.length : 0,
      doubleFaultsPerMatch: completed.length > 0 ? doubleFaults / completed.length : 0,
    }
  })
}

export function rankByPerformance(stats: PlayerStats[]): PlayerStats[] {
  return stats
    .slice()
    .sort((a, b) => b.wins - a.wins || b.winRate - a.winRate || b.pointsWon - a.pointsWon)
}

export function matchesForPlayer(matches: Match[], playerId: string): Match[] {
  return matches.filter((m) => m.playerAId === playerId || m.playerBId === playerId)
}

export function playerResult(match: Match, playerId: string): 'win' | 'loss' | 'live' {
  if (match.status === 'in_progress') return 'live'
  return match.state.winner === sideFor(match, playerId) ? 'win' : 'loss'
}
