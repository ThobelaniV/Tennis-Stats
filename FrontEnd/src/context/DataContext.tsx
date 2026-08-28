import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Match, Player } from '../types'
import { loadJSON, saveJSON } from '../utils/storage'
import { generateId } from '../utils/id'

const PLAYERS_KEY = 'matchpoint_players'
const MATCHES_KEY = 'matchpoint_matches'

interface DataContextValue {
  players: Player[]
  matches: Match[]
  // photo is an optional base64 data URL, captured from a file input on the Players page.
  addPlayer: (name: string, photo?: string) => void
  removePlayer: (id: string) => void
  getPlayer: (id: string) => Player | undefined
}

const DataContext = createContext<DataContextValue | undefined>(undefined)

export function DataProvider({ children }: { children: ReactNode }) {
  const [players, setPlayers] = useState<Player[]>(() => loadJSON<Player[]>(PLAYERS_KEY, []))
  const [matches, setMatches] = useState<Match[]>(() => loadJSON<Match[]>(MATCHES_KEY, []))

  useEffect(() => saveJSON(PLAYERS_KEY, players), [players])
  useEffect(() => saveJSON(MATCHES_KEY, matches), [matches])

  const addPlayer = (name: string, photo?: string) => {
    setPlayers((prev) => [...prev, { id: generateId(), name, createdAt: new Date().toISOString(), photo }])
  }

  const removePlayer = (id: string) => {
    setPlayers((prev) => prev.filter((p) => p.id !== id))
  }

  const getPlayer = (id: string) => players.find((p) => p.id === id)

  return (
    <DataContext.Provider value={{ players, matches, addPlayer, removePlayer, getPlayer }}>
      {children}
    </DataContext.Provider>
  )
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used within DataProvider')
  return ctx
}
