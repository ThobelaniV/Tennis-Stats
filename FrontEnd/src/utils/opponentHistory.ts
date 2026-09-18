import type { Match, Player } from '../types'
import { playerBName } from './matchDisplay'

export interface OpponentHistoryEntry {
  // Normalized (trimmed, lower-cased) identity. The backend now has a real
  // Opponent record per unique name (see opponentId below), resolved with
  // this exact same case-insensitive rule, so grouping by this key stays
  // equivalent to grouping by that record -- without a second fetch just to
  // group matches we already have loaded ("John Smith" and "john smith"
  // collapse into one entry either way).
  key: string
  // Display name, taken from the most recently played match against them,
  // and reused verbatim when a coach picks this entry for a new match, so
  // that match keeps grouping under the same key.
  name: string
  // The backend Opponent record this entry resolves to, from whichever of
  // its matches was played most recently -- undefined if every match in
  // this group predates the opponents table (never re-saved since). Lets a
  // caller link a new match to this exact record instead of leaving the
  // backend to re-resolve it purely from the typed name.
  opponentId?: string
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
      byKey.set(key, { key, name, opponentId: match.opponentId, matchCount: 1, lastPlayedAt: match.playedAt })
    } else {
      existing.matchCount += 1
      if (match.playedAt > existing.lastPlayedAt) {
        existing.lastPlayedAt = match.playedAt
        existing.name = name
      }
      // Keep any known id -- a more recent match that predates the
      // opponents table (and so carries none) shouldn't blank out one an
      // older match already resolved.
      existing.opponentId ??= match.opponentId
    }
  }

  return Array.from(byKey.values()).sort((a, b) => (a.lastPlayedAt < b.lastPlayedAt ? 1 : -1))
}
