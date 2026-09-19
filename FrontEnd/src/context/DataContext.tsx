import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'

import type {
  Handedness,
  Match,
  MatchStatus,
  Player,
  PointData,
  Sex,
} from '../types'

import {
  getPlayers as getBackendPlayers,
  type Player as BackendPlayer,
} from '../services/playerService'

import {
  getMatches as getBackendMatches,
  type Match as BackendMatch,
} from '../services/matchService'

import { useAuth } from './AuthContext'
import { getAccessToken } from '../services/api'
import { getOpponentSticker } from '../utils/opponentSticker'

interface DataContextValue {
  players: Player[]
  matches: Match[]

  // True while the latest backend load is pending.
  loading: boolean
  // True when the last backend load failed.
  error: boolean

  removePlayer: (id: string) => void
  getPlayer: (id: string) => Player | undefined
  updatePlayer: (id: string, patch: Partial<Player>) => void

  getMatch: (id: string) => Match | undefined
  updateMatch: (id: string, patch: Partial<Match>) => void
  removeMatch: (id: string) => void

  upsertMatch: (match: Match) => void
  upsertPlayer: (player: Player) => void

  refreshBackendData: () => Promise<void>
}

const DataContext =
  createContext<DataContextValue | undefined>(undefined)

/* =========================================================
   BACKEND -> FRONTEND PLAYER MAPPING
   ========================================================= */

function mapBackendPlayer(
  player: BackendPlayer,
): Player {
  let handedness: Handedness | undefined

  if (
    player.handedness === 'Right' ||
    player.handedness === 'Left'
  ) {
    handedness = player.handedness
  }

  let sex: Sex | undefined

  if (
    player.sex === 'Male' ||
    player.sex === 'Female' ||
    player.sex === 'Other'
  ) {
    sex = player.sex
  }

  return {
    id: String(player.id),

    name: player.first_name,

    surname: player.last_name,

    age: player.age,

    handedness,

    sex,

    height:
      player.height ??
      undefined,

    photo:
      player.photo ??
      undefined,

    createdAt:
      new Date().toISOString(),
  }
}

/* =========================================================
   BACKEND MATCH STATUS -> FRONTEND MATCH STATUS
   ========================================================= */

function mapMatchStatus(
  status: string,
): MatchStatus {
  if (status === 'LIVE') {
    return 'in_progress'
  }

  if (status === 'COMPLETED') {
    return 'completed'
  }

  return 'upcoming'
}

/* =========================================================
   MATCH FORMAT
   ========================================================= */

function mapMatchFormat(
  matchType: string,
): 'Singles' | 'Doubles' | undefined {
  if (matchType === 'Singles') {
    return 'Singles'
  }

  if (matchType === 'Doubles') {
    return 'Doubles'
  }

  return undefined
}

/* =========================================================
   COURT SURFACE
   ========================================================= */

function mapSurface(
  surface: string,
): 'Hard' | 'Clay' | 'Grass' | 'Carpet' {
  if (surface === 'Clay') {
    return 'Clay'
  }

  if (surface === 'Grass') {
    return 'Grass'
  }

  if (surface === 'Carpet') {
    return 'Carpet'
  }

  return 'Hard'
}

/* =========================================================
   MATCH DATE / TIME
   ========================================================= */

function getPlayedAt(
  match: BackendMatch,
): string {
  if (match.played_at) {
    return match.played_at
  }

  if (
    match.match_date &&
    match.start_time
  ) {
    const time =
      match.start_time.slice(0, 5)

    return `${match.match_date}T${time}:00`
  }

  if (match.match_date) {
    return `${match.match_date}T00:00:00`
  }

  return new Date().toISOString()
}

/* =========================================================
   POINT LOG
   ========================================================= */

function mapBackendPointLog(
  match: BackendMatch,
): PointData[] {
  const pointLog =
    match.live_state?.point_log

  if (!pointLog) {
    return []
  }

  return pointLog.map(
    (point): PointData => ({
      serveOutcome:
        point.serveOutcome,

      rallyOutcome:
        point.rallyOutcome,

      rallyLength:
        point.rallyLength,

      shotType:
        point.shotType === 'FOREHAND' ||
        point.shotType === 'BACKHAND' ||
        point.shotType === 'NET_VOLLEY'
          ? point.shotType
          : undefined,

      rallyEnd:
        point.rallyEnd === 'WINNER' ||
        point.rallyEnd === 'OPPONENT_HIT_NET' ||
        point.rallyEnd === 'OPPONENT_HIT_OUT' ||
        point.rallyEnd === 'PLAYER_HIT_NET' ||
        point.rallyEnd === 'PLAYER_HIT_OUT'
          ? point.rallyEnd
          : undefined,

      breakPoint:
        typeof point.breakPoint === 'boolean'
          ? point.breakPoint
          : undefined,

      server:
        point.server === 'A' ||
        point.server === 'B'
          ? point.server
          : undefined,
    }),
  )
}

