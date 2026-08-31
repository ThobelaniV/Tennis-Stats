import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

import type {
  Handedness,
  Match,
  MatchStatus,
  NewMatchInput,
  NewPlayerInput,
  Player,
  PointData,
  Sex,
} from '../types'

import { loadJSON, saveJSON } from '../utils/storage'
import { generateId } from '../utils/id'

import {
  getPlayers as getBackendPlayers,
  type Player as BackendPlayer,
} from '../services/playerService'

import {
  getMatches as getBackendMatches,
  type Match as BackendMatch,
} from '../services/matchService'

const PLAYERS_KEY = 'matchpoint_players'
const MATCHES_KEY = 'matchpoint_matches'

interface DataContextValue {
  players: Player[]
  matches: Match[]

  addPlayer: (input: NewPlayerInput) => void
  removePlayer: (id: string) => void
  getPlayer: (id: string) => Player | undefined
  updatePlayer: (id: string, patch: Partial<Player>) => void

  createMatch: (input: NewMatchInput) => Match
  getMatch: (id: string) => Match | undefined
  updateMatch: (id: string, patch: Partial<Match>) => void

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

    playerBName:
      match.opponent_name,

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
  /*
   * localStorage is still useful as a temporary cache.
   *
   * However, PostgreSQL/backend is now the main source of
   * truth for players and matches.
   */
  const [players, setPlayers] =
    useState<Player[]>(
      () =>
        loadJSON<Player[]>(
          PLAYERS_KEY,
          [],
        ),
    )

  const [matches, setMatches] =
    useState<Match[]>(
      () =>
        loadJSON<Match[]>(
          MATCHES_KEY,
          [],
        ),
    )

  /* =======================================================
     REFRESH DATA FROM BACKEND
     ======================================================= */

  const refreshBackendData =
    useCallback(
      async () => {
        try {
          const [
            backendPlayers,
            backendMatches,
          ] =
            await Promise.all([
              getBackendPlayers(),
              getBackendMatches(),
            ])

          /* -------------------------
             PLAYERS
             ------------------------- */

          setPlayers(
            (currentPlayers) => {
              const localById =
                new Map(
                  currentPlayers.map(
                    (player) => [
                      player.id,
                      player,
                    ],
                  ),
                )

              const backendMapped =
                backendPlayers.map(
                  (
                    backendPlayer,
                  ) => {
                    const mapped =
                      mapBackendPlayer(
                        backendPlayer,
                      )

                    const local =
                      localById.get(
                        mapped.id,
                      )

                    if (!local) {
                      return mapped
                    }

                    /*
                     * Backend fields win.
                     *
                     * Local-only fields are preserved.
                     */
                    return {
                      ...local,
                      ...mapped,

                      suggestedTraining:
                        local.suggestedTraining,

                      coachNote:
                        local.coachNote,
                    }
                  },
                )

              /*
               * Backend is the source of truth for
               * actual players.
               *
               * We intentionally return only backend
               * players here so deleted backend players
               * don't remain permanently on Dashboard
               * because of old localStorage data.
               */
              return backendMapped
            },
          )

          /* -------------------------
             MATCHES
             ------------------------- */

          setMatches(
            (currentMatches) => {
              const localById =
                new Map(
                  currentMatches.map(
                    (match) => [
                      match.id,
                      match,
                    ],
                  ),
                )

              const backendMapped =
                backendMatches.map(
                  (
                    backendMatch,
                  ) => {
                    const mapped =
                      mapBackendMatch(
                        backendMatch,
                      )

                    const local =
                      localById.get(
                        mapped.id,
                      )

                    if (!local) {
                      return mapped
                    }

                    const hasBackendLiveState =
                      backendMatch.live_state !==
                        null &&
                      backendMatch.live_state !==
                        undefined

                    /*
                     * Once live_state exists,
                     * PostgreSQL owns the live
                     * scoring state.
                     */
                    if (
                      hasBackendLiveState
                    ) {
                      return {
                        ...local,
                        ...mapped,

                        analytics:
                          local.analytics,

                        completedAt:
                          local.completedAt,

                        coachNotes:
                          local.coachNotes,
                      }
                    }

                    /*
                     * Until live_state exists,
                     * preserve any local scoring
                     * information.
                     */
                    return {
                      ...mapped,
                      ...local,

                      status:
                        mapped.status,

                      playerAId:
                        mapped.playerAId,

                      playerBName:
                        mapped.playerBName,

                      partnerName:
                        mapped.partnerName,

                      opponentPartnerName:
                        mapped.opponentPartnerName,

                      surface:
                        mapped.surface,

                      location:
                        mapped.location,

                      playedAt:
                        mapped.playedAt,

                      startTime:
                        mapped.startTime,

                      format:
                        mapped.format,

                      bestOf:
                        mapped.bestOf,
                    }
                  },
                )

              /*
               * Same rule as players:
               * backend matches are authoritative.
               */
              return backendMapped
            },
          )
        } catch (error) {
          console.error(
            'Failed to refresh backend data:',
            error,
          )

          throw error
        }
      },
      [],
    )

  /* =======================================================
     LOAD BACKEND DATA WHEN APP STARTS
     ======================================================= */

  useEffect(() => {
    refreshBackendData().catch(
      () => {
        /*
         * If the API is temporarily unavailable,
         * keep cached localStorage data so the UI
         * does not completely break.
         */
      },
    )
  }, [refreshBackendData])

  /* =======================================================
     CACHE CURRENT DATA
     ======================================================= */

  useEffect(() => {
    saveJSON(
      PLAYERS_KEY,
      players,
    )
  }, [players])

  useEffect(() => {
    saveJSON(
      MATCHES_KEY,
      matches,
    )
  }, [matches])

  /* =======================================================
     LOCAL PLAYER HELPERS
     ======================================================= */

  const addPlayer = (
    input: NewPlayerInput,
  ) => {
    setPlayers(
      (prev) => [
        ...prev,
        {
          id: generateId(),

          createdAt:
            new Date().toISOString(),

          ...input,
        },
      ],
    )
  }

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
     LOCAL MATCH HELPERS
     ======================================================= */

  const createMatch = (
    input: NewMatchInput,
  ): Match => {
    const match: Match = {
      id: generateId(),

      createdAt:
        new Date().toISOString(),

      status: 'upcoming',

      state: {
        sets: [],
      },

      gamePoints: {
        a: 0,
        b: 0,
      },

      currentServer: 'A',

      serverPointsThisTurn: 0,

      serveAttempt: 1,

      stats: {
        aces: 0,
        doubleFaults: 0,
      },

      pointLog: [],

      ...input,
    }

    setMatches(
      (prev) => [
        ...prev,
        match,
      ],
    )

    return match
  }

  const getMatch = (
    id: string,
  ) =>
    matches.find(
      (match) =>
        match.id === id,
    )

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
     TEAMMATE UPSERT FUNCTIONS
     ======================================================= */

  /*
   * Keep these.
   *
   * Your teammate's pages may rely on them when they fetch
   * an individual player/match directly from the API.
   */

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

        addPlayer,
        removePlayer,
        getPlayer,
        updatePlayer,

        createMatch,
        getMatch,
        updateMatch,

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