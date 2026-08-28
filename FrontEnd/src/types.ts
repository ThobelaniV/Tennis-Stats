export type Side = 'A' | 'B'

export interface Player {
  id: string
  name: string
  createdAt: string
  // Data URL (base64) for the player's uploaded profile picture, if any.
  photo?: string
}

export interface SetScore {
  a: number
  b: number
}

export interface MatchState {
  sets: SetScore[]
  winner?: Side
}

export type MatchStatus = 'in_progress' | 'completed'

export interface Match {
  id: string
  playerAId: string
  playerBId?: string
  playerBName: string
  status: MatchStatus
  state: MatchState
  surface: 'Hard' | 'Clay' | 'Grass' | 'Carpet'
  location: string
  playedAt: string
  createdAt: string
  completedAt?: string
}

export interface AuthUser {
  name: string
  email: string
  role: string
  avatar?: string
}