/* =========================================================
   BACKEND -> FRONTEND MATCH MAPPING
   ========================================================= */

function mapBackendMatch(
  match: BackendMatch,
): Match {
  const liveState =
    match.live_state

  const bestOf: 3 | 5 | undefined =
    match.best_of === 3
      ? 3
      : match.best_of === 5
        ? 5
        : undefined

  const sets =
    liveState?.sets?.map(
      (set) => ({
        a: set.a,
        b: set.b,
      }),
    ) ?? []

  const winner =
    liveState?.winner === 'A' ||
    liveState?.winner === 'B'
      ? liveState.winner
      : undefined

  const gamePoints = {
    a:
      liveState?.game_points?.a ??
      0,

    b:
      liveState?.game_points?.b ??
      0,
  }

  const currentServer: 'A' | 'B' =
    liveState?.current_server === 'B'
      ? 'B'
      : 'A'

  const serverPointsThisTurn: 0 | 1 =
    liveState
      ?.server_points_this_turn === 1
      ? 1
      : 0

  const serveAttempt: 1 | 2 =
    liveState?.serve_attempt === 2
      ? 2
      : 1

  const aces =
    liveState?.aces ??
    0

  const doubleFaults =
    liveState?.double_faults ??
    0

  return {
    id:
      String(match.id),

    playerAId:
      String(match.player_id),

    opponentId:
      match.opponent_id != null
        ? String(match.opponent_id)
        : undefined,

    playerBName:
      match.opponent_name,

    playerBId:
      liveState?.opponent_profile?.player_id != null
        ? String(liveState.opponent_profile.player_id)
        : undefined,

    opponentProfile: liveState?.opponent_profile,

    opponentSticker: getOpponentSticker(match.id),

    partnerName:
      match.partner_name ??
      undefined,

    opponentPartnerName:
      match.opponent_partner_name ??
      undefined,

    status:
      mapMatchStatus(
        match.status,
      ),

    state: {
      sets,
      winner,
    },

    gamePoints,

    surface:
      mapSurface(
        match.court_surface,
      ),

    location:
      match.location ??
      undefined,

    playedAt:
      getPlayedAt(match),

    createdAt:
      getPlayedAt(match),

    startTime:
      match.start_time
        ? match.start_time.slice(
            0,
            5,
          )
        : undefined,

    format:
      mapMatchFormat(
        match.match_type,
      ),

    bestOf,

    stats: {
      aces,
      doubleFaults,
    },

    pointLog:
      mapBackendPointLog(
        match,
      ),

    currentServer,

    serverPointsThisTurn,

    serveAttempt,
  }
}

/* =========================================================
   DATA PROVIDER
   ========================================================= */

export function DataProvider({
  children,
}: {
  children: ReactNode
}) {
  const { user, token, loading } = useAuth()
  const sessionToken = !loading && user ? token : null

  // Reset both shared data and page-local state when the session changes.
  return (
    <SessionDataProvider key={sessionToken ?? 'signed-out'} sessionToken={sessionToken}>
      {children}
    </SessionDataProvider>
  )
}

