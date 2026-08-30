import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Match, NewMatchInput, NewPlayerInput, Player } from '../types'
import { loadJSON, saveJSON } from '../utils/storage'
import { generateId } from '../utils/id'

const PLAYERS_KEY = 'matchpoint_players'
const MATCHES_KEY = 'matchpoint_matches'

interface DataContextValue {
  players: Player[]
  matches: Match[]
  addPlayer: (input: NewPlayerInput) => void
  removePlayer: (id: string) => void
  getPlayer: (id: string) => Player | undefined
  // Shallow-merges a patch into an existing player — used to save edits like
  // suggested training notes and the coach note.
  updatePlayer: (id: string, patch: Partial<Player>) => void
  // Creates a new scheduled match in the 'upcoming' state so it appears as a
  // planned fixture instead of a live match that is already underway.
  createMatch: (input: NewMatchInput) => Match
  getMatch: (id: string) => Match | undefined
  // Shallow-merges a patch into an existing match — used by live scoring to
  // record games/sets and mark the match completed.
  updateMatch: (id: string, patch: Partial<Match>) => void
  // Insert-or-replace by id. Used to hydrate this store from a match/player
  // that lives in the backend (e.g. when opening live scoring straight from
  // the Matches page) so the rest of the app can render it too.
  upsertMatch: (match: Match) => void
  upsertPlayer: (player: Player) => void
}

const DataContext = createContext<DataContextValue | undefined>(undefined)

export function DataProvider({ children }: { children: ReactNode }) {
  const [players, setPlayers] = useState<Player[]>(() => loadJSON<Player[]>(PLAYERS_KEY, []))
  const [matches, setMatches] = useState<Match[]>(() => loadJSON<Match[]>(MATCHES_KEY, []))

  useEffect(() => saveJSON(PLAYERS_KEY, players), [players])
  useEffect(() => saveJSON(MATCHES_KEY, matches), [matches])

  const addPlayer = (input: NewPlayerInput) => {
    setPlayers((prev) => [...prev, { id: generateId(), createdAt: new Date().toISOString(), ...input }])
  }

  const removePlayer = (id: string) => {
    setPlayers((prev) => prev.filter((p) => p.id !== id))
    // Drop their matches too -- an orphaned match with no player just shows
    // "Unknown player" everywhere it's listed.
    setMatches((prev) => prev.filter((m) => m.playerAId !== id && m.playerBId !== id))
  }

  const getPlayer = (id: string) => players.find((p) => p.id === id)

  const updatePlayer = (id: string, patch: Partial<Player>) => {
    setPlayers((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)))
  }

  const createMatch = (input: NewMatchInput): Match => {
    const match: Match = {
      id: generateId(),
      createdAt: new Date().toISOString(),
      status: 'upcoming',
      state: { sets: [] },
      ...input,
    }
    setMatches((prev) => [...prev, match])
    return match
  }

  const getMatch = (id: string) => matches.find((m) => m.id === id)

  const updateMatch = (id: string, patch: Partial<Match>) => {
    setMatches((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)))
  }

  const upsertMatch = useCallback((match: Match) => {
    setMatches((prev) =>
      prev.some((m) => m.id === match.id) ? prev.map((m) => (m.id === match.id ? match : m)) : [...prev, match],
    )
  }, [])

  const upsertPlayer = useCallback((player: Player) => {
    setPlayers((prev) =>
      prev.some((p) => p.id === player.id) ? prev.map((p) => (p.id === player.id ? player : p)) : [...prev, player],
    )
  }, [])

  return (
    <DataContext.Provider
      value={{
        players,
        matches,
        addPlayer,
        removePlayer,
        getPlayer,
        updatePlayer,
        createMatch,
        getMatch,
        updateMatch,
        upsertMatch,
        upsertPlayer,
      }}
    >
      {children}
    </DataContext.Provider>
  )
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used within DataProvider')
  return ctx
}
