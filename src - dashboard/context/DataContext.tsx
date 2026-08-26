import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Match, Note, PointOutcome, Player, Side, Surface } from '../types'
import { loadJSON, saveJSON } from '../utils/storage'
import { createId } from '../utils/id'
import { applyPoint, createMatchState } from '../utils/tennisScoring'
import { winnerFromOutcome } from '../utils/pointOutcomes'

const PLAYERS_KEY = 'tmp_demo_players'
const MATCHES_KEY = 'tmp_demo_matches'
const NOTES_KEY = 'tmp_demo_notes'

function seedPlayers(): Player[] {
  const now = new Date().toISOString()
  return [
    { id: createId('player'), name: 'Alex Kruger', createdAt: now },
    { id: createId('player'), name: 'Sam Ndlovu', createdAt: now },
  ]
}

/**
 * Matches persisted by earlier versions of this app may predate fields like
 * pointDetails/faults/surface. Backfill defaults so old localStorage data
 * doesn't crash pages that assume the current Match shape.
 */
function normalizeMatch(match: Match): Match {
  return {
    ...match,
    playerBName: match.playerBName ?? '',
    surface: match.surface ?? 'Hard',
    location: match.location ?? '',
    playedAt: match.playedAt ?? match.createdAt ?? new Date().toISOString(),
    faults: match.faults ?? { A: 0, B: 0 },
    pointDetails: match.pointDetails ?? [],
  }
}

export interface MatchSetupDetails {
  surface: Surface
  location: string
  playedAt: string
}

export interface OpponentInput {
  id?: string
  name: string
}

interface DataContextValue {
  players: Player[]
  matches: Match[]
  notes: Note[]
  addPlayer: (name: string) => Player
  removePlayer: (id: string) => void
  updatePlayer: (id: string, patch: Partial<Pick<Player, 'age' | 'suggestedTraining' | 'coachNote'>>) => void
  createMatch: (playerAId: string, playerB: OpponentInput, bestOf: 1 | 3, details: MatchSetupDetails) => Match
  recordPoint: (matchId: string, committedBy: Side, outcome: PointOutcome, rallyLength: number) => void
  recordFault: (matchId: string, side: Side) => void
  adjustFault: (matchId: string, side: Side, delta: number) => void
  undoLastPoint: (matchId: string) => void
  getMatch: (id: string) => Match | undefined
  getPlayer: (id: string) => Player | undefined
  addNote: (matchId: string, text: string) => void
  removeNote: (id: string) => void
}

const DataContext = createContext<DataContextValue | undefined>(undefined)

export function DataProvider({ children }: { children: ReactNode }) {
  const [players, setPlayers] = useState<Player[]>(() => loadJSON<Player[]>(PLAYERS_KEY, []))
  const [matches, setMatches] = useState<Match[]>(() => loadJSON<Match[]>(MATCHES_KEY, []).map(normalizeMatch))
  const [notes, setNotes] = useState<Note[]>(() => loadJSON<Note[]>(NOTES_KEY, []))

  useEffect(() => {
    if (players.length === 0) {
      setPlayers(seedPlayers())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => saveJSON(PLAYERS_KEY, players), [players])
  useEffect(() => saveJSON(MATCHES_KEY, matches), [matches])
  useEffect(() => saveJSON(NOTES_KEY, notes), [notes])

  const addPlayer = (name: string): Player => {
    const player: Player = { id: createId('player'), name, createdAt: new Date().toISOString() }
    setPlayers((prev) => [...prev, player])
    return player
  }

  const removePlayer = (id: string) => {
    setPlayers((prev) => prev.filter((p) => p.id !== id))
  }

  const updatePlayer = (id: string, patch: Partial<Pick<Player, 'age' | 'suggestedTraining' | 'coachNote'>>) => {
    setPlayers((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)))
  }

  const createMatch = (playerAId: string, playerB: OpponentInput, bestOf: 1 | 3, details: MatchSetupDetails): Match => {
    const match: Match = {
      id: createId('match'),
      playerAId,
      playerBId: playerB.id,
      playerBName: playerB.name,
      status: 'in_progress',
      state: createMatchState(bestOf),
      surface: details.surface,
      location: details.location,
      playedAt: details.playedAt,
      faults: { A: 0, B: 0 },
      pointDetails: [],
      createdAt: new Date().toISOString(),
    }
    setMatches((prev) => [...prev, match])
    return match
  }

  const recordPoint = (matchId: string, committedBy: Side, outcome: PointOutcome, rallyLength: number) => {
    setMatches((prev) =>
      prev.map((m) => {
        if (m.id !== matchId || m.status === 'completed') return m
        const winner = winnerFromOutcome(outcome, committedBy)
        const state = applyPoint(m.state, winner)
        const completed = Boolean(state.winner)
        return {
          ...m,
          state,
          pointDetails: [...m.pointDetails, { outcome, committedBy, winner, rallyLength }],
          status: completed ? 'completed' : 'in_progress',
          completedAt: completed ? new Date().toISOString() : undefined,
        }
      }),
    )
  }

  const recordFault = (matchId: string, side: Side) => {
    setMatches((prev) =>
      prev.map((m) => (m.id === matchId ? { ...m, faults: { ...m.faults, [side]: m.faults[side] + 1 } } : m)),
    )
  }

  const adjustFault = (matchId: string, side: Side, delta: number) => {
    setMatches((prev) =>
      prev.map((m) =>
        m.id === matchId ? { ...m, faults: { ...m.faults, [side]: Math.max(0, m.faults[side] + delta) } } : m,
      ),
    )
  }

  const undoLastPoint = (matchId: string) => {
    setMatches((prev) =>
      prev.map((m) => {
        if (m.id !== matchId) return m
        const log = m.state.pointLog
        if (log.length === 0) return m
        let replay = createMatchState(m.state.bestOf)
        for (const point of log.slice(0, -1)) {
          replay = applyPoint(replay, point)
        }
        return {
          ...m,
          state: replay,
          pointDetails: m.pointDetails.slice(0, -1),
          status: replay.winner ? 'completed' : 'in_progress',
          completedAt: replay.winner ? m.completedAt : undefined,
        }
      }),
    )
  }

  const getMatch = (id: string) => matches.find((m) => m.id === id)
  const getPlayer = (id: string) => players.find((p) => p.id === id)

  const addNote = (matchId: string, text: string) => {
    const note: Note = { id: createId('note'), matchId, text, createdAt: new Date().toISOString() }
    setNotes((prev) => [note, ...prev])
  }

  const removeNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id))
  }

  return (
    <DataContext.Provider
      value={{
        players,
        matches,
        notes,
        addPlayer,
        removePlayer,
        updatePlayer,
        createMatch,
        recordPoint,
        recordFault,
        adjustFault,
        undoLastPoint,
        getMatch,
        getPlayer,
        addNote,
        removeNote,
      }}
    >
      {children}
    </DataContext.Provider>
  )
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used within DataProvider')
  return ctx
}
