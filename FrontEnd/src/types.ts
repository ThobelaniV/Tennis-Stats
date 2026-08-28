export type Side = 'A' | 'B'

export type Handedness = 'Right' | 'Left'
export type Sex = 'Female' | 'Male' | 'Other'

export interface Player {
  id: string
  // First/given name. Combine with `surname` for display via utils/playerName.
  name: string
  createdAt: string
  surname?: string
  age?: number
  handedness?: Handedness
  sex?: Sex
  // Height in centimetres.
  height?: number
  // Data URL (base64) for the player's uploaded profile picture, if any.
  photo?: string
}

// Fields collected on the "add player" form. id/createdAt are filled in by DataContext.
export interface NewPlayerInput {
  name: string
  surname?: string
  age?: number
  handedness?: Handedness
  sex?: Sex
  height?: number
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
