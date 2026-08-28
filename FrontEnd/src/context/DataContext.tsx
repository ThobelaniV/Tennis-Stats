import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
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
  // Creates a new match in the 'in_progress' state (no score yet) — the single
  // entry point used by both the Create Match page and (later) live scoring.
  createMatch: (input: NewMatchInput) => Match
  getMatch: (id: string) => Match | undefined
  // Shallow-merges a patch into an existing match — used by live scoring to
  // record games/sets and mark the match completed.
  updateMatch: (id: string, patch: Partial<Match>) => void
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
  }

  const getPlayer = (id: string) => players.find((p) => p.id === id)

  const updatePlayer = (id: string, patch: Partial<Player>) => {
    setPlayers((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)))
  }

  const createMatch = (input: NewMatchInput): Match => {
    const match: Match = {
      id: generateId(),
      createdAt: new Date().toISOString(),
      status: 'in_progress',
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

  return (
    <DataContext.Provider
      value={{ players, matches, addPlayer, removePlayer, getPlayer, updatePlayer, createMatch, getMatch, updateMatch }}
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
