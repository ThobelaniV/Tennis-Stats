import type { Match, Player } from '../types'
import { playerBName } from './matchDisplay'

export interface OpponentHistoryEntry {
  // Normalized (trimmed, lower-cased) identity -- there's no separate
  // "opponent" entity in the backend, matches just carry a free-text name,
  // so history is grouped by this key instead ("John Smith" and
  // "john smith" collapse into one entry).
  key: string
  // Display name, taken from the most recently played match against them,
  // and reused verbatim when a coach picks this entry for a new match, so
  // that match keeps grouping under the same key.
  name: string
  matchCount: number
  lastPlayedAt: string
}

export function opponentKey(name: string): string {
  return name.trim().toLowerCase()
}

// Every opponent a given roster player has faced before, most recently
// played first. Only looks at matches where this player is side A --
// Create Match always assigns the roster pick to side A, so that's where
// "this player's opponents" live.
export function opponentHistoryForPlayer(
  playerId: string,
  matches: Match[],
  getPlayer: (id: string) => Player | undefined,
): OpponentHistoryEntry[] {
  const byKey = new Map<string, OpponentHistoryEntry>()

  for (const match of matches) {
    if (match.playerAId !== playerId) continue
    const name = playerBName(match, getPlayer).trim()
    if (!name) continue

    const key = opponentKey(name)
    const existing = byKey.get(key)

    if (!existing) {
      byKey.set(key, { key, name, matchCount: 1, lastPlayedAt: match.playedAt })
    } else {
      existing.matchCount += 1
      if (match.playedAt > existing.lastPlayedAt) {
        existing.lastPlayedAt = match.playedAt
        existing.name = name
      }
    }
  }

  return Array.from(byKey.values()).sort((a, b) => (a.lastPlayedAt < b.lastPlayedAt ? 1 : -1))
}
