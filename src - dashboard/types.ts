export interface Player {
  id: string
  name: string
  createdAt: string
  age?: number
  suggestedTraining?: string
  coachNote?: string
}

export type Side = 'A' | 'B'

export interface SetScore {
  gamesA: number
  gamesB: number
}

export interface MatchState {
  bestOf: 1 | 3
  completedSets: SetScore[]
  currentSetGamesA: number
  currentSetGamesB: number
  currentGamePointsA: number
  currentGamePointsB: number
  inTiebreak: boolean
  pointLog: Side[]
  winner?: Side
}

export type Surface = 'Hard' | 'Clay' | 'Grass' | 'Carpet'

export type PointOutcome = 'ace' | 'winner' | 'forced_error' | 'unforced_error' | 'double_fault'

export interface PointDetail {
  outcome: PointOutcome
  committedBy: Side
  winner: Side
  rallyLength: number
}

export interface FaultCounts {
  A: number
  B: number
}

export interface Match {
  id: string
  playerAId: string
  /** Set only when Player B was chosen from the roster; guest opponents omit this. */
  playerBId?: string
  playerBName: string
  status: 'in_progress' | 'completed'
  state: MatchState
  surface: Surface
  location: string
  playedAt: string
  faults: FaultCounts
  pointDetails: PointDetail[]
  createdAt: string
  completedAt?: string
}

export interface Note {
  id: string
  matchId: string
  text: string
  createdAt: string
}

export interface AuthUser {
  name: string
  email: string
  role: string
  avatar?: string
}