function SessionDataProvider({
  children,
  sessionToken,
}: {
  children: ReactNode
  sessionToken: string | null
}) {
  /*
   * The FastAPI backend (PostgreSQL) is the only source of truth for
   * players and matches. Each authenticated session starts with empty
   * lists and replaces them with that account's API results.
   */
  const [players, setPlayers] =
    useState<Player[]>([])

  const [matches, setMatches] =
    useState<Match[]>([])

  const [loading, setLoading] =
    useState(!!sessionToken)

  const [error, setError] =
    useState(false)

  const requestVersion = useRef(0)

  /* =======================================================
     LOAD / REFRESH FROM BACKEND
     ======================================================= */

  const refreshBackendData =
    useCallback(
      async () => {
        if (!sessionToken || getAccessToken() !== sessionToken) return

        const version = ++requestVersion.current
        const isCurrent = () =>
          version === requestVersion.current && getAccessToken() === sessionToken

        setLoading(true)

        try {
          const [
            backendPlayers,
            backendMatches,
          ] =
            await Promise.all([
              getBackendPlayers(),
              getBackendMatches(),
            ])

          if (!isCurrent()) return

          setPlayers(
            backendPlayers.map(
              mapBackendPlayer,
            ),
          )

          setMatches(
            backendMatches.map(
              mapBackendMatch,
            ),
          )

          setError(false)
        } catch (err) {
          if (!isCurrent()) return

          console.error(
            'Failed to load data from the backend:',
            err,
          )

          setError(true)

          throw err
        } finally {
          if (isCurrent()) setLoading(false)
        }
      },
      [sessionToken],
    )

  /* =======================================================
     LOAD BACKEND DATA FOR THIS SESSION
     ======================================================= */

  useEffect(() => {
    refreshBackendData()
      .catch(() => {
        /* error flag is set inside refreshBackendData */
      })

    return () => {
      requestVersion.current += 1
    }
  }, [refreshBackendData])

  /* =======================================================
     PLAYER HELPERS

     These are optimistic, in-memory updates. The durable
     write happens through the relevant service call at the
     call site; the next refreshBackendData() reconciles.
     ======================================================= */

  const removePlayer = (
    id: string,
  ) => {
    setPlayers(
      (prev) =>
        prev.filter(
          (player) =>
            player.id !== id,
        ),
    )

    setMatches(
      (prev) =>
        prev.filter(
          (match) =>
            match.playerAId !==
              id &&
            match.playerBId !==
              id,
        ),
    )
  }

  const getPlayer = (
    id: string,
  ) =>
    players.find(
      (player) =>
        player.id === id,
    )

  const updatePlayer = (
    id: string,
    patch: Partial<Player>,
  ) => {
    setPlayers(
      (prev) =>
        prev.map(
          (player) =>
            player.id === id
              ? {
                  ...player,
                  ...patch,
                }
              : player,
        ),
    )
  }

  /* =======================================================
     MATCH HELPERS
     ======================================================= */

  const getMatch = (
    id: string,
  ) =>
    matches.find(
      (match) =>
        match.id === id,
    )

  const removeMatch = (
    id: string,
  ) => {
    setMatches(
      (prev) =>
        prev.filter(
          (match) =>
            match.id !== id,
        ),
    )
  }

  const updateMatch = (
    id: string,
    patch: Partial<Match>,
  ) => {
    setMatches(
      (prev) =>
        prev.map(
          (match) =>
            match.id === id
              ? {
                  ...match,
                  ...patch,
                }
              : match,
        ),
    )
  }

  /* =======================================================
     UPSERT HELPERS

     Used when a page has fetched a single player/match
     straight from the API and wants to seed it into the
     shared store before the next full refresh.
     ======================================================= */

  const upsertMatch =
    useCallback(
      (match: Match) => {
        setMatches(
          (prev) =>
            prev.some(
              (existing) =>
                existing.id ===
                match.id,
            )
              ? prev.map(
                  (existing) =>
                    existing.id ===
                    match.id
                      ? match
                      : existing,
                )
              : [
                  ...prev,
                  match,
                ],
        )
      },
      [],
    )

  const upsertPlayer =
    useCallback(
      (player: Player) => {
        setPlayers(
          (prev) =>
            prev.some(
              (existing) =>
                existing.id ===
                player.id,
            )
              ? prev.map(
                  (existing) =>
                    existing.id ===
                    player.id
                      ? player
                      : existing,
                )
              : [
                  ...prev,
                  player,
                ],
        )
      },
      [],
    )

  /* =======================================================
     CONTEXT
     ======================================================= */

  return (
    <DataContext.Provider
      value={{
        players,
        matches,

        loading,
        error,

        removePlayer,
        getPlayer,
        updatePlayer,

        getMatch,
        updateMatch,
        removeMatch,

        upsertMatch,
        upsertPlayer,

        refreshBackendData,
      }}
    >
      {children}
    </DataContext.Provider>
  )
}

/* =========================================================
   USE DATA
   ========================================================= */

export function useData() {
  const ctx =
    useContext(DataContext)

  if (!ctx) {
    throw new Error(
      'useData must be used within DataProvider',
    )
  }

  return ctx
}
