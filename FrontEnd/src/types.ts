export type Side = 'A' | 'B'

export type ShotType = 'FOREHAND' | 'BACKHAND' | 'NET_VOLLEY'

export type RallyEndType =
  | 'WINNER'
  | 'OPPONENT_HIT_NET'
  | 'OPPONENT_HIT_OUT'
  | 'PLAYER_HIT_NET'
  | 'PLAYER_HIT_OUT'

export type Handedness = 'Right' | 'Left'

export type Sex =
  | 'Female'
  | 'Male'
  | 'Other'

export interface Player {
  id: string

  // First/given name. Combine with `surname`
  // for display via utils/playerName.
  name: string

  createdAt: string

  surname?: string

  age?: number

  handedness?: Handedness

  sex?: Sex

  // Height in centimetres.
  height?: number

  // Data URL (base64) for the player's
  // uploaded profile picture, if any.
  photo?: string
}

/*
 * Fields collected on the "add player" form.
 *
 * id and createdAt are filled in by DataContext.
 */
export interface NewPlayerInput {
  name: string

  surname?: string

  age?: number

  handedness?: Handedness

  sex?: Sex

  height?: number

  photo?: string
}

/* =========================================================
   TENNIS SCORE TYPES
   ========================================================= */

export interface SetScore {
  a: number

  b: number
}

/*
 * Current unfinished game score.
 *
 * These are internal point counters used by
 * the tennis scoring logic:
 *
 * 0 -> 0
 * 1 -> 15
 * 2 -> 30
 * 3 -> 40
 *
 * Higher values may be used internally for
 * deuce / advantage logic.
 */
export interface GamePoints {
  a: number

  b: number
}

export interface MatchState {
  sets: SetScore[]

  winner?: Side
}

export type MatchStatus =
  | 'upcoming'
  | 'in_progress'
  | 'completed'

/* =========================================================
   MATCH STATISTICS
   ========================================================= */

/*
 * Running totals recorded during live scoring.
 *
 * Kept on the match so statistics survive after
 * the match ends and can be shown elsewhere.
 */
export interface MatchStats {
  aces: number

  doubleFaults: number
}

export interface MatchAnalytics {
  totalPoints: number

  aces: number

  doubleFaults: number

  firstServePercentage: number

  firstServePointsWonPercentage: number

  secondServePointsWonPercentage: number

  rallyWinPercentage: number

  averageRallyLength: number
}

/* =========================================================
   POINT DATA
   ========================================================= */

/*
 * One serve + rally recorded during live scoring.
 *
 * serveOutcome examples:
 *
 * ACE
 * FIRST_SERVE
 * SECOND_SERVE
 * DOUBLE_FAULT
 */
export interface PointData {
  serveOutcome: string

  rallyOutcome?: string

  rallyLength?: number

  shotType?: ShotType

  rallyEnd?: RallyEndType

  breakPoint?: boolean

  /*
   * Who served this point.
   *
   * Older points may not have this because serve
   * alternation was added later.
   */
  server?: Side
}

/* =========================================================
   MATCH
   ========================================================= */

export interface Match {
  opponentProfile?: { player_id?: number; age?: number; sex?: Sex | null; handedness?: Handedness | 'Ambidextrous' | null; form: Array<'W' | 'L'> }
  id: string

  playerAId: string

  /*
   * A guest opponent is not required to exist
   * in the roster.
   */
  playerBId?: string

  playerBName: string

  /*
   * Links to the backend's cached Opponent record for this
   * guest opponent (see opponentHistory) -- undefined for a
   * match created before that table existed, or one that
   * hasn't been re-saved since.
   */
  opponentId?: string

  opponentSticker?: string

  /*
   * Doubles partners are typed-in names.
   */
  partnerName?: string

  opponentPartnerName?: string

  status: MatchStatus

  /*
   * Completed game/set state.
   */
  state: MatchState

  /*
   * Current unfinished game's score.
   *
   * This is separate from state.sets so a refresh
   * can restore something such as 30-15 inside
   * the current game.
   */
  gamePoints?: GamePoints

  surface:
    | 'Hard'
    | 'Clay'
    | 'Grass'
    | 'Carpet'

  location?: string

  playedAt: string

  createdAt: string

  completedAt?: string

  /*
   * Freeform coaching notes entered after
   * or during match analysis.
   */
  coachNotes?: string

  startTime?: string

  format?:
    | 'Singles'
    | 'Doubles'

  /*
   * Best-of-3 or best-of-5 sets.
   */
  bestOf?: 3 | 5

  stats?: MatchStats

  /*
   * Derived serve/rally analytics.
   */
  analytics?: MatchAnalytics

  /*
   * Full point-by-point log.
   */
  pointLog?: PointData[]

  /*
   * Who serves the next point.
   */
  currentServer?: Side

  /*
   * Serve alternates after the required
   * number of points.
   */
  serverPointsThisTurn?: 0 | 1

  /*
   * 1 = first serve
   * 2 = second serve
   */
  serveAttempt?: 1 | 2
}

/* =========================================================
   NEW MATCH INPUT
   ========================================================= */

/*
 * Fields collected on the Create Match form.
 *
 * id, createdAt, status and state are filled in
 * by DataContext/backend.
 */
export interface NewMatchInput {
  playerAId: string

  playerBId?: string

  playerBName: string

  partnerName?: string

  opponentPartnerName?: string

  surface:
    | 'Hard'
    | 'Clay'
    | 'Grass'
    | 'Carpet'

  location?: string

  playedAt: string

  startTime?: string

  format?:
    | 'Singles'
    | 'Doubles'

  bestOf?: 3 | 5
}

/* =========================================================
   AUTH
   ========================================================= */

export interface AuthUser {
  name: string

  email: string

  role: string

  avatar?: string

  phone?: string

  quickNotes?: string
}
